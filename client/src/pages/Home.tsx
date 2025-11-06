import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import WebcamCard from "@/components/WebcamCard";
import UploadCard from "@/components/UploadCard";
import TextInputCard from "@/components/TextInputCard";
import SpeechCard from "@/components/SpeechCard";
import EmotionResult from "@/components/EmotionResult";
import type { EmotionResult as EmotionResultType } from "@shared/schema";

export default function Home() {
  const [currentResult, setCurrentResult] = useState<EmotionResultType | null>(null);

  const handleEmotionDetected = (result: EmotionResultType) => {
    setCurrentResult(result);
  };

  const formatTimestamp = (date: Date) => {
    return new Date(date).toISOString().replace('T', ' ').substring(0, 19);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      
      <main className="flex-1 p-6 md:p-8 space-y-8">
        <div className="max-w-7xl mx-auto space-y-2">
          <h2 className="text-2xl font-semibold">Emotion Detection Methods</h2>
          <p className="text-muted-foreground">
            Choose a method to detect and analyze emotions with AI support
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <WebcamCard onDetect={handleEmotionDetected} />
          <UploadCard onAnalyze={handleEmotionDetected} />
          <TextInputCard onAnalyze={handleEmotionDetected} />
          <SpeechCard onAnalyze={handleEmotionDetected} />
        </div>

        {currentResult && (
          <div className="max-w-7xl mx-auto">
            <EmotionResult
              emotion={currentResult.emotion}
              explanation={currentResult.explanation}
              quote={currentResult.quote}
              timestamp={formatTimestamp(currentResult.timestamp)}
              audioUrl={currentResult.audioUrl || undefined}
              videoUrl={currentResult.videoUrl || undefined}
            />
          </div>
        )}
      </main>
    </div>
  );
}
