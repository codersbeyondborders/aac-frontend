
import React, { useState, useEffect, useCallback } from 'react';
import { Tile } from '../types';
import iconService from '../services/iconService';
import { IconCard } from '../components/icons/IconCard';
import Spinner from '../components/common/Spinner';

const IconLibraryPage: React.FC = () => {
    const [icons, setIcons] = useState<Tile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchIcons = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const userIcons = await iconService.getUserIcons();
            setIcons(userIcons);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch icons.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchIcons();
    }, [fetchIcons]);

    const handleDelete = async (iconId: string) => {
        if (!window.confirm('Are you sure you want to delete this icon?')) {
            return;
        }
        try {
            await iconService.deleteIcon(iconId);
            setIcons(prevIcons => prevIcons.filter(icon => icon.id !== iconId));
        } catch (err: any) {
            setError(err.message || 'Failed to delete icon.');
            console.error(err);
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return <div className="flex justify-center mt-16"><Spinner /></div>;
        }

        if (error) {
            return <div className="text-center text-red-500 mt-16">{error}</div>;
        }

        if (icons.length === 0) {
            return <div className="text-center text-gray-500 mt-16">Your icon library is empty. Go to 'Generate Icon' to create one!</div>;
        }

        return (
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {icons.map(icon => (
                    <li key={icon.id}>
                        <IconCard icon={icon} onDelete={handleDelete} />
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">
                My Icon Library
            </h1>
            {renderContent()}
        </>
    );
};

export default IconLibraryPage;