
export interface OnboardingData {
  country: string;
  region: string;
  primaryLanguage: string;
  primaryDialect: string;
  secondaryLanguage: string;
  secondaryDialect: string;
  age: number;
  gender: string;
  religion: string;
  ethnicity: string;
}

export type TileCategory = string;

export interface Tile {
  id: string;
  label: string;
  image: string; // URL or base64 string
  audio: string; // base64 string or stream URL
  category: TileCategory;
  color?: string; // key referencing TILE_COLOR_OPTIONS
}

export interface UserProfile extends OnboardingData {
  id: string;
  email: string;
  displayName: string;
  hasCompletedOnboarding: boolean;
}

export interface Board {
  id: string;
  title: string;
  description: string;
  grid: (Tile | null)[][];
  isPublic?: boolean;
  authorName?: string;
}

export type BoardTemplate = Omit<Board, 'id'>;