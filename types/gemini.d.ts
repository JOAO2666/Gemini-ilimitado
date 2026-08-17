export type GeminiModelId =
  | 'gemini-3.6-flash'
  | 'gemini-3.5-pro'
  | 'gemini-2.5-pro'
  | 'gemini-2.5-flash'
  | 'gemini-2.0-flash';

export interface GeminiModelInfo {
  id: GeminiModelId;
  name: string;
  badge: string;
  tagline: string;
  contextWindow: string;
  strengths: string[];
  recommendedFor: string;
  isPro?: boolean;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingSupport {
  groundingChunkIndices: number[];
  confidenceScores: number[];
  segment: {
    startIndex?: number;
    endIndex?: number;
    text?: string;
  };
}

export interface SearchGroundingMetadata {
  webSearchQueries?: string[];
  searchChunks?: Array<{
    title: string;
    url: string;
    snippet: string;
  }>;
  groundingSupports?: GroundingSupport[];
  searchEntryPoint?: {
    renderedContent?: string;
  };
}

export interface MultimodalPart {
  inlineData?: {
    mimeType: string;
    data: string; // base64
  };
  text?: string;
}

export interface GeminiApiRequest {
  contents: Array<{
    role: 'user' | 'model';
    parts: MultimodalPart[];
  }>;
  systemInstruction?: {
    parts: Array<{ text: string }>;
  };
  generationConfig?: {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxOutputTokens?: number;
    thinkingConfig?: {
      thinkingBudget?: number;
    };
  };
  tools?: Array<{
    googleSearch?: Record<string, unknown>;
  }>;
}

export interface GeminiApiResponseChunk {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
      role?: string;
    };
    groundingMetadata?: SearchGroundingMetadata;
    finishReason?: string;
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}
