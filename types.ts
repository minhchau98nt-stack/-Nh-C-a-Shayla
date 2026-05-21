
export interface Chapter {
  id: string;
  number: number;
  title: string;
  content: string;
  createdAt: number;
}

export interface Character {
  id: string;
  name: string;
  role: string; // e.g., "Nhân vật chính", "Phản diện", "Phụ"
  age?: string;
  gender?: string;
  appearance?: string;
  description: string;
  traits: string[];
  history: string;
  notes?: string; // Ghi chú đặc biệt / Điều cấm
}

export interface Location {
  id: string;
  name: string;
  description: string;
  details: string;
}

export interface StoryEvent {
  id: string;
  name: string;
  description: string;
  impact: string; // Tác động đến cốt truyện
  time?: string; // Thời điểm diễn ra
}

export interface StoryItem {
  id: string;
  name: string;
  description: string;
  effect: string; // Tác dụng/Công năng
  rarity?: string; // Độ hiếm
  type?: string; // Hữu hình / Vô hình
}

export interface WorldInfo {
  name: string;
  type: string;
  scale: string;
  era: string;
  rules: string[];
  description: string;
  locations: Location[];
  events?: StoryEvent[];
  items?: StoryItem[];
}

export interface Relationship {
  id: string;
  sourceId: string;
  targetId: string;
  type: string;
  description: string;
}

export interface StoryPillars {
  world: WorldInfo;
  characters: Character[];
  relationships?: Relationship[];
  system: string;
  mainPlot: string;
}

export interface Story {
  id: string;
  title: string;
  pillars: StoryPillars;
  style: string;
  readerFeedback: string;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó';
  isAdult: boolean;
  chapters: Chapter[];
  suggestions: string;
}

export interface StoryTemplate {
  name?: string;
  world: WorldInfo;
  characters: Character[];
  system: string;
  mainPlot: string;
  style: string;
  readerFeedback?: string;
  difficulty: 'Dễ' | 'Trung bình' | 'Khó';
  suggestions: string;
  chapters?: Chapter[];
}

export interface GenerationConfig {
  autoGenerate: boolean;
  autoAdvance: boolean;
}
