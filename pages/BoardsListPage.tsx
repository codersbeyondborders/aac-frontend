
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import boardService, { BoardSummary, PaginationInfo } from '../services/boardService';
import Spinner from '../components/common/Spinner';
import { Button } from '../components/common/Button';
import { TextInput } from '../components/common/TextInput';
import { SelectInput } from '../components/common/SelectInput';

const visibilityOptions = [
    { label: 'All visibility', value: 'all' },
    { label: 'Public only', value: 'public' },
    { label: 'Private only', value: 'private' },
];

const sortOptions = [
    { label: 'Updated (Newest)', value: 'updatedAt|desc' },
    { label: 'Updated (Oldest)', value: 'updatedAt|asc' },
    { label: 'Name (A-Z)', value: 'name|asc' },
    { label: 'Name (Z-A)', value: 'name|desc' },
];

const pageSizeOptions = ['5', '10', '20'];

const BoardsListPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [boards, setBoards] = useState<BoardSummary[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [sort, setSort] = useState('updatedAt|desc');
    const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const toastRef = useRef<NodeJS.Timeout | null>(null);
    const pendingBoardRef = useRef<{ board: BoardSummary; type: 'created' | 'updated' } | null>(null);

    const showTransientToast = useCallback((message: string) => {
        if (toastRef.current) {
            window.clearTimeout(toastRef.current);
        }
        const toast = document.createElement('div');
        toast.textContent = message;
        toast.className = 'fixed bottom-6 right-6 z-[1000] bg-indigo-600 text-white px-4 py-2 rounded-full shadow-lg animate-fade-in-up text-sm';
        document.body.appendChild(toast);
        toastRef.current = setTimeout(() => {
            document.body.contains(toast) && document.body.removeChild(toast);
            toastRef.current = null;
        }, 2200);
    }, []);

    useEffect(() => () => {
        if (toastRef.current) {
            window.clearTimeout(toastRef.current);
        }
    }, []);

    const buildBoardUrl = useCallback((board: BoardSummary) => {
        const base = window.location.origin;
        return board.isPublic ? `${base}/public/board/${board.id}` : `${base}/board/${board.id}`;
    }, []);

    const handleCopyLink = useCallback((board: BoardSummary) => {
        const url = buildBoardUrl(board);
        navigator.clipboard.writeText(url)
            .then(() => showTransientToast('Board link copied to clipboard'))
            .catch((error) => {
                console.error('Failed to copy board link:', error);
                showTransientToast('Unable to copy link');
            });
    }, [buildBoardUrl, showTransientToast]);

    const handleShareBoard = useCallback(async (board: BoardSummary) => {
        const url = buildBoardUrl(board);
        const shareData = {
            title: board.title,
            text: board.description ?? 'Check out this communication board.',
            url,
        };
        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (error: any) {
                if (error.name !== 'AbortError') {
                    console.error('Failed to share board:', error);
                    showTransientToast('Sharing failed. Link copied instead.');
                    navigator.clipboard.writeText(url);
                }
            }
        } else {
            navigator.clipboard.writeText(url)
                .then(() => showTransientToast('Share not supported. Link copied!'))
                .catch((error) => {
                    console.error('Failed to copy board link:', error);
                    showTransientToast('Unable to share board');
                });
        }
    }, [buildBoardUrl, showTransientToast]);

    const fetchBoards = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        const [orderBy, orderDirection] = sort.split('|') as ['createdAt' | 'updatedAt' | 'name', 'asc' | 'desc'];
        try {
            const result = await boardService.getBoards({ page, limit, orderBy, orderDirection });
            let items = result.items;
            const pending = pendingBoardRef.current;
            if (pending) {
                const existsIndex = items.findIndex(board => board.id === pending.board.id);
                if (existsIndex === -1) {
                    const matchesFilters = (() => {
                        const query = searchTerm.trim().toLowerCase();
                        const matchesSearch = !query
                            || pending.board.title.toLowerCase().includes(query)
                            || (pending.board.description ?? '').toLowerCase().includes(query);
                        const matchesVisibility =
                            visibilityFilter === 'all'
                            || (visibilityFilter === 'public' && pending.board.isPublic)
                            || (visibilityFilter === 'private' && !pending.board.isPublic);
                        return matchesSearch && matchesVisibility;
                    })();
                    if (matchesFilters) {
                        items = [pending.board, ...items];
                    }
                } else {
                    items = items.map(board =>
                        board.id === pending.board.id ? { ...board, ...pending.board } : board
                    );
                    pendingBoardRef.current = null;
                }
            }
            setBoards(items);
            setPagination(result.pagination);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch boards.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [page, limit, sort]);

    useEffect(() => {
        fetchBoards();
    }, [fetchBoards]);

    useEffect(() => {
        const state = location.state as { newlyCreatedBoard?: BoardSummary; updatedBoard?: BoardSummary } | null;
        if (!state) return;

        const normalizeBoard = (board: BoardSummary) => ({
            ...board,
            updatedAt: board.updatedAt ?? new Date().toISOString(),
        });

        if (state.newlyCreatedBoard) {
            const board = normalizeBoard(state.newlyCreatedBoard);
            pendingBoardRef.current = { board, type: 'created' };
            setBoards(prev => {
                if (prev.some(existing => existing.id === board.id)) {
                    return prev;
                }
                const query = searchTerm.trim().toLowerCase();
                const matchesSearch = !query ||
                    board.title.toLowerCase().includes(query) ||
                    (board.description ?? '').toLowerCase().includes(query);
                const matchesVisibility =
                    visibilityFilter === 'all' ||
                    (visibilityFilter === 'public' && board.isPublic) ||
                    (visibilityFilter === 'private' && !board.isPublic);
                if (!matchesSearch || !matchesVisibility) {
                    return prev;
                }
                return [board, ...prev];
            });
            setPage(1);
        }

        if (state.updatedBoard) {
            const board = normalizeBoard(state.updatedBoard);
            pendingBoardRef.current = { board, type: 'updated' };
            setBoards(prev => {
                const exists = prev.some(existing => existing.id === board.id);
                if (!exists) {
                    return [board, ...prev];
                }
                return prev.map(existing => existing.id === board.id ? { ...existing, ...board } : existing);
            });
        }

        navigate(location.pathname, { replace: true, state: null });
        fetchBoards();
    }, [location, navigate, fetchBoards, searchTerm, visibilityFilter]);

    const handleDelete = async (boardId: string) => {
        if (!window.confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
            return;
        }
        try {
            await boardService.deleteBoard(boardId);
            await fetchBoards();
        } catch (err: any) {
            setError(err.message || 'Failed to delete board.');
            console.error(err);
        }
    };

    const filteredBoards = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();
        return boards.filter(board => {
            const matchesSearch = !query || board.title.toLowerCase().includes(query) || (board.description ?? '').toLowerCase().includes(query);
            const matchesVisibility =
                visibilityFilter === 'all' ||
                (visibilityFilter === 'public' && board.isPublic) ||
                (visibilityFilter === 'private' && !board.isPublic);
            return matchesSearch && matchesVisibility;
        });
    }, [boards, searchTerm, visibilityFilter]);

    const handleLimitChange = (value: string) => {
        setLimit(Number(value));
        setPage(1);
    };

    const handleSortChange = (value: string) => {
        setSort(value);
        setPage(1);
    };

    const handleVisibilityChange = (value: string) => {
        setVisibilityFilter(value as 'all' | 'public' | 'private');
        setPage(1);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setPage(1);
    };

    const disablePrev = page === 1 || isLoading;
    const disableNext = isLoading || !pagination?.hasMore;

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center mt-16"><Spinner /></div>;
        }

        if (error) {
            return <div className="text-center text-red-500 mt-16">{error}</div>;
        }

        if (filteredBoards.length === 0) {
            return (
                <div className="text-center text-gray-500 mt-16">
                    {boards.length === 0
                        ? "You don't have any boards yet. Create one to get started!"
                        : 'No boards match your search or filter.'}
                </div>
            );
        }

        return (
            <ul className="space-y-4">
                {filteredBoards.map(board => (
                    <li
                        key={board.id}
                        className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4 transition-all duration-200 transform hover:-translate-y-1 hover:shadow-lg"
                    >
                        <div className="flex-1 min-w-0">
                            <h2 className="text-xl font-semibold text-gray-800 truncate">{board.title}</h2>
                            <p className="text-gray-600 line-clamp-2">{board.description}</p>
                            <p className="text-xs text-gray-400 mt-2">
                                {board.isPublic ? 'Public board' : 'Private board'}
                                {board.updatedAt ? ` • Updated ${new Date(board.updatedAt).toLocaleString()}` : ''}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Link to={`/board/${board.id}`}>
                                <Button size="medium" variant="secondary">View</Button>
                            </Link>
                            <Link to={`/boards/${board.id}/edit`}>
                                <Button size="medium">Edit</Button>
                            </Link>
                            <Button size="medium" variant="danger" onClick={() => handleDelete(board.id)}>Delete</Button>
                            <Button
                                size="medium"
                                variant="secondary"
                                onClick={() => handleCopyLink(board)}
                            >
                                Copy Link
                            </Button>
                            <Button
                                size="medium"
                                onClick={() => handleShareBoard(board)}
                            >
                                Share
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">
                    My Boards
                </h1>
                <Link to="/boards/new">
                    <Button>Create New Board</Button>
                </Link>
            </div>

            <div className="bg-white p-4 md:p-6 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <TextInput
                        label="Search"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        placeholder="e.g., Morning Routine"
                        wrapperClassName="w-full"
                    />
                    <SelectInput
                        label="Visibility"
                        options={visibilityOptions}
                        value={visibilityFilter}
                        onChange={(e) => handleVisibilityChange(e.target.value)}
                        includePlaceholder={false}
                    />
                    {/* <SelectInput
                        label="Sort By"
                        options={sortOptions}
                        value={sort}
                        onChange={(e) => handleSortChange(e.target.value)}
                        includePlaceholder={false}
                    />
                    <SelectInput
                        label="Items per page"
                        options={pageSizeOptions}
                        value={limit.toString()}
                        onChange={(e) => handleLimitChange(e.target.value)}
                        includePlaceholder={false}
                    /> */}
                </div>
            </div>

            {renderContent()}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-6 gap-3">
                <span className="text-sm text-gray-500">
                    Page {pagination?.page ?? page} • Showing {filteredBoards.length} item{filteredBoards.length === 1 ? '' : 's'}
                </span>
                <div className="flex items-center space-x-2">
                    <Button variant="secondary" size="medium" onClick={() => setPage(prev => Math.max(1, prev - 1))} disabled={disablePrev}>
                        Previous
                    </Button>
                    <Button size="medium" onClick={() => setPage(prev => prev + 1)} disabled={disableNext}>
                        Next
                    </Button>
                </div>
            </div>
        </>
    );
};

export default BoardsListPage;