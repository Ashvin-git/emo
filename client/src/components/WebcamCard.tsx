import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, VideoOff, Loader2 } from "lucide-react";
import type { EmotionResult } from "@shared/schema";

interface WebcamCardProps {
  onDetect?: (result: EmotionResult) => void;
}

export default function WebcamCard({ onDetect }: WebcamCardProps) {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<"ready" | "detecting" | "processing">("ready");

  const handleToggle = () => {
    if (!isActive) {
      setIsActive(true);
      setStatus("detecting");
    } else {
      setIsActive(false);
      setStatus("ready");
    }
  };

  return (
    <Card data-testid="card-webcam">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
            <Video className="w-6 h-6 text-primary" />
          </div>
          <Badge variant={status === "detecting" ? "default" : "secondary"} data-testid="badge-webcam-status">
            {status === "detecting" ? "Detecting" : status === "processing" ? "Processing" : "Ready"}
          </Badge>
        </div>
        <div>
          <CardTitle className="text-xl">Webcam Detection</CardTitle>
          <CardDescription>Real-time emotion detection from your camera</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="aspect-video bg-muted rounded-md flex items-center justify-center relative overflow-hidden">
          {isActive ? (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <div className="text-center space-y-2">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                <p className="text-sm text-muted-foreground">Analyzing facial expressions...</p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-2 p-6">
              <VideoOff className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Camera preview will appear here</p>
            </div>
          )}
        </div>
        <Button
          onClick={handleToggle}
          className="w-full"
          variant={isActive ? "destructive" : "default"}
          data-testid={isActive ? "button-stop-webcam" : "button-start-webcam"}
        >
          {isActive ? "Stop Detection" : "Start Detection"}
        </Button>
      </CardContent>
    </Card>
  );
}
