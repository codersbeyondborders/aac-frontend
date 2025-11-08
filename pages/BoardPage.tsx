
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Board as BoardType } from '../types';
import { Board } from '../components/board/Board';
import boardService from '../services/boardService';
import Spinner from '../components/common/Spinner';
import { Button } from '../components/common/Button';
import authService from '../services/authService';

const BoardPage: React.FC = () => {
    const { boardId } = useParams<{ boardId: string }>();
    const navigate = useNavigate();
    const [board, setBoard] = useState<BoardType | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        if (!boardId) return;

        const fetchBoard = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const boardData = await boardService.getBoard(boardId);
                setBoard(boardData);
            } catch (err) {
                setError('Failed to load the communication board. Please try again.');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBoard();
    }, [boardId]);

    const handleExit = async () => {
        setIsExiting(true);
        try {
            await authService.signOut();
        } catch (signOutError) {
            console.warn('Exit requested but sign-out failed:', signOutError);
        } finally {
            navigate('/');
        }
    };

    if (isLoading) {
        return <div className="flex justify-center mt-16"><Spinner /></div>;
    }

    if (error) {
        return <div className="text-center text-red-500 mt-16">{error}</div>;
    }
    
    if (!board) {
        return <div className="text-center text-gray-500 mt-16">Board not found.</div>;
    }

    return (
        <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-sky-100 to-emerald-100 py-8 px-4">
            <div className="max-w-6xl mx-auto space-y-6">
                <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <p className="uppercase text-sm font-semibold tracking-[0.35em] text-indigo-500">
                            Smart AAC Play
                        </p>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
                            {board.title}
                        </h1>
                        {board.description && (
                            <p className="text-gray-600 mt-2 max-w-3xl">
                                {board.description}
                            </p>
                        )}
                    </div>
                    <Button
                        variant="secondary"
                        size="medium"
                        onClick={handleExit}
                        disabled={isExiting}
                        className="self-start md:self-auto"
                    >
                        {isExiting ? 'Leaving...' : 'Exit'}
                    </Button>
                </header>

                <section className="bg-white/70 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white/60 p-4 sm:p-6 md:p-10">
                    <Board grid={board.grid} />
                </section>
            </div>
        </main>
    );
};

export default BoardPage;
