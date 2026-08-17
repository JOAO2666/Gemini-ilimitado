import { GeminiModelId, SearchGroundingMetadata } from './gemini';

export type { GeminiModelId, GeminiModelInfo, SearchGroundingMetadata } from './gemini';

export interface FileAttachment {
  id: string;
  name: string;
  type: string; // e.g. 'image/png', 'application/pdf', 'audio/mp3', 'text/plain'
  size: number;
  dataUrl: string;
  base64: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
  attachments?: FileAttachment[];
  searchGrounding?: SearchGroundingMetadata;
  thinkingContent?: string;
  isStreaming?: boolean;
  error?: string;
  modelUsed?: GeminiModelId;
  gemUsed?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  model: GeminiModelId;
  gemId?: string;
  searchGroundingEnabled: boolean;
  deepResearchEnabled?: boolean;
  pinned?: boolean;
}

export interface Gem {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'coding' | 'writing' | 'research' | 'productivity' | 'custom';
  systemInstruction: string;
  defaultModel: GeminiModelId;
  tags: string[];
  isBuiltIn?: boolean;
  author?: string;
}

export interface Extension {
  id: string;
  name: string;
  description: string;
  icon: string;
  provider: 'Google Workspace' | 'YouTube' | 'Google Maps' | 'Google Drive' | 'Python Runner';
  enabled: boolean;
  badge?: string;
  capabilities: string[];
}

export interface DeepResearchStep {
  id: string;
  title: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  queries: string[];
  findings?: string;
}

export interface DeepResearchSource {
  title: string;
  url: string;
  snippet: string;
  domain: string;
}

export interface DeepResearchState {
  isActive: boolean;
  query: string;
  progress: number;
  currentStepIndex: number;
  steps: DeepResearchStep[];
  sources: DeepResearchSource[];
  summary?: string;
  report?: string;
  isComplete: boolean;
}

export interface AppSettings {
  apiKey: string;
  activeModel: GeminiModelId;
  temperature: number;
  thinkingBudget: number;
  searchGroundingDefault: boolean;
  theme: 'dark' | 'light';
  isDemoMode: boolean;
  speechEnabled: boolean;
  customSystemPrompt: string;
}
