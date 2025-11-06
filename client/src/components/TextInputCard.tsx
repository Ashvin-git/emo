import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EmotionResult } from "@shared/schema";

interface TextInputCardProps {
  onAnalyze?: (result: EmotionResult) => void;
}

export default function TextInputCard({ onAnalyze }: TextInputCardProps) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"ready" | "analyzing">("ready");
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (text.trim()) {
      setStatus("analyzing");
      try {
        const response = await fetch("/api/analyze/text", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
        });

        if (!response.ok) {
          throw new Error("Failed to analyze text");
        }

        const result = await response.json();
        onAnalyze?.(result);
        setText("");
      } catch (error) {
        console.error("Text analysis error:", error);
        toast({
          title: "Error",
          description: "Failed to analyze text. Please try again.",
          variant: "destructive",
        });
      } finally {
        setStatus("ready");
      }
    }
  };

  return (
    <Card data-testid="card-text-input">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-primary" />
          </div>
          <Badge variant="secondary" data-testid="badge-text-status">
            {status === "analyzing" ? "Analyzing" : "Ready"}
          </Badge>
        </div>
        <div>
          <CardTitle className="text-xl">Text Analysis</CardTitle>
          <CardDescription>Analyze emotions from written text</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Type or paste your text here to analyze the emotional tone..."
          className="min-h-32 resize-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
          data-testid="input-text-emotion"
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {text.length} characters
          </p>
          <Button
            onClick={handleAnalyze}
            disabled={!text.trim() || status === "analyzing"}
            data-testid="button-analyze-text"
          >
            {status === "analyzing" ? "Analyzing..." : "Analyze Emotion"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
