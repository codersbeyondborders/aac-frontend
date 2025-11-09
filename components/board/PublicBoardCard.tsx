import React, { useCallback } from 'react';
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
};

export const PublicBoardCard: React.FC<PublicBoardCardProps> = ({ board }) => {
    const gridPreview = board.grid.slice(0, 2);

    const buildPublicUrl = useCallback(() => {
        const base = window.location.origin;
        return `${base}/public/board/${board.id}`;
    }, [board.id]);

    const copyLink = useCallback(() => {
        navigator.clipboard.writeText(buildPublicUrl()).catch((error) => {
            console.error('Failed to copy link:', error);
        });
    }, [buildPublicUrl]);

    const shareLink = useCallback(async () => {
        const url = buildPublicUrl();
        const shareData = {
            title: board.title,
            text: board.description ?? 'Explore this communication board on Smart AAC.',
            url,
        };
        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error: any) {
                if (error.name !== 'AbortError') {
                    console.error('Failed to share board:', error);
                    navigator.clipboard.writeText(url);
                }
            }
        } else {
            navigator.clipboard.writeText(url).catch((error) => {
                console.error('Failed to copy link:', error);
            });
        }
    }, [board.title, board.description, buildPublicUrl]);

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
                <p className="text-gray-600 mt-1 line-clamp-3">{board.description}</p>
            </div>
            <div className="mt-6 flex flex-col gap-2">
                <Link to={`/public/board/${board.id}`} className="w-full">
                    <Button size="medium" className="w-full">
                        View Board
                    </Button>
                </Link>
                <div className="flex gap-2">
                    <Button size="medium" variant="secondary" className="flex-1" onClick={copyLink}>
                        Copy Public Link
                    </Button>
                    <Button size="medium" className="flex-1" onClick={shareLink}>
                        Share
                    </Button>
                </div>
            </div>
        </div>
    );
};
