import { Board, Tile } from '../types';
import apiService from './apiService';

/**
 * Board Service - Real API Implementation
 * 
 * This service handles all board-related API calls to the backend.
 * It transforms between the frontend Board format (with grid) and 
 * the API format (with icons array and positions).
 * 
 * Data Transformations:
 * - Frontend: Board with grid: (Tile | null)[][] (2D array)
 * - API: Board with icons: Array<{id, text, position: {x, y}, category}>
 * 
 * Note: This implementation assumes the API returns full icon data
 * (including image URLs and audio). If the API only returns icon IDs,
 * we may need to fetch icon details separately in the future.
 */

// Grid dimensions (must match BoardBuilderPage)
const GRID_ROWS = 4;
const GRID_COLS = 6;

// API Response Types
interface ApiBoardIcon {
  id: string;
  text?: string;
  label?: string;
  position: { x: number; y: number };
  category?: string;
  image?: string;
  audio?: string | ApiBoardIconAudio | null;
  publicUrl?: string;
  color?: string; // Added color to interface
  translation?: ApiBoardIconTranslation | null;
}

interface ApiBoardIconAudio {
  publicUrl?: string;
  mimeType?: string;
  language?: string;
  dialect?: string;
  size?: number;
  transcription?: string;
  dataUri?: string;
}

interface ApiBoardIconTranslation {
  originalText?: string;
  translatedText?: string;
  targetLanguage?: string;
  targetDialect?: string;
}

