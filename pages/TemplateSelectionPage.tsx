
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BoardTemplate } from '../types';
import { DEFAULT_TEMPLATES, BLANK_TEMPLATE } from '../templates';
import { TemplateCard } from '../components/board/TemplateCard';

const TemplateSelectionPage: React.FC = () => {
    const navigate = useNavigate();

    const handleSelectTemplate = (template: BoardTemplate) => {
        navigate('/boards/build', { state: { template } });
    };

    return (
        <>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Create a New Board</h1>
            <p className="text-gray-600 mb-8">Start with a template or a blank canvas to build your own.</p>

            <div className="mb-12">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Start From Scratch</h2>
                <ul className="max-w-sm">
                    <li>
                        <TemplateCard template={BLANK_TEMPLATE} onSelect={handleSelectTemplate} isBlank={true} />
                    </li>
                </ul>
            </div>

            <div>
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Or Use a Template</h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {DEFAULT_TEMPLATES.map((template, index) => (
                        <li key={index}>
                            <TemplateCard template={template} onSelect={handleSelectTemplate} />
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
};

export default TemplateSelectionPage;