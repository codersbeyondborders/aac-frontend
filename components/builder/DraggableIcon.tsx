
import React from 'react';
import { useDrag } from 'react-dnd';
import { Tile } from '../../types';
import { getTileColorStyle } from '../../constants';

interface DraggableIconProps {
    icon: Tile;
    onSelect?: (icon: Tile) => void;
}

export const DraggableIcon: React.FC<DraggableIconProps> = ({ icon, onSelect }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
        type: 'TILE',
        item: { icon },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }), [icon]);

    const categoryStyle = getTileColorStyle(icon);

    return (
        <div
            ref={drag}
            role="button"
            tabIndex={0}
            onClick={() => onSelect?.(icon)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect?.(icon);
                }
            }}
            className={`cursor-pointer w-full h-28 rounded-2xl flex flex-col items-center justify-center p-3 text-center shadow-md transition-transform duration-150 hover:-translate-y-0.5 ${categoryStyle.bg} border-2 ${categoryStyle.border} ${isDragging ? 'opacity-50' : 'opacity-100'}`}
        >
            {icon.image ? (
                <img src={icon.image} alt={icon.label} className="w-14 h-14 mb-2 object-contain" />
            ) : (
                <div className="w-14 h-14 mb-2" />
            )}
            <span className="font-semibold text-gray-800 text-sm leading-snug">{icon.label}</span>
        </div>
    );
};