interface ApiBoard {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  icons: ApiBoardIcon[];
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiBoardListResponse {
  success: boolean;
  data: ApiBoard[];
  pagination?: {
    count: number;
    hasMore: boolean;
    page: number;
    limit: number;
    nextCursor?: string | null;
  };
}

interface ApiBoardResponse {
  success: boolean;
  data: ApiBoard;
  message?: string;
}

interface ApiErrorResponse {
  error: string;
  code?: string;
  details?: any;
  timestamp?: string;
}

/**
 * Convert API icon array to frontend grid format
 * Handles cases where icons might have partial data or need to be fetched separately
 */
const iconsToGrid = (icons: ApiBoardIcon[]): (Tile | null)[][] => {
  const grid: (Tile | null)[][] = Array.from({ length: GRID_ROWS }, () => 
    Array(GRID_COLS).fill(null)
  );

  if (!icons || !Array.isArray(icons)) {
    return grid;
  }

  icons.forEach(icon => {
    if (!icon || !icon.position) {
      return; // Skip invalid icons
    }

    const { position, id, text, label, category, image, audio, publicUrl, color, translation } = icon;
    const row = position.y;
    const col = position.x;

    // Validate position is within grid bounds
    if (row >= 0 && row < GRID_ROWS && col >= 0 && col < GRID_COLS) {
      // Use publicUrl if available (from Cloud Storage), otherwise use image (base64 or URL)
      const imageUrl = publicUrl || image || '';
      const iconLabel = label || text || '';
      
      // Only create tile if we have at least an ID and label
      if (id && iconLabel) {
        grid[row][col] = {
          id,
          label: iconLabel,
          image: imageUrl,
          audio: normalizeAudioAsset(audio, publicUrl),
          category: category || 'Things',
          color,
          translation: normalizeTranslation(translation, iconLabel),
        };
      }
    }
  });

  return grid;
};

/**
 * Convert frontend grid format to API icon array format
 */
const gridToIcons = (grid: (Tile | null)[][]): ApiBoardIcon[] => {
  const icons: ApiBoardIcon[] = [];

  grid.forEach((row, rowIndex) => {
    row.forEach((tile, colIndex) => {
      if (tile) {
        icons.push({
          id: tile.id,
          text: tile.label,
          label: tile.label,
          position: { x: colIndex, y: rowIndex },
          category: tile.category,
          image: tile.image,
          audio: tile.audio ?? undefined,
          translation: tile.translation ?? undefined,
          color: tile.color,
        });
      }
    });
  });

  return icons;
};

const normalizeAudioAsset = (audio: ApiBoardIcon['audio'], fallbackUrl?: string): Tile['audio'] => {
  if (!audio && fallbackUrl) {
    return { publicUrl: fallbackUrl };
  }

  if (typeof audio === 'string') {
    const trimmed = audio.trim();
    if (!trimmed && fallbackUrl) {
      return { publicUrl: fallbackUrl };
    }
    return trimmed || undefined;
  }

  if (!audio) {
    return fallbackUrl ? { publicUrl: fallbackUrl } : undefined;
  }

  return {
    publicUrl: audio.publicUrl || fallbackUrl,
    mimeType: audio.mimeType,
    language: audio.language,
    dialect: audio.dialect,
    size: audio.size,
    transcription: audio.transcription,
    dataUri: audio.dataUri,
  };
};

const normalizeTranslation = (
  translation: ApiBoardIconTranslation | null | undefined,
  fallbackOriginal: string
): Tile['translation'] => {
  if (!translation || !translation.translatedText) {
    return undefined;
  }

  return {
    originalText: translation.originalText || fallbackOriginal,
    translatedText: translation.translatedText,
    targetLanguage: translation.targetLanguage ?? '',
    targetDialect: translation.targetDialect ?? null,
  };
};

export interface PaginationInfo {
  page: number;
  limit: number;
  hasMore: boolean;
  total?: number;
  nextCursor?: string | null;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationInfo;
}

export interface BoardSummary extends Pick<Board, 'id' | 'title' | 'description' | 'isPublic'> {
  updatedAt?: string;
}

export interface BoardListOptions {
  page?: number;
  limit?: number;
  orderBy?: 'createdAt' | 'updatedAt' | 'name';
  orderDirection?: 'asc' | 'desc';
}

export interface PublicBoardListOptions extends BoardListOptions {
  search?: string;
}

const buildPaginationInfo = (
  apiPagination: ApiBoardListResponse['pagination'],
  fallbackPage: number,
  fallbackLimit: number,
  dataLength: number
): PaginationInfo => ({
  page: apiPagination?.page ?? fallbackPage,
  limit: apiPagination?.limit ?? fallbackLimit,
  hasMore: apiPagination?.hasMore ?? dataLength >= fallbackLimit,
  total: apiPagination?.count,
  nextCursor: apiPagination?.nextCursor ?? null,
});

/**
 * Convert API board to frontend board format
 */
const apiBoardToBoard = (apiBoard: ApiBoard): Board => {
  return {
    id: apiBoard.id,
    title: apiBoard.name,
    description: apiBoard.description || '',
    isPublic: apiBoard.isPublic || false,
    grid: iconsToGrid(apiBoard.icons || []),
    authorName: undefined, // API doesn't return author name directly
  };
};

/**
 * Convert frontend board to API board format
 */
const boardToApiBoard = (board: Omit<Board, 'id'> | Board): Omit<ApiBoard, 'id'> => {
  return {
    name: board.title,
    description: board.description || '',
    isPublic: board.isPublic || false,
    icons: gridToIcons(board.grid),
  };
};

/**
 * Get user's boards with pagination support
 */
const getBoards = async (options: BoardListOptions = {}): Promise<PaginatedResult<BoardSummary>> => {
  const {
    page = 1,
    limit = 10,
    orderBy = 'updatedAt',
    orderDirection = 'desc',
  } = options;

  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      orderBy,
      orderDirection,
    });

    const response = await apiService.get<ApiBoardListResponse>(`/boards?${params.toString()}`);
    
    if (!response.success) {
      throw new Error('Failed to fetch boards');
    }

    const boards: BoardSummary[] = response.data.map(board => ({
      id: board.id,
      title: board.name,
      description: board.description || '',
      isPublic: board.isPublic,
      updatedAt: board.updatedAt,
    }));

    return {
      items: boards,
      pagination: buildPaginationInfo(response.pagination, page, limit, boards.length),
    };
  } catch (error: any) {
    console.error('Error fetching boards:', error);
    const status = error.status || error.response?.status;
    if (status === 401) {
      throw new Error('Please sign in to view your boards.');
    }
    throw new Error(error.message || 'Failed to fetch boards. Please try again.');
  }
};

/**
 * Get public boards (no authentication required) with pagination/search support
 */
const getPublicBoards = async (
  options: PublicBoardListOptions = {}
): Promise<PaginatedResult<Board>> => {
  const {
    search,
    page = 1,
    limit = 12,
    orderBy = 'updatedAt',
    orderDirection = 'desc',
  } = options;

  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      orderBy,
      orderDirection,
    });

    if (search && search.trim()) {
      params.append('search', search.trim());
    }

    const response = await apiService.get<ApiBoardListResponse>(`/boards/public?${params.toString()}`);
    
    if (!response.success) {
      throw new Error('Failed to fetch public boards');
    }

    const boards = response.data.map(apiBoardToBoard);

    return {
      items: boards,
      pagination: buildPaginationInfo(response.pagination, page, limit, boards.length),
    };
  } catch (error: any) {
    console.error('Error fetching public boards:', error);
    const status = error.status || error.response?.status;
    if (status === 503) {
      throw new Error('Service temporarily unavailable. Please try again later.');
    }
    throw new Error(error.message || 'Failed to fetch public boards. Please try again.');
  }
};

