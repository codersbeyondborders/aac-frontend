import React from 'react';
import { Tile } from '../../types';
import { Button } from '../common/Button';
import { getTileColorStyle } from '../../constants';

interface IconCardProps {
  icon: Tile;
  onDelete: (iconId: string) => void;
}

export const IconCard: React.FC<IconCardProps> = ({ icon, onDelete }) => {
    const categoryStyle = getTileColorStyle(icon);

    return (
        <div className={`relative w-full h-32 rounded-2xl flex flex-col items-center justify-center p-2 text-center shadow-md ${categoryStyle.bg} border-2 ${categoryStyle.border}`}>
            {icon.image ? (
                <img src={icon.image.startsWith('data:image') ? icon.image : icon.image} alt={icon.label} className="w-14 h-14 mb-2 object-contain" />
            ) : (
                <div className="w-14 h-14 mb-2"></div>
            )}
            <span className="font-semibold text-gray-800 text-sm">{icon.label}</span>
            <Button
                variant="danger"
                size="small"
                className="absolute top-2 right-2"
                onClick={() => onDelete(icon.id)}
            >
                Delete
            </Button>
        </div>
    );
};