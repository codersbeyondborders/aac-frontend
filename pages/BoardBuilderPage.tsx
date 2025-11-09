
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Board, Tile, BoardTemplate, UserProfile } from '../types';
import boardService from '../services/boardService';
import iconService from '../services/iconService';
import userProfileService from '../services/userProfileService';
import Spinner from '../components/common/Spinner';
import { TextInput } from '../components/common/TextInput';
import { Button } from '../components/common/Button';
import { BoardCanvas } from '../components/builder/BoardCanvas';
import { IconGenerator } from '../components/generation/IconGenerator';
import { DraggableIcon } from '../components/builder/DraggableIcon';
import { TileEditModal } from '../components/builder/TileEditModal';
import { DraggedTileItem } from '../components/builder/DroppableTile';

const GRID_ROWS = 4;
const GRID_COLS = 6;

const createEmptyGrid = (): (Tile | null)[][] => {
    return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
};

const generateTileInstanceId = (baseId: string) => {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return `${baseId}-${crypto.randomUUID()}`;
    }
    return `${baseId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const cloneTileForBoard = (tile: Tile): Tile => ({
    ...tile,
    id: generateTileInstanceId(tile.id || 'tile'),
});

const findFirstEmptyCell = (grid: (Tile | null)[][], skip: { row: number; col: number }[] = []) => {
    for (let row = 0; row < grid.length; row += 1) {
        for (let col = 0; col < grid[row].length; col += 1) {
            const isSkipped = skip.some(position => position.row === row && position.col === col);
            if (!isSkipped && !grid[row][col]) {
                return { row, col };
            }
        }
    }
    return null;
};

const BoardBuilderPage: React.FC = () => {
    const { boardId } = useParams<{ boardId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const [board, setBoard] = useState<Omit<Board, 'id'>>({
        title: '',
        description: '',
        grid: createEmptyGrid(),
        isPublic: true,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [availableIcons, setAvailableIcons] = useState<Tile[]>([]);
    const [iconLoading, setIconLoading] = useState(false);
    const [iconError, setIconError] = useState<string | null>(null);
    const [iconSearchQuery, setIconSearchQuery] = useState('');
    const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [editingPosition, setEditingPosition] = useState<{ row: number; col: number } | null>(null);

    useEffect(() => {
        const template = location.state?.template as BoardTemplate | undefined;

        if (boardId) {
            const fetchBoard = async () => {
                setIsLoading(true);
                try {
                    const existingBoard = await boardService.getBoard(boardId);
                    setBoard(existingBoard);
                } catch (err) {
                    setError('Failed to load board for editing.');
                    console.error(err);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchBoard();
        } else if (template) {
            setBoard({ ...template, isPublic: true });
            setIsLoading(false);
        } else {
            navigate('/boards/new', { replace: true });
        }
    }, [boardId, location.state, navigate]);

    useEffect(() => {
        let isSubscribed = true;
        const fetchIcons = async () => {
            setIconLoading(true);
            setIconError(null);
            try {
                const icons = await iconService.getUserIcons(1, 100);
                if (isSubscribed) {
                    setAvailableIcons(icons);
                }
            } catch (fetchError: any) {
                if (isSubscribed) {
                    setIconError(fetchError?.message || 'Failed to load your icons.');
                }
            } finally {
                if (isSubscribed) {
                    setIconLoading(false);
                }
            }
        };
        fetchIcons();
        return () => {
            isSubscribed = false;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;
        const loadProfile = async () => {
            try {
                const profile = await userProfileService.getUserProfile();
                if (isMounted) {
                    setUserProfile(profile);
                }
            } catch (profileError) {
                console.warn('Unable to load user profile for icon generation context', profileError);
            }
        };
        loadProfile();
        return () => {
            isMounted = false;
        };
    }, []);

    const filteredIcons = useMemo(() => {
        if (!iconSearchQuery.trim()) {
            return availableIcons;
        }
        const query = iconSearchQuery.trim().toLowerCase();
        return availableIcons.filter(icon =>
            icon.label.toLowerCase().includes(query) ||
            icon.category.toLowerCase().includes(query)
        );
    }, [availableIcons, iconSearchQuery]);

    const handleDrop = useCallback((row: number, col: number, item: DraggedTileItem) => {
        setBoard(prev => {
            const newGrid = prev.grid.map(r => [...r]);
            const origin = item.from;

            if (origin) {
                if (origin.row === row && origin.col === col) {
                    return prev;
                }

                const existingAtTarget = newGrid[row][col];
                newGrid[row][col] = item.icon;

                if (existingAtTarget) {
                    newGrid[origin.row][origin.col] = existingAtTarget;
                } else {
                    newGrid[origin.row][origin.col] = null;
                }
            } else {
                const tileInstance = cloneTileForBoard(item.icon);
                const existingAtTarget = newGrid[row][col];
                newGrid[row][col] = tileInstance;

                if (existingAtTarget) {
                    const emptyCell = findFirstEmptyCell(newGrid, [{ row, col }]);
                    if (emptyCell) {
                        newGrid[emptyCell.row][emptyCell.col] = existingAtTarget;
                    } else {
                        return prev;
                    }
                }
            }

            return { ...prev, grid: newGrid };
        });
    }, []);

    const handleRemoveTile = useCallback((row: number, col: number) => {
        setBoard(prev => {
            const newGrid = prev.grid.map(r => [...r]);
            newGrid[row][col] = null;
            return { ...prev, grid: newGrid };
        });
    }, []);

    const handleEditTile = useCallback((row: number, col: number) => {
        setEditingPosition({ row, col });
    }, []);

    const handleSaveEditedTile = useCallback((updatedTile: Tile) => {
        if (!editingPosition) {
            return;
        }
        setBoard(prev => {
            const newGrid = prev.grid.map(row => [...row]);
            newGrid[editingPosition.row][editingPosition.col] = updatedTile;
            return { ...prev, grid: newGrid };
        });
        setEditingPosition(null);
    }, [editingPosition]);

    const addTileToFirstAvailableSpot = useCallback((tile: Tile): boolean => {
        let placed = false;
        setBoard(prev => {
            const newGrid = prev.grid.map(row => [...row]);
            const emptyCell = findFirstEmptyCell(newGrid);
            if (!emptyCell) {
                return prev;
            }
            newGrid[emptyCell.row][emptyCell.col] = tile;
            placed = true;
            return { ...prev, grid: newGrid };
        });
        return placed;
    }, []);

    const handleAddTile = useCallback((icon: Tile) => {
        const tileInstance = cloneTileForBoard(icon);
        const placed = addTileToFirstAvailableSpot(tileInstance);
        if (!placed) {
            alert('Your board is full. Remove a tile before adding a new one.');
        }
    }, [addTileToFirstAvailableSpot]);

    const handleGeneratorTileCreate = useCallback((generatedTile: Tile) => {
        const tileInstance = cloneTileForBoard(generatedTile);
        const placed = addTileToFirstAvailableSpot(tileInstance);
        if (!placed) {
            alert('Your board is full. Remove a tile before adding a new one.');
        } else {
            setAvailableIcons(prev => [generatedTile, ...prev]);
        }
        setIsGeneratorOpen(false);
    }, [addTileToFirstAvailableSpot]);

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);
        try {
            if (boardId) {
                const updatedBoard = await boardService.updateBoard(boardId, board);
                navigate('/boards', {
                    state: {
                        updatedBoard: {
                            id: updatedBoard.id,
                            title: updatedBoard.title,
                            description: updatedBoard.description,
                            isPublic: updatedBoard.isPublic ?? false,
                            updatedAt: (updatedBoard as any).updatedAt ?? new Date().toISOString(),
                        },
                    },
                });
            } else {
                const createdBoard = await boardService.createBoard(board);
                navigate('/boards', {
                    state: {
                        newlyCreatedBoard: {
                            id: createdBoard.id,
                            title: createdBoard.title,
                            description: createdBoard.description,
                            isPublic: createdBoard.isPublic ?? false,
                            updatedAt: (createdBoard as any).updatedAt ?? new Date().toISOString(),
                        },
                    },
                });
            }
        } catch (err) {
            setError('Failed to save the board. Please try again.');
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="flex justify-center mt-16"><Spinner /></div>;
    }

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="flex flex-col h-full">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <h1 className="text-3xl font-bold text-gray-800">
                        {boardId ? 'Edit Board' : 'Create New Board'}
                    </h1>
                    <div className="flex items-center gap-3">
                        <Button variant="secondary" onClick={() => navigate(-1)} disabled={isSaving}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save and Close'}
                        </Button>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-lg shadow-md mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <TextInput
                            label="Board Title"
                            value={board.title}
                            onChange={e => setBoard(b => ({ ...b, title: e.target.value }))}
                            placeholder="e.g., Morning Routine"
                        />
                        <TextInput
                            label="Description"
                            value={board.description}
                            onChange={e => setBoard(b => ({ ...b, description: e.target.value }))}
                            placeholder="Add a helpful description"
                        />
                    </div>
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="isPublic"
                            checked={board.isPublic || false}
                            onChange={e => setBoard(b => ({ ...b, isPublic: e.target.checked }))}
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="isPublic" className="text-sm font-medium text-gray-700">
                            Make this board public
                        </label>
                    </div>
                </div>

                {error && <p className="text-red-500 text-center mb-4">{error}</p>}

                <div className="flex-grow grid grid-cols-1 xl:grid-cols-[2.2fr_1fr] gap-6 overflow-hidden">
                    <BoardCanvas
                        grid={board.grid}
                        onDrop={handleDrop}
                        onRemoveTile={handleRemoveTile}
                        onEditTile={handleEditTile}
                    />

                    <aside className="bg-white rounded-lg shadow-md p-4 flex flex-col min-h-[24rem]">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Icons</h2>
                                <p className="text-sm text-gray-500">Search your library or generate a new tile.</p>
                            </div>
                            <Button onClick={() => setIsGeneratorOpen(true)}>
                                Add Tile
                            </Button>
                        </div>

                        <div className="mb-4">
                            <TextInput
                                label="Search icons"
                                value={iconSearchQuery}
                                onChange={event => setIconSearchQuery(event.target.value)}
                                placeholder="e.g., Morning routine"
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {iconLoading ? (
                                <div className="flex justify-center py-10">
                                    <Spinner />
                                </div>
                            ) : iconError ? (
                                <p className="text-sm text-red-500">{iconError}</p>
                            ) : filteredIcons.length === 0 ? (
                                <p className="text-sm text-gray-500">No icons match your search yet. Try generating one.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    {filteredIcons.map(icon => (
                                        <DraggableIcon
                                            key={icon.id}
                                            icon={icon}
                                            onSelect={handleAddTile}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </div>

            {isGeneratorOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                        className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"
                        onClick={() => setIsGeneratorOpen(false)}
                    />
                    <div className="relative w-full max-w-4xl">
                        <IconGenerator
                            layout="embedded"
                            onTileCreate={handleGeneratorTileCreate}
                            userProfile={userProfile}
                        />
                        <button
                            type="button"
                            className="absolute -top-4 -right-4 bg-white rounded-full shadow-lg w-10 h-10 flex items-center justify-center text-gray-600 hover:text-gray-900"
                            onClick={() => setIsGeneratorOpen(false)}
                            aria-label="Close icon generator"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            {editingPosition && (
                <TileEditModal
                    tile={board.grid[editingPosition.row][editingPosition.col]}
                    isOpen={Boolean(editingPosition)}
                    onClose={() => setEditingPosition(null)}
                    onSave={handleSaveEditedTile}
                    availableCategories={[
                        ...new Set([
                            'People',
                            'Actions',
                            'Things',
                            'Food',
                            ...board.grid.flat().filter((tile): tile is Tile => Boolean(tile)).map(tile => tile.category),
                            ...availableIcons.map(icon => icon.category),
                        ]),
                    ]}
                    userProfile={userProfile}
                />
            )}
        </DndProvider>
    );
};

export default BoardBuilderPage;