/**
 * Get a specific board by ID
 */
const getBoard = async (boardId: string): Promise<Board> => {
  try {
    const response = await apiService.get<ApiBoardResponse>(`/boards/${boardId}`);
    
    if (!response.success || !response.data) {
      throw new Error('Board not found');
    }

    return apiBoardToBoard(response.data);
  } catch (error: any) {
    console.error('Error fetching board:', error);
    const status = error.status || error.response?.status;
    if (status === 404) {
      throw new Error('Board not found');
    }
    if (status === 403) {
      throw new Error('You do not have permission to view this board.');
    }
    throw new Error(error.message || 'Failed to fetch board. Please try again.');
  }
};

/**
 * Create a new board
 */
const createBoard = async (boardData: Omit<Board, 'id'>): Promise<Board> => {
  try {
    const apiBoardData = boardToApiBoard(boardData);
    const response = await apiService.post<ApiBoardResponse>('/boards', apiBoardData);
    
    if (!response.success || !response.data) {
      throw new Error('Failed to create board');
    }

    return apiBoardToBoard(response.data);
  } catch (error: any) {
    console.error('Error creating board:', error);
    const status = error.status || error.response?.status;
    if (status === 401) {
      throw new Error('Please sign in to create a board.');
    }
    if (status === 400) {
      throw new Error(error.message || 'Invalid board data. Please check your input.');
    }
    throw new Error(error.message || 'Failed to create board. Please try again.');
  }
};

/**
 * Update an existing board
 */
const updateBoard = async (boardId: string, boardData: Partial<Omit<Board, 'id'>>): Promise<Board> => {
  try {
    // Get current board first to merge with updates
    const currentBoard = await getBoard(boardId);
    
    // Merge updates with current board
    const updatedBoard: Omit<Board, 'id'> = {
      title: boardData.title !== undefined ? boardData.title : currentBoard.title,
      description: boardData.description !== undefined ? boardData.description : currentBoard.description,
      isPublic: boardData.isPublic !== undefined ? boardData.isPublic : currentBoard.isPublic,
      grid: boardData.grid !== undefined ? boardData.grid : currentBoard.grid,
    };

    const apiBoardData = boardToApiBoard(updatedBoard);
    const response = await apiService.put<ApiBoardResponse>(`/boards/${boardId}`, apiBoardData);
    
    if (!response.success || !response.data) {
      throw new Error('Failed to update board');
    }

    return apiBoardToBoard(response.data);
  } catch (error: any) {
    console.error('Error updating board:', error);
    const status = error.status || error.response?.status;
    if (status === 404) {
      throw new Error('Board not found');
    }
    if (status === 403) {
      throw new Error('You do not have permission to update this board.');
    }
    if (status === 401) {
      throw new Error('Please sign in to update this board.');
    }
    throw new Error(error.message || 'Failed to update board. Please try again.');
  }
};

/**
 * Delete a board
 */
const deleteBoard = async (boardId: string): Promise<void> => {
  try {
    await apiService.delete(`/boards/${boardId}`);
  } catch (error: any) {
    console.error('Error deleting board:', error);
    const status = error.status || error.response?.status;
    if (status === 404) {
      throw new Error('Board not found');
    }
    if (status === 403) {
      throw new Error('You do not have permission to delete this board.');
    }
    if (status === 401) {
      throw new Error('Please sign in to delete this board.');
    }
    throw new Error(error.message || 'Failed to delete board. Please try again.');
  }
};

/**
 * Copy a public board to user's boards
 */
const copyBoard = async (boardId: string): Promise<Board> => {
  try {
    // Get the board to copy
    const boardToCopy = await getBoard(boardId);
    
    // Create a new board with copied data
    const newBoard: Omit<Board, 'id'> = {
      title: `Copy of ${boardToCopy.title}`,
      description: boardToCopy.description,
      grid: boardToCopy.grid,
      isPublic: false, // Copied boards are always private
    };

    return await createBoard(newBoard);
  } catch (error: any) {
    console.error('Error copying board:', error);
    throw new Error(error.message || 'Failed to copy board. Please try again.');
  }
};

const boardService = {
  getBoards,
  getPublicBoards,
  getBoard,
  createBoard,
  updateBoard,
  deleteBoard,
  copyBoard,
};

export default boardService;
export type {
  BoardSummary,
  BoardListOptions,
  PublicBoardListOptions,
  PaginationInfo,
  PaginatedResult,
};
