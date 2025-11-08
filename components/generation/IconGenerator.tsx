import React, { useState, useRef } from 'react';
import { Tile, TileCategory, UserProfile } from '../../types';
import { CATEGORIES, ACCENTS, TILE_COLOR_OPTIONS, getTileColorStyle } from '../../constants';
import iconService from '../../services/iconService';
import { Button } from '../common/Button';
import { SelectInput } from '../common/SelectInput';
import { TextInput } from '../common/TextInput';
import { playAudioSource } from '../../utils/audio';

interface IconGeneratorProps {
  onTileCreate: (newTile: Tile) => void;
  userProfile: UserProfile | null;
  layout?: 'standalone' | 'embedded';
}

type IconSource = 'ai' | 'upload';
type VocalizationSource = 'ai' | 'record';

enum CreateScreen {
  Create,
  Preview,
}

const MAX_ICON_SIZE_BYTES = 50 * 1024; // 50 KB
const extractBase64Payload = (img: string) => {
  if (!img) return '';
  const parts = img.split(',');
  return parts.length > 1 ? parts[1] : img;
};

const estimateBase64Size = (base64: string) => {
  if (!base64) return 0;
  const padding = (base64.match(/=+$/) || [''])[0].length;
  return (base64.length * 0.75) - padding;
};

export const IconGenerator: React.FC<IconGeneratorProps> = ({ onTileCreate, userProfile, layout = 'standalone' }) => {
  const isStandalone = layout === 'standalone';
  const [categories, setCategories] = useState<string[]>(CATEGORIES);
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<TileCategory>(CATEGORIES[0]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [iconSource, setIconSource] = useState<IconSource>('ai');
  const [vocalizationSource, setVocalizationSource] = useState<VocalizationSource>('ai');
  const [description, setDescription] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [color, setColor] = useState<string>(TILE_COLOR_OPTIONS[0].value);
  const [isGenerating, setIsGenerating] = useState(false);
  const [screen, setScreen] = useState<CreateScreen>(CreateScreen.Create);
  const [newlyCreatedTile, setNewlyCreatedTile] = useState<Tile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const containerClassName = isStandalone
    ? 'w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4'
    : 'w-full h-full flex items-center justify-center py-4';

  const panelClassName = isStandalone
    ? 'bg-white w-full max-w-4xl min-h-[70vh] p-6 md:p-10 rounded-2xl shadow-xl flex flex-col'
    : 'bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 rounded-2xl shadow-2xl flex flex-col';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > MAX_ICON_SIZE_BYTES) {
              setErrorMessage('Please choose an image smaller than 50KB.');
              return;
          }
          setErrorMessage(null);
          setUploadedFile(file);
          const reader = new FileReader();
          reader.onloadend = () => {
              setUploadedImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleAddCategory = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (!categories.includes(name)) {
      setCategories(prev => [...prev, name]);
    }
    setCategory(name);
    setNewCategoryName('');
  };

  const resetFormAfterUse = () => {
    setLabel('');
    setDescription('');
    setUploadedFile(null);
    setUploadedImage(null);
    setIsGenerating(false);
    setNewlyCreatedTile(null);
    setErrorMessage(null);
    setScreen(CreateScreen.Create);
  };

  const handleSubmit = async () => {
    if (iconSource === 'upload' && uploadedFile && uploadedFile.size > MAX_ICON_SIZE_BYTES) {
      setErrorMessage('Please choose an image smaller than 50KB.');
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    try {
        let generatedTile: Tile;

        if (iconSource === 'ai') {
            generatedTile = await iconService.createIconFromText({
                label,
                description,
                category,
                accent,
                userProfile,
                color,
            });
        } else {
            if (!uploadedFile) throw new Error('No image file selected');
            generatedTile = await iconService.createIconFromImage({
                label,
                category,
                accent,
                image: uploadedFile,
                userProfile,
                color,
            });
        }

        const tileWithMeta: Tile = {
            ...generatedTile,
            category,
            color,
        };

        if (tileWithMeta.image.startsWith('data:image')) {
            const payload = extractBase64Payload(tileWithMeta.image);
            const imageBytes = estimateBase64Size(payload);
            if (imageBytes > MAX_ICON_SIZE_BYTES) {
                setErrorMessage('The generated icon is larger than 50KB. Please try generating again with a simpler description.');
                setIsGenerating(false);
                return;
            }
        }

        setNewlyCreatedTile(tileWithMeta);
        setScreen(CreateScreen.Preview);
    } catch(error: any) {
        console.error('Failed to generate tile:', error);
        setErrorMessage(error?.message || 'There was an error generating the tile. Please try again.');
    } finally {
        setIsGenerating(false);
    }
  };

  const handleUseTile = () => {
    if (!newlyCreatedTile) return;
    onTileCreate(newlyCreatedTile);
    resetFormAfterUse();
  };

  const handleGenerateAnother = () => {
    setScreen(CreateScreen.Create);
  };

  const isFormValid = Boolean(
    label &&
    category &&
    ((iconSource === 'ai' && description.trim()) || (iconSource === 'upload' && uploadedFile))
  );

  return (
    <div className={containerClassName}>
      {screen === CreateScreen.Create ? (
        <div className={panelClassName}>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Generate a new icon</h2>
            {userProfile && (
                 <p className="text-sm text-gray-500 mb-6">
                    <span role="img" aria-label="info">ℹ️</span> We will personalize this icon using your profile (Country: {userProfile.country || 'N/A'}, Primary language: {userProfile.primaryLanguage || 'N/A'}).
                </p>
            )}
            {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 mb-4">
                    {errorMessage}
                </div>
            )}
            <div className="space-y-6 flex-grow overflow-y-auto pr-1">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <TextInput label="Icon label" value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g., Breakfast" />
                    <div className="space-y-3">
                        <SelectInput
                            label="Icon category"
                            options={categories}
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            includePlaceholder={false}
                        />
                        <div className="flex gap-2">
                            <TextInput
                                label="Add new category"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="e.g., Morning Routine"
                                wrapperClassName="flex-grow"
                            />
                            <Button type="button" variant="secondary" size="medium" onClick={handleAddCategory} disabled={!newCategoryName.trim()}>
                                Add
                            </Button>
                        </div>
                    </div>
                </div>
                <SelectInput
                    label="Tile color"
                    options={TILE_COLOR_OPTIONS.map(option => ({ label: option.label, value: option.value }))}
                    value={color}
                    onChange={e => setColor(e.target.value)}
                    includePlaceholder={false}
                />
                <div className="flex flex-wrap gap-2">
                    {TILE_COLOR_OPTIONS.map(option => (
                        <button
                            type="button"
                            key={option.value}
                            onClick={() => setColor(option.value)}
                            className={`w-10 h-10 rounded-full border-2 ${option.bg} ${option.border} ${color === option.value ? 'ring-2 ring-indigo-500' : ''}`}
                            aria-label={`Select ${option.label}`}
                        />
                    ))}
                </div>

                {/* Icon Generation */}
                <fieldset className="border p-4 rounded-lg">
                    <legend className="font-semibold px-2">Icon</legend>
                    <div className="flex flex-wrap gap-4 mb-4">
                        <Button variant={iconSource === 'ai' ? 'primary' : 'secondary'} size="medium" onClick={() => setIconSource('ai')}>Create icon with AI</Button>
                        <Button variant={iconSource === 'upload' ? 'primary' : 'secondary'} size="medium" onClick={() => setIconSource('upload')}>Upload image</Button>
                    </div>
                    {iconSource === 'ai' ? (
                        <TextInput label="Description for AI generated icon" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Filipino breakfast with fish" />
                    ) : (
                        <div>
                            <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500 hover:bg-gray-200">
                                {uploadedImage ? <img src={uploadedImage} alt="preview" className="max-h-24 mx-auto"/> : 'Click to upload (max 50KB)'}
                            </button>
                        </div>
                    )}
                </fieldset>

                {/* Vocalization Generation */}
                <fieldset className="border p-4 rounded-lg">
                    <legend className="font-semibold px-2">Vocalization</legend>
                     <div className="flex flex-wrap gap-4 mb-4">
                        <Button variant={vocalizationSource === 'ai' ? 'primary' : 'secondary'} size="medium" onClick={() => setVocalizationSource('ai')}>Generate vocalization with AI</Button>
                        <Button variant={vocalizationSource === 'record' ? 'primary' : 'secondary'} size="medium" onClick={() => setVocalizationSource('record')}>Record tile name</Button>
                    </div>
                    {vocalizationSource === 'ai' ? (
                         <SelectInput label="Accent" options={ACCENTS} value={accent} onChange={e => setAccent(e.target.value)} />
                    ) : (
                        <div className="w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500 hover:bg-gray-200 flex justify-center items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" /></svg>
                            <span className="ml-2">Recording not implemented</span>
                        </div>
                    )}
                </fieldset>
            </div>

            <div className="flex justify-end pt-6">
                <Button onClick={handleSubmit} disabled={!isFormValid || isGenerating}>
                    {isGenerating ? 'Generating...' : 'Preview Icon'}
                </Button>
            </div>
        </div>
      ) : newlyCreatedTile ? (
        <PreviewGeneratedTile
          tile={newlyCreatedTile}
          onAdd={handleUseTile}
          onEdit={handleGenerateAnother}
        />
      ) : null}
    </div>
  );
};

