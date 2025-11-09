
import React, { useState, useEffect, useCallback } from 'react';
import { Board } from '../types';
import boardService, { PaginationInfo } from '../services/boardService';
import Spinner from '../components/common/Spinner';
import { PublicBoardCard } from '../components/board/PublicBoardCard';
import { TextInput } from '../components/common/TextInput';
import { Button } from '../components/common/Button';
import { SelectInput } from '../components/common/SelectInput';

const sortOptions = [
    { label: 'Recently updated', value: 'updatedAt|desc' },
    { label: 'Oldest first', value: 'updatedAt|asc' },
    { label: 'Name (A-Z)', value: 'name|asc' },
    { label: 'Name (Z-A)', value: 'name|desc' },
];

const pageSizeOptions = ['6', '12', '18'];

const CommunityPage: React.FC = () => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [submittedQuery, setSubmittedQuery] = useState('');
    const [sort, setSort] = useState('updatedAt|desc');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(12);

    const fetchBoards = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        const [orderBy, orderDirection] = sort.split('|') as ['createdAt' | 'updatedAt' | 'name', 'asc' | 'desc'];
        try {
            const result = await boardService.getPublicBoards({ search: submittedQuery, page, limit, orderBy, orderDirection });
            setBoards(result.items);
            setPagination(result.pagination);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch community boards.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [submittedQuery, page, limit, sort]);

    useEffect(() => {
        fetchBoards();
    }, [fetchBoards]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittedQuery(searchQuery);
        setPage(1);
    };

    const handleSortChange = (value: string) => {
        setSort(value);
        setPage(1);
    };

    const handleLimitChange = (value: string) => {
        setLimit(Number(value));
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

        if (boards.length === 0) {
            return <div className="text-center text-gray-500 mt-16">No public boards found. Be the first to share one!</div>;
        }

        return (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {boards.map(board => (
                    <li key={board.id}>
                        <PublicBoardCard board={board} />
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Community Boards</h1>
                <p className="text-gray-600 mt-1">Discover and copy boards created by other users.</p>
            </div>
            
            <form onSubmit={handleSearch} className="bg-white p-4 rounded-lg shadow-md mb-6 space-y-4 md:space-y-0 md:flex md:items-end md:gap-4">
                <TextInput
                    label="Search boards"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g., Daily Routine"
                    wrapperClassName="flex-grow"
                />
                {/* <SelectInput
                    label="Sort"
                    options={sortOptions}
                    value={sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    includePlaceholder={false}
                    className="md:w-48"
                />
                <SelectInput
                    label="Items per page"
                    options={pageSizeOptions}
                    value={limit.toString()}
                    onChange={(e) => handleLimitChange(e.target.value)}
                    includePlaceholder={false}
                    className="md:w-40"
                /> */}
                <Button type="submit" size="medium">Search</Button>
            </form>

            {renderContent()}

            <div className="flex flex-col md:flex-row md:items-center md:justify-between mt-6 gap-3">
                <span className="text-sm text-gray-500">
                    Page {pagination?.page ?? page} • Showing {boards.length} item{boards.length === 1 ? '' : 's'}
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

export default CommunityPage;