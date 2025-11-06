import OpenAI from "openai";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is required but not set");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const emotionQuotes = {
  Happy: "Your happiness spreads like light. Keep shining.",
  Sad: "You are stronger than your sadness. Brighter days are coming.",
  Angry: "Breathe. Let calm guide your next step.",
  Fear: "Courage means moving forward even while afraid.",
  Surprised: "Life is full of unexpected wonders. Enjoy them.",
  Neutral: "Small steady steps create big change. Stay centered.",
  Disgust: "Let go of what disturbs your peace. Clarity leads forward.",
};

export const emotionExplanations = {
  Happy: "You're experiencing joy and positivity. This emotion reflects contentment and a sense of well-being.",
  Sad: "You're feeling down or melancholic. Remember that these feelings are temporary and brighter days lie ahead.",
  Angry: "You're experiencing frustration or irritation. Taking a moment to breathe can help restore calm.",
  Fear: "You're feeling anxious or worried. Courage means moving forward despite uncertainty.",
  Surprised: "You're experiencing something unexpected. Life is full of wonderful surprises.",
  Neutral: "You're in a balanced, calm state. This centered feeling is a foundation for positive growth.",
  Disgust: "You're feeling aversion or discomfort. Letting go of what disturbs you brings clarity.",
};

export type EmotionType = keyof typeof emotionQuotes;

const validEmotions = Object.keys(emotionQuotes) as EmotionType[];

function validateEmotion(emotion: string): EmotionType {
  const trimmedEmotion = emotion.trim();
  if (validEmotions.includes(trimmedEmotion as EmotionType)) {
    return trimmedEmotion as EmotionType;
  }
  console.warn(`Invalid emotion received: "${emotion}", defaulting to Neutral`);
  return "Neutral";
}

export async function analyzeTextEmotion(text: string): Promise<EmotionType> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an emotion detection system. Analyze the text and respond with ONLY ONE of these emotions: Happy, Sad, Angry, Fear, Surprised, Neutral, Disgust. Respond with just the emotion name, nothing else.`,
        },
        {
          role: "user",
          content: text,
        },
      ],
      temperature: 0.3,
    });

    const emotion = response.choices[0].message.content || "Neutral";
    return validateEmotion(emotion);
  } catch (error) {
    console.error("OpenAI text analysis error:", error);
    throw new Error("Failed to analyze text emotion");
  }
}

export async function analyzeImageEmotion(imageData: string): Promise<EmotionType> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a facial emotion detection system. Analyze the image and detect the primary emotion on the person's face. Respond with ONLY ONE of these emotions: Happy, Sad, Angry, Fear, Surprised, Neutral, Disgust. Respond with just the emotion name, nothing else.`,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: imageData,
              },
            },
          ],
        },
      ],
      temperature: 0.3,
    });

    const emotion = response.choices[0].message.content || "Neutral";
    return validateEmotion(emotion);
  } catch (error) {
    console.error("OpenAI image analysis error:", error);
    throw new Error("Failed to analyze image emotion");
  }
}

export async function transcribeAndAnalyze(audioBuffer: Buffer): Promise<{ text: string; emotion: EmotionType }> {
  try {
    const file = new File([audioBuffer], "audio.webm", { type: "audio/webm" });
    
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: "whisper-1",
    });

    const text = transcription.text;
    
    if (!text || text.trim().length === 0) {
      return { text: "", emotion: "Neutral" };
    }

    const emotion = await analyzeTextEmotion(text);

    return { text, emotion };
  } catch (error) {
    console.error("OpenAI speech analysis error:", error);
    throw new Error("Failed to analyze speech");
  }
}

export async function generateTTS(emotion: EmotionType): Promise<Buffer> {
  try {
    const quote = emotionQuotes[emotion];
    
    const response = await openai.audio.speech.create({
      model: "tts-1-hd",
      voice: "onyx",
      input: quote,
      speed: 0.9,
    });

    const buffer = Buffer.from(await response.arrayBuffer());
    return buffer;
  } catch (error) {
    console.error("OpenAI TTS error:", error);
    throw new Error("Failed to generate audio");
  }
}
