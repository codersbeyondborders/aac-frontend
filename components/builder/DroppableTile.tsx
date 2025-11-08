import React, { useMemo } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Tile } from '../../types';
import { getTileColorStyle } from '../../constants';

export interface DraggedTileItem {
    icon: Tile;
    from?: {
        row: number;
        col: number;
    };
}

interface DroppableTileProps {
    tile: Tile | null;
    row: number;
    col: number;
    onDrop: (item: DraggedTileItem) => void;
    onRemove: () => void;
    onEdit: () => void;
}

export const DroppableTile: React.FC<DroppableTileProps> = ({ tile, row, col, onDrop, onRemove, onEdit }) => {
    const [{ isOver, canDrop }, drop] = useDrop<DraggedTileItem>(() => ({
        accept: 'TILE',
        drop: (item) => onDrop(item),
        collect: (monitor) => ({
            isOver: monitor.isOver(),
            canDrop: monitor.canDrop(),
        }),
    }), [onDrop]);

    const [{ isDragging }, drag] = useDrag<DraggedTileItem, void, { isDragging: boolean }>(() => ({
        type: 'TILE',
        item: () => ({
            icon: tile as Tile,
            from: { row, col },
        }),
        canDrag: () => Boolean(tile),
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }), [tile, row, col]);

    const categoryStyle = useMemo(() => getTileColorStyle(tile ?? {}), [tile]);

    return (
        <div
            ref={drop}
            className={`relative rounded-2xl border-2 transition-colors duration-150 flex items-center justify-center bg-gray-100
                ${tile ? `${categoryStyle.bg} ${categoryStyle.border}` : 'border-dashed border-gray-300'}
                ${isOver && canDrop ? 'ring-2 ring-blue-400' : ''}
            `}
        >
            {tile ? (
                <div
                    ref={drag}
                    className={`relative w-full h-full rounded-2xl p-2 flex flex-col items-center justify-center text-center select-none cursor-move ${
                        isDragging ? 'opacity-50' : 'opacity-100'
                    }`}
                >
                    {tile.image ? (
                        <img src={tile.image} alt={tile.label} className="w-16 h-16 mb-2 object-contain" />
                    ) : (
                        <span className="w-16 h-16 mb-2 flex items-center justify-center text-sm font-medium text-gray-700">
                            {tile.label}
                        </span>
                    )}
                    <span className="font-semibold text-gray-800 text-sm leading-tight">{tile.label}</span>
                    <div className="absolute top-2 right-2 flex gap-1">
                        <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onRemove();
                            }}
                            className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center shadow hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
                            aria-label={`Remove ${tile.label}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();
                            onEdit();
                        }}
                        className="absolute top-2 left-2 bg-white text-gray-700 rounded-full w-7 h-7 flex items-center justify-center shadow hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
                        aria-label={`Edit ${tile.label}`}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L7.5 20.5 3 21l.5-4.5 13.232-13.232z" />
                        </svg>
                    </button>
                </div>
            ) : (
                <span className="text-sm text-gray-400">Drop icon here</span>
            )}
        </div>
    );
};

