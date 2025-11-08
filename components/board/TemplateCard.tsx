import React from 'react';
import { BoardTemplate } from '../../types';
import { Button } from '../common/Button';
import { getTileColorStyle } from '../../constants';

interface TemplateCardProps {
    template: BoardTemplate;
    onSelect: (template: BoardTemplate) => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full border hover:border-blue-500 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
            <div className="flex-grow">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{template.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-2">{template.description}</p>
                <div className="grid grid-cols-4 gap-1 h-20 bg-gray-100 p-2 rounded-lg">
                    {template.grid.flat().map((tile, index) => (
                        <div
                            key={index}
                            className={`rounded-sm ${getTileColorStyle(tile ?? {}).bg}`}
                        />
                    ))}
                </div>
            </div>
            <Button size="medium" className="mt-4" onClick={() => onSelect(template)}>Use this template</Button>
        </div>
    );
};