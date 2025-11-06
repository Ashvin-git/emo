import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EmotionResult } from "@shared/schema";

interface SpeechCardProps {
  onAnalyze?: (result: EmotionResult) => void;
}

export default function SpeechCard({ onAnalyze }: SpeechCardProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState<"ready" | "recording" | "processing">("ready");
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const handleToggleRecording = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
          stream.getTracks().forEach(track => track.stop());
          await analyzeAudio(audioBlob);
        };

        mediaRecorder.start();
        setIsRecording(true);
        setStatus("recording");
        setDuration(0);

        intervalRef.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);
      } catch (error) {
        console.error("Microphone access error:", error);
        toast({
          title: "Error",
          description: "Failed to access microphone. Please check permissions.",
          variant: "destructive",
        });
      }
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setIsRecording(false);
      setStatus("processing");
    }
  };

  const analyzeAudio = async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const response = await fetch("/api/analyze/speech", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze speech");
      }

      const result = await response.json();
      onAnalyze?.(result);
    } catch (error) {
      console.error("Speech analysis error:", error);
      toast({
        title: "Error",
        description: "Failed to analyze speech. Please try again.",
        variant: "destructive",
      });
    } finally {
      setStatus("ready");
      setDuration(0);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card data-testid="card-speech">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
            <Mic className="w-6 h-6 text-primary" />
          </div>
          <Badge
            variant={status === "recording" ? "destructive" : "secondary"}
            data-testid="badge-speech-status"
          >
            {status === "recording" ? "Recording" : status === "processing" ? "Processing" : "Ready"}
          </Badge>
        </div>
        <div>
          <CardTitle className="text-xl">Speech Detection</CardTitle>
          <CardDescription>Record your voice to analyze emotions</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-32 bg-muted rounded-md flex items-center justify-center">
          {isRecording ? (
            <div className="flex items-center gap-1">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-destructive rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 40 + 20}px`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {status === "processing" ? "Processing speech..." : "Waveform will appear here"}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-mono text-muted-foreground" data-testid="text-duration">
            {formatDuration(duration)}
          </p>
          <Button
            onClick={handleToggleRecording}
            variant={isRecording ? "destructive" : "default"}
            disabled={status === "processing"}
            data-testid={isRecording ? "button-stop-recording" : "button-start-recording"}
          >
            {isRecording ? (
              <>
                <Square className="w-4 h-4 mr-2" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-2" />
                Start Recording
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
