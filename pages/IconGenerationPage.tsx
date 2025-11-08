import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tile, UserProfile } from '../types';
import { IconGenerator, PreviewGeneratedTile } from '../components/generation/IconGenerator';
import userProfileService from '../services/userProfileService';
import Spinner from '../components/common/Spinner';

interface IconGenerationPageProps {
    onTileAdded: (newTile: Tile) => void;
}

enum CreateScreen {
    Create,
    Preview
}

const IconGenerationPage: React.FC<IconGenerationPageProps> = ({ onTileAdded }) => {
    const [screen, setScreen] = useState<CreateScreen>(CreateScreen.Create);
    const [newlyCreatedTile, setNewlyCreatedTile] = useState<Tile | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const profile = await userProfileService.getUserProfile();
                setUserProfile(profile);
            } catch (error) {
                console.error("Failed to fetch user profile:", error);
                // The generator can still work without showing the context.
            } finally {
                setIsLoadingProfile(false);
            }
        };
        fetchProfile();
    }, []);

    const handleTileCreate = (newTile: Tile) => {
        setNewlyCreatedTile(newTile);
        setScreen(CreateScreen.Preview);
    };

    const addTileToBoard = () => {
        if (newlyCreatedTile) {
            onTileAdded(newlyCreatedTile);
            navigate('/board');
        }
    };
    
    if (isLoadingProfile) {
        return <div className="flex flex-col flex-grow items-center justify-center"><Spinner /></div>;
    }

    return (
        <div className="flex flex-col flex-grow items-center justify-center">
            {screen === CreateScreen.Create ? (
                <IconGenerator onTileCreate={handleTileCreate} userProfile={userProfile} />
            ) : newlyCreatedTile ? (
                <PreviewGeneratedTile tile={newlyCreatedTile} onAdd={addTileToBoard} onEdit={() => setScreen(CreateScreen.Create)} />
            ) : null}
        </div>
    );
};

export default IconGenerationPage;