interface PreviewGeneratedTileProps {
    tile: Tile;
    onAdd: () => void;
    onEdit: () => void;
}

export const PreviewGeneratedTile: React.FC<PreviewGeneratedTileProps> = ({ tile, onAdd, onEdit }) => {
    const categoryStyle = getTileColorStyle(tile);

    const playAudio = async () => {
        if (!tile.audio) return;
        try {
            await playAudioSource(tile.audio);
        } catch (error) {
            console.error('Failed to play audio preview', error);
        }
    };

    return (
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg w-full max-w-md flex flex-col items-center">
            <h2 className="text-3xl font-bold text-gray-800 mb-8">Generated tile</h2>
            <div className={`w-48 h-48 rounded-2xl flex flex-col items-center justify-center p-4 text-center shadow-lg ${categoryStyle.bg} border-4 ${categoryStyle.border}`}>
                <img src={tile.image} alt={tile.label} className="w-24 h-24 mb-2 object-contain" />
                <span className="font-bold text-xl text-gray-800">{tile.label}</span>
            </div>
            <p className="text-xs text-gray-500 mt-3">Color: {TILE_COLOR_OPTIONS.find(option => option.value === tile.color)?.label ?? 'Default'}</p>
            <button 
              onClick={playAudio} 
              className="my-6 bg-green-100 rounded-full p-4 hover:bg-green-200 transition-colors"
              aria-label={`Play audio for ${tile.label}`}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
            </button>

            <div className="flex w-full justify-between mt-4">
                <Button variant="secondary" onClick={onEdit}>Generate another</Button>
                <Button variant="primary" onClick={onAdd}>Use this icon</Button>
            </div>
        </div>
    );
};