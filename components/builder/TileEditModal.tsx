import React, { useEffect, useState } from 'react';
import { Tile } from '../../types';
import { TILE_COLOR_OPTIONS } from '../../constants';
import { TextInput } from '../common/TextInput';
import { SelectInput } from '../common/SelectInput';
import { Button } from '../common/Button';

interface TileEditModalProps {
    tile: Tile | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (tile: Tile) => void;
    availableCategories: string[];
}

export const TileEditModal: React.FC<TileEditModalProps> = ({
    tile,
    isOpen,
    onClose,
    onSave,
    availableCategories,
}) => {
    const [label, setLabel] = useState('');
    const [category, setCategory] = useState<string>(availableCategories[0] ?? '');
    const [image, setImage] = useState('');
    const [audio, setAudio] = useState('');
    const [color, setColor] = useState<string>(TILE_COLOR_OPTIONS[0]?.value ?? 'default');

    useEffect(() => {
        if (tile) {
            setLabel(tile.label);
            setCategory(tile.category);
            setImage(tile.image);
            setAudio(tile.audio);
            setColor(tile.color ?? TILE_COLOR_OPTIONS[0]?.value ?? 'default');
        }
    }, [tile]);

    if (!isOpen || !tile) {
        return null;
    }

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!label.trim()) {
            return;
        }
        onSave({
            ...tile,
            label: label.trim(),
            category: category || tile.category,
            image: image.trim(),
            audio: audio.trim(),
            color,
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 md:p-8 z-10">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Edit tile</h2>
                        <p className="text-sm text-gray-500">
                            Update the label, category, colors, or media associated with this tile.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="text-gray-400 hover:text-gray-600"
                        onClick={onClose}
                        aria-label="Close edit tile modal"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <TextInput
                        label="Tile label"
                        value={label}
                        onChange={(event) => setLabel(event.target.value)}
                        required
                    />

                    <SelectInput
                        label="Category"
                        options={availableCategories}
                        value={category}
                        onChange={(event) => setCategory(event.target.value)}
                        includePlaceholder={false}
                    />

                    <SelectInput
                        label="Tile color"
                        options={TILE_COLOR_OPTIONS.map(option => ({ label: option.label, value: option.value }))}
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                        includePlaceholder={false}
                    />

                    <TextInput
                        label="Image URL"
                        value={image}
                        onChange={(event) => setImage(event.target.value)}
                        placeholder="https://..."
                    />

                    <TextInput
                        label="Audio URL or data URI"
                        value={audio}
                        onChange={(event) => setAudio(event.target.value)}
                        placeholder="https://... or data:audio/..."
                    />

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            Save changes
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

