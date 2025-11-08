
import React, { useState, useEffect } from 'react';
import { Tile } from '../../types';
import iconService from '../../services/iconService';
import Spinner from '../common/Spinner';
import { DraggableIcon } from './DraggableIcon';

export const IconLibrarySidebar: React.FC = () => {
    const [icons, setIcons] = useState<Tile[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchIcons = async () => {
            setIsLoading(true);
            try {
                // Fetch all icons, assuming the API can handle a larger limit for the builder
                const userIcons = await iconService.getUserIcons(1, 100); 
                setIcons(userIcons);
            } catch (err) {
                setError("Failed to load icon library.");
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchIcons();
    }, []);

    const renderContent = () => {
        if (isLoading) return <div className="flex justify-center items-center h-full"><Spinner /></div>;
        if (error) return <p className="text-red-500 p-4">{error}</p>;
        if (icons.length === 0) return <p className="text-gray-500 p-4">Your icon library is empty.</p>;

        return (
            <div className="grid grid-cols-2 gap-3 p-2">
                {icons.map(icon => <DraggableIcon key={icon.id} icon={icon} />)}
            </div>
        );
    };

    return (
        <aside className="w-72 bg-white rounded-lg shadow-md flex flex-col flex-shrink-0">
            <h2 className="text-xl font-semibold text-gray-800 p-4 border-b">Icon Library</h2>
            <div className="flex-grow overflow-y-auto">
                {renderContent()}
            </div>
        </aside>
    );
};
