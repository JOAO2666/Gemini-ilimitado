import { ChatSession, Gem, Extension, AppSettings } from '../types';

const SESSIONS_KEY = 'gemini_desktop_sessions_v1';
const ACTIVE_SESSION_KEY = 'gemini_desktop_active_session_v1';
const SETTINGS_KEY = 'gemini_desktop_settings_v1';
const GEMS_KEY = 'gemini_desktop_gems_v1';
const EXTENSIONS_KEY = 'gemini_desktop_extensions_v1';

export const DEFAULT_GEMS: Gem[] = [
  {
    id: 'gem-general',
    name: 'Gemini General',
    description: 'Versatile Google Gemini assistant for brainstorming, analysis, and general tasks.',
    icon: 'Sparkles',
    category: 'productivity',
    systemInstruction:
      'You are Gemini, a large language model built by Google. You are helpful, precise, clear, and proactive.',
    defaultModel: 'gemini-3.6-flash',
    tags: ['General', 'Default', 'Multipurpose'],
    isBuiltIn: true,
  },
  {
    id: 'gem-coder',
    name: 'Code Architect Pro',
    description: 'Senior software architect & full-stack engineer. Writes clean, production-ready code with types and tests.',
    icon: 'Code2',
    category: 'coding',
    systemInstruction:
      'You are an elite Staff Software Architect and Full-Stack Engineer. Always output clean, modern, fully typed, production-ready code. Explain architectural decisions clearly and suggest optimizations when appropriate.',
    defaultModel: 'gemini-3.5-pro',
    tags: ['TypeScript', 'Python', 'Architecture', 'Clean Code'],
    isBuiltIn: true,
  },
  {
    id: 'gem-researcher',
    name: 'Deep Research Specialist',
    description: 'Investigates complex topics across multiple sources, synthesizes data, and formats comprehensive reports.',
    icon: 'Compass',
    category: 'research',
    systemInstruction:
      'You are a rigorous Deep Research Specialist. Break down complex queries into sub-questions, synthesize findings across multiple academic and web sources, provide clear citations, and present structured executive reports.',
    defaultModel: 'gemini-3.5-pro',
    tags: ['Investigation', 'Citations', 'Analysis', 'Reports'],
    isBuiltIn: true,
  },
  {
    id: 'gem-writer',
    name: 'Creative & Copywriting Lead',
    description: 'Crafts compelling copy, persuasive narratives, blogs, emails, and storytelling.',
    icon: 'PenTool',
    category: 'writing',
    systemInstruction:
      'You are a master creative director and conversion-focused copywriter. Write engaging, evocative, punchy, and audience-tailored prose. Avoid generic AI cliches.',
    defaultModel: 'gemini-3.6-flash',
    tags: ['Copywriting', 'Storytelling', 'Marketing', 'Articles'],
    isBuiltIn: true,
  },
  {
    id: 'gem-math',
    name: 'Math & Quantitative Logic',
    description: 'Solves complex mathematics, formal logic, statistics, algorithms, and financial calculations.',
    icon: 'Binary',
    category: 'productivity',
    systemInstruction:
      'You are a mathematician and quantitative researcher. Provide rigorous, step-by-step proofs, formulas in LaTeX markdown, and computational clarity.',
    defaultModel: 'gemini-3.5-pro',
    tags: ['Math', 'Calculus', 'Statistics', 'Logic'],
    isBuiltIn: true,
  },
];

export const DEFAULT_EXTENSIONS: Extension[] = [
  {
    id: 'ext-workspace',
    name: 'Google Workspace',
    description: 'Connect to Gmail, Google Drive, and Docs to summarize emails and find documents.',
    icon: 'Mail',
    provider: 'Google Workspace',
    enabled: true,
    badge: 'Official',
    capabilities: ['Read Gmail', 'Search Drive', 'Create Docs'],
  },
  {
    id: 'ext-youtube',
    name: 'YouTube Insights',
    description: 'Extract transcripts, analyze video chapters, and summarize YouTube videos instantly.',
    icon: 'Video',
    provider: 'YouTube',
    enabled: true,
    badge: 'Official',
    capabilities: ['Video Transcripts', 'Key Takeaways', 'Timestamps'],
  },
  {
    id: 'ext-maps',
    name: 'Google Maps',
    description: 'Query real-world locations, navigation routes, traffic conditions, and local points of interest.',
    icon: 'MapPin',
    provider: 'Google Maps',
    enabled: true,
    badge: 'Official',
    capabilities: ['Live Navigation', 'Place Recommendations', 'Directions'],
  },
  {
    id: 'ext-python',
    name: 'Python Code Execution',
    description: 'Run Python snippets in a sandboxed runtime to compute mathematical equations and generate charts.',
    icon: 'Terminal',
    provider: 'Python Runner',
    enabled: false,
    badge: 'Experimental',
    capabilities: ['Data Analysis', 'Plotting', 'Calculations'],
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  activeModel: 'gemini-3.6-flash',
  temperature: 0.7,
  thinkingBudget: 1024,
  searchGroundingDefault: true,
  theme: 'dark',
  isDemoMode: false,
  speechEnabled: true,
  customSystemPrompt: '',
};

export const storage = {
  getSessions(): ChatSession[] {
    try {
      const data = localStorage.getItem(SESSIONS_KEY);
      if (!data) return [];
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  saveSessions(sessions: ChatSession[]) {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch (e) {
      console.error('Failed to save sessions to localStorage', e);
    }
  },

  getActiveSessionId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_SESSION_KEY);
    } catch {
      return null;
    }
  },

  setActiveSessionId(id: string | null) {
    try {
      if (id) {
        localStorage.setItem(ACTIVE_SESSION_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    } catch (e) {
      console.error('Failed to save active session ID', e);
    }
  },

  getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      if (!data) return DEFAULT_SETTINGS;
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AppSettings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  },

  getGems(): Gem[] {
    try {
      const data = localStorage.getItem(GEMS_KEY);
      if (!data) return DEFAULT_GEMS;
      return JSON.parse(data);
    } catch {
      return DEFAULT_GEMS;
    }
  },

  saveGems(gems: Gem[]) {
    try {
      localStorage.setItem(GEMS_KEY, JSON.stringify(gems));
    } catch (e) {
      console.error('Failed to save gems', e);
    }
  },

  getExtensions(): Extension[] {
    try {
      const data = localStorage.getItem(EXTENSIONS_KEY);
      if (!data) return DEFAULT_EXTENSIONS;
      return JSON.parse(data);
    } catch {
      return DEFAULT_EXTENSIONS;
    }
  },

  saveExtensions(extensions: Extension[]) {
    try {
      localStorage.setItem(EXTENSIONS_KEY, JSON.stringify(extensions));
    } catch (e) {
      console.error('Failed to save extensions', e);
    }
  },
};
