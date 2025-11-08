
import React from 'react';
import { Tile } from '../../types';
import { DroppableTile, DraggedTileItem } from './DroppableTile';

interface BoardCanvasProps {
    grid: (Tile | null)[][];
    onDrop: (row: number, col: number, item: DraggedTileItem) => void;
    onRemoveTile: (row: number, col: number) => void;
    onEditTile: (row: number, col: number) => void;
}

export const BoardCanvas: React.FC<BoardCanvasProps> = ({ grid, onDrop, onRemoveTile, onEditTile }) => {
    return (
        <main className="flex-grow bg-white rounded-lg shadow-md p-4 overflow-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {grid.map((row, rowIndex) =>
                    row.map((tile, colIndex) => (
                        <DroppableTile
                            key={`${rowIndex}-${colIndex}`}
                            row={rowIndex}
                            col={colIndex}
                            tile={tile}
                            onDrop={(item) => onDrop(rowIndex, colIndex, item)}
                            onRemove={() => onRemoveTile(rowIndex, colIndex)}
                            onEdit={() => onEditTile(rowIndex, colIndex)}
                        />
                    ))
                )}
            </div>
        </main>
    );
};
