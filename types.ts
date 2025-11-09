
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

export interface TileTranslation {
  originalText: string;
  translatedText: string;
  targetLanguage: string;
  targetDialect?: string | null;
}

export interface TileAudioAsset {
  publicUrl?: string;
  mimeType?: string;
  language?: string;
  dialect?: string | null;
  size?: number;
  transcription?: string | null;
  /** Optional raw/base64 payload for backward compatibility */
  dataUri?: string;
}

export interface Tile {
  id: string;
  label: string;
  image: string; // URL or base64 string
  audio?: TileAudioAsset | string | null; // asset metadata or legacy audio string
  translation?: TileTranslation | null;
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

export interface BoardTemplate extends Omit<Board, 'id'> {
  icon?: string;
}