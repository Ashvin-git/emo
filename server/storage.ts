import { type EmotionResult, type InsertEmotionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createEmotionResult(result: InsertEmotionResult): Promise<EmotionResult>;
  getEmotionResult(id: string): Promise<EmotionResult | undefined>;
  getRecentEmotionResults(limit?: number): Promise<EmotionResult[]>;
}

export class MemStorage implements IStorage {
  private emotionResults: Map<string, EmotionResult>;

  constructor() {
    this.emotionResults = new Map();
  }

  async createEmotionResult(insertResult: InsertEmotionResult): Promise<EmotionResult> {
    const id = randomUUID();
    const result: EmotionResult = {
      ...insertResult,
      id,
      timestamp: new Date(),
    };
    this.emotionResults.set(id, result);
    return result;
  }

  async getEmotionResult(id: string): Promise<EmotionResult | undefined> {
    return this.emotionResults.get(id);
  }

  async getRecentEmotionResults(limit: number = 10): Promise<EmotionResult[]> {
    const results = Array.from(this.emotionResults.values());
    return results
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
