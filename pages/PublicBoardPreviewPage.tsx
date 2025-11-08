import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Board as BoardType } from '../types';
import { Board } from '../components/board/Board';
import boardService from '../services/boardService';
import Spinner from '../components/common/Spinner';
import { Button } from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';

const PublicBoardPreviewPage: React.FC = () => {
    const { boardId } = useParams<{ boardId: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [board, setBoard] = useState<BoardType | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCopying, setIsCopying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!boardId) return;

        const fetchBoard = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const boardData = await boardService.getBoard(boardId);
                // Ensure we don't show non-public boards here
                if (!boardData.isPublic) {
                    setError('This board is not public.');
                } else {
                    setBoard(boardData);
                }
            } catch (err) {
                setError('Failed to load the communication board. Please try again.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBoard();
    }, [boardId]);
    
    const handleCopy = async () => {
        if (!user) {
            navigate('/auth');
            return;
        }
        if (!boardId) return;
        setIsCopying(true);
        try {
            await boardService.copyBoard(boardId);
            alert('Board copied successfully! You can now find it in "My Boards".');
            navigate('/boards');
        } catch (err) {
            setError('Failed to copy the board. Please try again.');
            console.error(err);
        } finally {
            setIsCopying(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-500 text-lg mb-4">{error}</p>
                    <Button onClick={() => navigate('/explore')}>Back to Explore</Button>
                </div>
            </div>
        );
    }
    
    if (!board) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 text-lg mb-4">Board not found.</p>
                    <Button onClick={() => navigate('/explore')}>Back to Explore</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate('/explore')}
                            className="text-2xl font-bold text-indigo-600 hover:text-indigo-700"
                        >
                            ← Back to Explore
                        </button>
                        <div className="flex gap-3">
                            {user ? (
                                <Button 
                                    variant="secondary" 
                                    size="medium"
                                    onClick={() => navigate('/boards')}
                                >
                                    My Boards
                                </Button>
                            ) : (
                                <>
                                    <Button 
                                        variant="secondary" 
                                        size="medium"
                                        onClick={() => navigate('/auth')}
                                    >
                                        Sign In
                                    </Button>
                                    <Button 
                                        variant="primary" 
                                        size="medium"
                                        onClick={() => navigate('/auth')}
                                    >
                                        Get Started
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">
                            {board.title}
                        </h1>
                        <p className="text-gray-600">
                            by {board.authorName || 'Anonymous'}
                        </p>
                        {board.description && (
                            <p className="text-gray-600 mt-2">{board.description}</p>
                        )}
                    </div>
                    {user && (
                        <Button 
                            onClick={handleCopy} 
                            disabled={isCopying}
                            variant="primary"
                            size="large"
                        >
                            {isCopying ? 'Copying...' : 'Copy to My Boards'}
                        </Button>
                    )}
                    {!user && (
                        <div className="text-center">
                            <p className="text-sm text-gray-600 mb-2">
                                Sign in to copy this board
                            </p>
                            <Button 
                                onClick={() => navigate('/auth')}
                                variant="primary"
                                size="medium"
                            >
                                Sign In to Copy
                            </Button>
                        </div>
                    )}
                </div>
                
                <div className="bg-white rounded-lg shadow-md p-6">
                    <Board grid={board.grid} />
                </div>
            </main>
        </div>
    );
};

export default PublicBoardPreviewPage;