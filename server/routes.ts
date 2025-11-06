import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import {
  emotionAnalysisRequestSchema,
} from "@shared/schema";
import {
  analyzeTextEmotion,
  analyzeImageEmotion,
  transcribeAndAnalyze,
  generateTTS,
  emotionExplanations,
  emotionQuotes,
  type EmotionType,
} from "./services/emotionService";

const upload = multer({ storage: multer.memoryStorage() });

const audioCache = new Map<string, Buffer>();

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/analyze/text", async (req, res) => {
    try {
      const { text } = emotionAnalysisRequestSchema.parse(req.body);
      
      const emotion = await analyzeTextEmotion(text);
      
      const audioBuffer = await generateTTS(emotion);
      
      const result = await storage.createEmotionResult({
        emotion,
        explanation: emotionExplanations[emotion],
        quote: emotionQuotes[emotion],
        audioUrl: null,
        videoUrl: null,
        detectionMethod: "text",
      });

      const audioUrl = `/api/audio/${result.id}.mp3`;
      audioCache.set(result.id, audioBuffer);

      res.json({ ...result, audioUrl });
    } catch (error: any) {
      console.error("Text analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze text" });
    }
  });

  app.post("/api/analyze/image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
      
      const emotion = await analyzeImageEmotion(base64Image);
      
      const audioBuffer = await generateTTS(emotion);
      
      const result = await storage.createEmotionResult({
        emotion,
        explanation: emotionExplanations[emotion],
        quote: emotionQuotes[emotion],
        audioUrl: null,
        videoUrl: null,
        detectionMethod: "image",
      });

      const audioUrl = `/api/audio/${result.id}.mp3`;
      audioCache.set(result.id, audioBuffer);

      res.json({ ...result, audioUrl });
    } catch (error: any) {
      console.error("Image analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze image" });
    }
  });

  app.post("/api/analyze/speech", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      const { text, emotion } = await transcribeAndAnalyze(req.file.buffer);
      
      const audioBuffer = await generateTTS(emotion);
      
      const result = await storage.createEmotionResult({
        emotion,
        explanation: emotionExplanations[emotion],
        quote: emotionQuotes[emotion],
        audioUrl: null,
        videoUrl: null,
        detectionMethod: "speech",
      });

      const audioUrl = `/api/audio/${result.id}.mp3`;
      audioCache.set(result.id, audioBuffer);

      res.json({ ...result, audioUrl, transcription: text });
    } catch (error: any) {
      console.error("Speech analysis error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze speech" });
    }
  });

  app.get("/api/audio/:id.mp3", (req, res) => {
    const audioId = req.params.id;
    
    if (audioCache.has(audioId)) {
      res.setHeader("Content-Type", "audio/mpeg");
      res.send(audioCache.get(audioId));
    } else {
      res.status(404).json({ error: "Audio not found" });
    }
  });

  app.get("/api/results/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const results = await storage.getRecentEmotionResults(limit);
      res.json(results);
    } catch (error: any) {
      console.error("Error fetching results:", error);
      res.status(500).json({ error: error.message || "Failed to fetch results" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
