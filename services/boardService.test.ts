import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import boardService from './boardService';
import apiService from './apiService';

jest.mock('./apiService');

const mockedApiService = apiService as jest.Mocked<typeof apiService>;

describe('boardService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('getBoards should call apiService.get with pagination parameters and map results', async () => {
    mockedApiService.get.mockResolvedValue({
      success: true,
      data: [
        { id: '1', name: 'Board 1', description: 'Desc 1', isPublic: true, icons: [] },
      ],
      pagination: { page: 1, limit: 10, hasMore: false, count: 1 },
    } as any);

    const result = await boardService.getBoards();

    expect(mockedApiService.get).toHaveBeenCalledWith('/boards?page=1&limit=10&orderBy=updatedAt&orderDirection=desc');
    expect(result.items).toEqual([
      { id: '1', title: 'Board 1', description: 'Desc 1', isPublic: true, updatedAt: undefined },
    ]);
    expect(result.pagination).toEqual({ page: 1, limit: 10, hasMore: false, total: 1, nextCursor: null });
  });

  it('getPublicBoards should include search and return boards with grids', async () => {
    mockedApiService.get.mockResolvedValue({
      success: true,
      data: [
        {
          id: 'pb-1',
          name: 'Public Board',
          description: 'Shared board',
          isPublic: true,
          icons: [],
        },
      ],
      pagination: { page: 1, limit: 12, hasMore: true, count: 20 },
    } as any);

    const result = await boardService.getPublicBoards({ search: 'daily' });

    expect(mockedApiService.get).toHaveBeenCalledWith('/boards/public?page=1&limit=12&orderBy=updatedAt&orderDirection=desc&search=daily');
    expect(result.items[0]).toMatchObject({ id: 'pb-1', title: 'Public Board', isPublic: true });
    expect(result.pagination.hasMore).toBe(true);
  });

  it('getBoard should call apiService.get with boardId and map grid', async () => {
    mockedApiService.get.mockResolvedValue({
      success: true,
      data: {
        id: '1',
        name: 'Test',
        description: 'Test desc',
        isPublic: false,
        icons: [],
      },
    } as any);

    const board = await boardService.getBoard('1');

    expect(mockedApiService.get).toHaveBeenCalledWith('/boards/1');
    expect(board).toMatchObject({ id: '1', title: 'Test', isPublic: false, grid: expect.any(Array) });
  });

  it('createBoard should post transformed data to API', async () => {
    mockedApiService.post.mockResolvedValue({
      success: true,
      data: {
        id: '2',
        name: 'New Board',
        description: 'New',
        isPublic: false,
        icons: [],
      },
    } as any);

    const newBoard = { title: 'New Board', description: 'New', grid: [[]], isPublic: false } as any;

    const result = await boardService.createBoard(newBoard);

    expect(mockedApiService.post).toHaveBeenCalledWith('/boards', expect.objectContaining({
      name: 'New Board',
      description: 'New',
      icons: expect.any(Array),
    }));
    expect(result).toMatchObject({ id: '2', title: 'New Board' });
  });

  it('deleteBoard should call apiService.delete with boardId', async () => {
    mockedApiService.delete.mockResolvedValue(undefined as any);
    await boardService.deleteBoard('1');
    expect(mockedApiService.delete).toHaveBeenCalledWith('/boards/1');
  });

  it('copyBoard should fetch board and create a new copy', async () => {
    mockedApiService.get.mockResolvedValueOnce({
      success: true,
      data: {
        id: 'public-1',
        name: 'Public Board',
        description: 'Shared',
        isPublic: true,
        icons: [],
      },
    } as any);

    mockedApiService.post.mockResolvedValueOnce({
      success: true,
      data: {
        id: 'copy-1',
        name: 'Copy of Public Board',
        description: 'Shared',
        isPublic: false,
        icons: [],
      },
    } as any);

    const result = await boardService.copyBoard('public-1');

    expect(mockedApiService.get).toHaveBeenCalledWith('/boards/public-1');
    expect(mockedApiService.post).toHaveBeenCalledWith('/boards', expect.objectContaining({
      name: 'Copy of Public Board',
      isPublic: false,
    }));
    expect(result.title).toBe('Copy of Public Board');
  });
});
