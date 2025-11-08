import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import BoardsListPage from './BoardsListPage';
import boardService from '../services/boardService';

jest.mock('../services/boardService');

const mockedBoardService = boardService as jest.Mocked<typeof boardService>;

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('BoardsListPage', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    // FIX: Replace `global` with `window` to fix "Cannot find name 'global'" error.
    window.confirm = jest.fn(() => true);
  });

  it('shows loading state before boards are fetched', () => {
    mockedBoardService.getBoards.mockResolvedValueOnce([]);
    renderWithRouter(<BoardsListPage />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('displays a list of boards on successful fetch', async () => {
    const mockBoards = [
      { id: '1', title: 'Daily Routine', description: 'My daily board' },
      { id: '2', title: 'Food', description: 'Things I like to eat' },
    ];
    mockedBoardService.getBoards.mockResolvedValue(mockBoards);

    renderWithRouter(<BoardsListPage />);

    const list = await screen.findByRole('list');
    expect(list).not.toBeNull();
    expect(screen.getByText('Daily Routine')).not.toBeNull();
    expect(screen.getByText('Food')).not.toBeNull();
  });
  
  it('displays an empty state message when no boards are found', async () => {
    mockedBoardService.getBoards.mockResolvedValue([]);
    renderWithRouter(<BoardsListPage />);

    const message = await screen.findByText("You don't have any boards yet. Create one to get started!");
    expect(message).not.toBeNull();
  });

  it('displays an error message on fetch failure', async () => {
    const errorMessage = 'Failed to fetch boards.';
    mockedBoardService.getBoards.mockRejectedValue(new Error(errorMessage));
    renderWithRouter(<BoardsListPage />);

    const error = await screen.findByText(errorMessage);
    expect(error).not.toBeNull();
  });

  it('deletes a board when delete button is clicked and confirmed', async () => {
    const mockBoards = [{ id: '1', title: 'Board to Delete', description: 'A board' }];
    mockedBoardService.getBoards.mockResolvedValue([...mockBoards]);
    mockedBoardService.deleteBoard.mockResolvedValue();

    renderWithRouter(<BoardsListPage />);

    await screen.findByText('Board to Delete');
    const deleteButton = screen.getByRole('button', { name: 'Delete' });
    
    fireEvent.click(deleteButton);

    // FIX: Replace `global` with `window` to fix "Cannot find name 'global'" error.
    expect(window.confirm).toHaveBeenCalledWith('Are you sure you want to delete this board? This action cannot be undone.');
    
    await waitFor(() => {
        expect(mockedBoardService.deleteBoard).toHaveBeenCalledWith('1');
    });

    await waitFor(() => {
      expect(screen.queryByText('Board to Delete')).toBeNull();
    });
  });
});