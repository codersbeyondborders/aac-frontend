import React from 'react';
import { BoardTemplate } from '../../types';
import { Button } from '../common/Button';
import { getTileColorStyle } from '../../constants';

interface TemplateCardProps {
    template: BoardTemplate;
    onSelect: (template: BoardTemplate) => void;
    isBlank?: boolean;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect, isBlank = false }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col h-full border hover:border-blue-500 hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1">
            <div className="flex-grow flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                    <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                        {template.icon && !isBlank ? (
                            <img
                                src={template.icon}
                                alt={`${template.title} template icon`}
                                className="w-10 h-10 object-contain"
                                loading="lazy"
                            />
                        ) : (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                                className="w-8 h-8 text-slate-400"
                            >
                                <path
                                    fill="currentColor"
                                    d="M12 5a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H6a1 1 0 1 1 0-2h5V6a1 1 0 0 1 1-1Z"
                                />
                            </svg>
                        )}
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-xl font-bold text-gray-800 mb-1 truncate">{template.title}</h3>
                        <p className="text-gray-600 line-clamp-3 text-sm">{template.description}</p>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-1 h-20 bg-gray-100 p-2 rounded-lg mt-auto">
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