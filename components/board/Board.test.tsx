import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from '@jest/globals';
import { Board } from './Board';
import { Tile } from '../../types';

describe('Board component', () => {
  const mockTile1: Tile = { id: 't1', label: 'Hello', image: '', audio: '', category: 'Actions' };
  const mockTile2: Tile = { id: 't2', label: 'World', image: '', audio: '', category: 'Things' };
  const mockGrid: (Tile | null)[][] = [
      [mockTile1, mockTile2, null, null, null, null],
      [null, null, null, null, null, null],
      [null, null, null, null, null, null],
      [null, null, null, null, null, null],
  ];

  it('renders the grid of tiles', () => {
    render(<Board grid={mockGrid} />);
    expect(screen.getByRole('button', { name: 'Hello' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'World' })).not.toBeNull();
  });

  it('adds tile label to sentence bar on click', () => {
    render(<Board grid={mockGrid} />);
    const sentenceBar = screen.getByRole('status');
    expect(sentenceBar.textContent).toBe('');
    
    const tile1Button = screen.getByRole('button', { name: 'Hello' });
    fireEvent.click(tile1Button);
    expect(sentenceBar.textContent).toBe('Hello');
    
    const tile2Button = screen.getByRole('button', { name: 'World' });
    fireEvent.click(tile2Button);
    expect(sentenceBar.textContent).toBe('Hello World');
  });

  it('renders empty slots for null tiles', () => {
    render(<Board grid={mockGrid} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(2);
  });
});
