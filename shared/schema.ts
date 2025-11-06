import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const emotionResults = pgTable("emotion_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emotion: text("emotion").notNull(),
  explanation: text("explanation").notNull(),
  quote: text("quote").notNull(),
  audioUrl: text("audio_url"),
  videoUrl: text("video_url"),
  detectionMethod: text("detection_method").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertEmotionResultSchema = createInsertSchema(emotionResults).omit({
  id: true,
  timestamp: true,
});

export type InsertEmotionResult = z.infer<typeof insertEmotionResultSchema>;
export type EmotionResult = typeof emotionResults.$inferSelect;

export const emotionAnalysisRequestSchema = z.object({
  text: z.string().min(1),
});

export const imageAnalysisRequestSchema = z.object({
  imageData: z.string(),
});

export const speechAnalysisRequestSchema = z.object({
  audioData: z.string(),
});

export type EmotionAnalysisRequest = z.infer<typeof emotionAnalysisRequestSchema>;
export type ImageAnalysisRequest = z.infer<typeof imageAnalysisRequestSchema>;
export type SpeechAnalysisRequest = z.infer<typeof speechAnalysisRequestSchema>;
