import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Smile, Frown, Angry, Meh, AlertCircle, Zap, XCircle } from "lucide-react";
import { Play, Pause, Volume2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface EmotionResultProps {
  emotion: string;
  explanation: string;
  quote: string;
  timestamp: string;
  audioUrl?: string;
  videoUrl?: string;
}

const emotionIcons = {
  Happy: Smile,
  Sad: Frown,
  Angry: Angry,
  Fear: AlertCircle,
  Surprised: Zap,
  Neutral: Meh,
  Disgust: XCircle,
};

const emotionColors = {
  Happy: "bg-green-500/10 text-green-600 dark:text-green-400",
  Sad: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Angry: "bg-red-500/10 text-red-600 dark:text-red-400",
  Fear: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  Surprised: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  Neutral: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
  Disgust: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

export default function EmotionResult({
  emotion,
  explanation,
  quote,
  timestamp,
  audioUrl,
  videoUrl,
}: EmotionResultProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const Icon = emotionIcons[emotion as keyof typeof emotionIcons] || Meh;
  const colorClass = emotionColors[emotion as keyof typeof emotionColors] || emotionColors.Neutral;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.load();
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioUrl]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="p-8" data-testid="card-emotion-result">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className={`w-24 h-24 rounded-full ${colorClass} mx-auto flex items-center justify-center`}>
            <Icon className="w-12 h-12" />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-2" data-testid="text-emotion-name">{emotion}</h2>
            <Badge variant="secondary" className="font-mono text-xs" data-testid="text-timestamp">
              {timestamp}
            </Badge>
          </div>
        </div>

        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-base leading-relaxed text-muted-foreground" data-testid="text-explanation">
            {explanation}
          </p>
        </div>

        <div className="bg-muted/50 rounded-lg p-6 text-center">
          <div className="flex justify-center mb-4">
            <svg className="w-8 h-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 7h2.5L5 3.5 1.5 7H4v10H1.5L5 20.5 8.5 17H6V7zm11 10h-2.5l3.5 3.5 3.5-3.5H19V7h2.5L18 3.5 14.5 7H17v10z" />
            </svg>
          </div>
          <p className="text-lg font-medium italic leading-relaxed" data-testid="text-quote">
            "{quote}"
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Audio Response</h3>
            </div>
            <div className="bg-muted rounded-md p-4 flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <Button
                  size="icon"
                  variant="default"
                  onClick={handlePlayPause}
                  disabled={!audioUrl}
                  data-testid="button-play-audio"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                <div className="flex-1">
                  <div className="h-1 bg-primary/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all" 
                      style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono text-muted-foreground ml-3">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            {audioUrl && (
              <audio ref={audioRef} src={audioUrl} preload="metadata" />
            )}
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Avatar Video</h3>
            </div>
            <div className="aspect-square bg-muted rounded-md flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
              <div className="text-center space-y-2 relative z-10">
                <Play className="w-12 h-12 text-primary mx-auto cursor-pointer hover-elevate active-elevate-2 rounded-full p-2" data-testid="button-play-video" />
                <p className="text-xs text-muted-foreground">Coming soon</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Card>
  );
}
