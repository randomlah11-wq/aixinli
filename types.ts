export enum AppStage {
  WELCOME = 'WELCOME',
  SETUP = 'SETUP',
  STAGE = 'STAGE',
  ANALYSIS = 'ANALYSIS'
}

export enum RoleType {
  USER = 'USER',
  AI_ACTOR = 'AI_ACTOR',
  AI_DIRECTOR = 'AI_DIRECTOR'
}

export interface Character {
  name: string;
  role: string; // e.g., "Mother", "Partner", "Boss"
  traits: string; // e.g., "Strict, anxious", "Avoidant, quiet"
}

export interface Message {
  id: string;
  sender: RoleType;
  content: string;
  emotion?: string; // e.g., "Angry", "Sad"
  timestamp: number;
}

export interface DramaContextType {
  stage: AppStage;
  setStage: (stage: AppStage) => void;
  theme: string;
  setTheme: (theme: string) => void;
  userCharacter: Character;
  setUserCharacter: (char: Character) => void;
  aiCharacter: Character;
  setAiCharacter: (char: Character) => void;
  messages: Message[];
  addMessage: (msg: Message) => void;
  resetDrama: () => void;
}

export interface AnalysisResult {
  emotionalPattern: string;
  hiddenNeeds: string;
  communicationBlindSpots: string;
  healingSuggestions: string[];
  emotionalScore: number; // 0-100 intensity
  chartData: { name: string; intensity: number; label: string }[];
}
