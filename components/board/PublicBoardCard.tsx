import React from 'react';
import { Link } from 'react-router-dom';
import { Board, Tile } from '../../types';
import { Button } from '../common/Button';
import { getTileColorStyle } from '../../constants';

interface PublicBoardCardProps {
    board: Board;
}

const MiniTile: React.FC<{ tile: Tile | null }> = ({ tile }) => {
    if (!tile) {
        return <div className="w-full h-full bg-gray-200 rounded-sm" />;
    }
    const categoryStyle = getTileColorStyle(tile);
    return <div className={`w-full h-full ${categoryStyle.bg} rounded-sm`} />;
}

export const PublicBoardCard: React.FC<PublicBoardCardProps> = ({ board }) => {
    const gridPreview = board.grid.slice(0, 2);

    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full border hover:border-blue-500 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
            <div className="flex-grow">
                <div className="grid grid-cols-6 gap-1 mb-4 h-24 bg-gray-100 p-2 rounded-lg">
                    {gridPreview.flat().map((tile, index) => (
                        <MiniTile key={index} tile={tile} />
                    ))}
                </div>
                <h3 className="text-xl font-bold text-gray-800">{board.title}</h3>
                <p className="text-sm text-gray-500 mb-2">by {board.authorName || 'Anonymous'}</p>
                <p className="text-gray-600 mt-1">{board.description}</p>
            </div>
            <Link to={`/public/board/${board.id}`} className="w-full">
                <Button size="medium" className="w-full mt-6">
                    View & Copy
                </Button>
            </Link>
        </div>
    );
};