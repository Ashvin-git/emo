import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Image, Upload, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { EmotionResult } from "@shared/schema";

interface UploadCardProps {
  onAnalyze?: (result: EmotionResult) => void;
}

export default function UploadCard({ onAnalyze }: UploadCardProps) {
  const [status, setStatus] = useState<"ready" | "uploaded" | "analyzing">("ready");
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreview(ev.target?.result as string);
        setStatus("uploaded");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setStatus("analyzing");
    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch("/api/analyze/image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze image");
      }

      const result = await response.json();
      onAnalyze?.(result);
      handleClear();
    } catch (error) {
      console.error("Image analysis error:", error);
      toast({
        title: "Error",
        description: "Failed to analyze image. Please try again.",
        variant: "destructive",
      });
      setStatus("uploaded");
    }
  };

  const handleClear = () => {
    setPreview(null);
    setSelectedFile(null);
    setStatus("ready");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card data-testid="card-upload">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
            <Image className="w-6 h-6 text-primary" />
          </div>
          <Badge variant="secondary" data-testid="badge-upload-status">
            {status === "analyzing" ? "Analyzing" : status === "uploaded" ? "Uploaded" : "Ready"}
          </Badge>
        </div>
        <div>
          <CardTitle className="text-xl">Image Upload</CardTitle>
          <CardDescription>Upload a photo to detect emotions</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="min-h-48 border-2 border-dashed rounded-md flex items-center justify-center cursor-pointer hover-elevate active-elevate-2 transition-all relative overflow-hidden"
          onClick={() => fileInputRef.current?.click()}
          data-testid="zone-file-drop"
        >
          {preview ? (
            <div className="relative w-full h-full">
              <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-md" />
              <Button
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                data-testid="button-clear-image"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-2 p-6">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
              <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileSelect}
            data-testid="input-file"
          />
        </div>
        {preview && (
          <Button
            onClick={handleAnalyze}
            className="w-full"
            disabled={status === "analyzing"}
            data-testid="button-analyze-image"
          >
            {status === "analyzing" ? "Analyzing..." : "Analyze Emotion"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
