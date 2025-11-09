import React, { useState, useRef, useEffect } from 'react';
import { Tile, TileCategory, UserProfile } from '../../types';
import { CATEGORIES, VOICE_STYLES, TILE_COLOR_OPTIONS, getTileColorStyle } from '../../constants';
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

const MAX_GENERATED_ICON_SIZE_BYTES = 50 * 1024; // 50 KB
const MAX_UPLOAD_ONLY_ICON_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const GENERATION_FEEDBACK_MESSAGES = [
  'AI is understanding your profile and request…',
  'We’re tailoring icon colors and symbols for accessibility…',
  'Almost there! Polishing the final icon preview…',
];
const DEFAULT_VOICE_STYLE =
  Array.isArray(VOICE_STYLES) && VOICE_STYLES.length > 0
    ? (typeof VOICE_STYLES[0] === 'string' ? VOICE_STYLES[0] : VOICE_STYLES[0].value)
    : '';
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
  const [style, setStyle] = useState<string>(DEFAULT_VOICE_STYLE);
  const [color, setColor] = useState<string>(TILE_COLOR_OPTIONS[0].value);
  const [shouldEnhanceUpload, setShouldEnhanceUpload] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationMessageIndex, setGenerationMessageIndex] = useState(0);
  const [screen, setScreen] = useState<CreateScreen>(CreateScreen.Create);
  const [newlyCreatedTile, setNewlyCreatedTile] = useState<Tile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recordingFile, setRecordingFile] = useState<File | null>(null);
  const [recordingPreviewUrl, setRecordingPreviewUrl] = useState<string | null>(null);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [isRecordingSupported, setIsRecordingSupported] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);
  const recordingPreviewUrlRef = useRef<string | null>(null);

  const cleanupRecordingStream = () => {
    const stream = recordingStreamRef.current;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      recordingStreamRef.current = null;
    }
  };

  const updateRecordingFile = (file: File | null) => {
    setRecordingFile(file);
    setRecordingPreviewUrl(prev => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      if (file) {
        const nextUrl = URL.createObjectURL(file);
        recordingPreviewUrlRef.current = nextUrl;
        return nextUrl;
      }
      recordingPreviewUrlRef.current = null;
      return null;
    });
    if (audioPlaybackRef.current) {
      audioPlaybackRef.current.pause();
      audioPlaybackRef.current = null;
    }
    setIsPlayingRecording(false);
  };

  useEffect(() => {
    return () => {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
      }
      cleanupRecordingStream();
      if (audioPlaybackRef.current) {
        audioPlaybackRef.current.pause();
        audioPlaybackRef.current = null;
      }
      if (recordingPreviewUrlRef.current) {
        URL.revokeObjectURL(recordingPreviewUrlRef.current);
        recordingPreviewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isGenerating) {
      setGenerationMessageIndex(0);
      return;
    }

    setGenerationMessageIndex(0);
    const intervalId = window.setInterval(() => {
      setGenerationMessageIndex(prev => (prev + 1) % GENERATION_FEEDBACK_MESSAGES.length);
    }, 2600);

    return () => window.clearInterval(intervalId);
  }, [isGenerating]);

  const handleIconSourceChange = (source: IconSource) => {
    setIconSource(source);
    setErrorMessage(null);
  };

  const handleVocalizationSourceChange = (source: VocalizationSource) => {
    setVocalizationSource(source);
    setErrorMessage(null);
    setRecordingError(null);
    setIsRecordingSupported(true);
    if (source === 'ai') {
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== 'inactive') {
        recorder.stop();
      }
      cleanupRecordingStream();
      mediaRecorderRef.current = null;
      recordedChunksRef.current = [];
      setIsRecording(false);
      updateRecordingFile(null);
    } else {
      updateRecordingFile(null);
    }
  };

  const containerClassName = isStandalone
    ? 'w-full min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4'
    : 'w-full h-full flex items-center justify-center py-4';

  const panelClassName = isStandalone
    ? 'bg-white w-full max-w-4xl min-h-[70vh] p-6 md:p-10 rounded-2xl shadow-xl flex flex-col'
    : 'bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 rounded-2xl shadow-2xl flex flex-col';

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const maxSize = shouldEnhanceUpload ? MAX_GENERATED_ICON_SIZE_BYTES : MAX_UPLOAD_ONLY_ICON_SIZE_BYTES;
          if (file.size > maxSize) {
              setErrorMessage(
                  shouldEnhanceUpload
                      ? 'Please choose an image smaller than 50KB.'
                      : 'Please choose an image smaller than 5MB.'
              );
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

  const startRecording = async () => {
    if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setRecordingError('Recording is not supported in this browser.');
      setIsRecordingSupported(false);
      return;
    }

    setIsRecordingSupported(true);

    try {
      setRecordingError(null);
      setErrorMessage(null);
      updateRecordingFile(null);
      recordedChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordingStreamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        cleanupRecordingStream();
        mediaRecorderRef.current = null;
        setIsRecording(false);

        if (!recordedChunksRef.current.length) {
          setRecordingError('No audio captured. Please try recording again.');
          return;
        }

        const blob = new Blob(recordedChunksRef.current, { type: recordedChunksRef.current[0].type || 'audio/webm' });
        recordedChunksRef.current = [];

        if (!blob.size) {
          setRecordingError('No audio captured. Please try recording again.');
          return;
        }

        const extension = blob.type.includes('mpeg') ? 'mp3' : blob.type.includes('ogg') ? 'ogg' : 'webm';
        const file = new File([blob], `recording-${Date.now()}.${extension}`, { type: blob.type });
        updateRecordingFile(file);
        setRecordingError(null);
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error', event);
        setRecordingError('Recording failed. Please try again.');
        cleanupRecordingStream();
        mediaRecorderRef.current = null;
        setIsRecording(false);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error: any) {
      console.error('Unable to start recording:', error);
      setRecordingError(error?.message || 'Unable to access the microphone. Please check permissions and try again.');
      cleanupRecordingStream();
      mediaRecorderRef.current = null;
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch (error) {
        console.error('Unable to stop recording:', error);
        setRecordingError('Failed to stop the recording. Please try again.');
      }
    } else {
      cleanupRecordingStream();
      setIsRecording(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleRemoveRecording = () => {
    updateRecordingFile(null);
    setRecordingError(null);
  };

  const playRecording = async () => {
    if (!recordingPreviewUrl) {
      setRecordingError('No recording available to play. Please record audio first.');
      return;
    }
    try {
      setRecordingError(null);
      if (audioPlaybackRef.current) {
        audioPlaybackRef.current.pause();
        audioPlaybackRef.current = null;
      }
      const audio = new Audio(recordingPreviewUrl);
      audioPlaybackRef.current = audio;
      audio.onended = () => {
        setIsPlayingRecording(false);
        audioPlaybackRef.current = null;
      };
      audio.onerror = () => {
        setIsPlayingRecording(false);
        audioPlaybackRef.current = null;
        setRecordingError('Unable to play the recording. Please record again.');
      };
      setIsPlayingRecording(true);
      await audio.play();
    } catch (error) {
      console.error('Failed to play recording:', error);
      setIsPlayingRecording(false);
      audioPlaybackRef.current = null;
      setRecordingError('Unable to play the recording. Please try again.');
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
    const activeRecorder = mediaRecorderRef.current;
    if (activeRecorder && activeRecorder.state !== 'inactive') {
      activeRecorder.stop();
    }
    mediaRecorderRef.current = null;
    recordedChunksRef.current = [];
    cleanupRecordingStream();
    setIsRecording(false);
    setRecordingError(null);
    setLabel('');
    setDescription('');
    setUploadedFile(null);
    setUploadedImage(null);
    setIsGenerating(false);
    setNewlyCreatedTile(null);
    setErrorMessage(null);
    updateRecordingFile(null);
    setVocalizationSource('ai');
    setIconSource('ai');
    setShouldEnhanceUpload(true);
    setStyle(DEFAULT_VOICE_STYLE);
    setScreen(CreateScreen.Create);
  };

  const handleSubmit = async () => {
    if (iconSource === 'upload' && uploadedFile) {
      const maxSize = shouldEnhanceUpload ? MAX_GENERATED_ICON_SIZE_BYTES : MAX_UPLOAD_ONLY_ICON_SIZE_BYTES;
      if (uploadedFile.size > maxSize) {
        setErrorMessage(
          shouldEnhanceUpload
            ? 'Please choose an image smaller than 50KB.'
            : 'Please choose an image smaller than 5MB.'
        );
        return;
      }
    }

    if (audioPlaybackRef.current) {
      audioPlaybackRef.current.pause();
      audioPlaybackRef.current = null;
      setIsPlayingRecording(false);
    }

    setIsGenerating(true);
    setErrorMessage(null);
    try {
        if (vocalizationSource === 'record' && !recordingFile) {
            setErrorMessage('Please record audio before generating the icon.');
            setIsGenerating(false);
            return;
        }

        let generatedTile: Tile;

        if (iconSource === 'ai') {
            generatedTile = await iconService.createIconFromText({
                label,
                description,
                category,
                accent: style,
                userProfile,
                color,
                generateAudio: vocalizationSource === 'ai',
                generateTranslation: true,
            });
        } else {
            if (!uploadedFile) throw new Error('No image file selected');
            generatedTile = await iconService.createIconFromImage({
                label,
                category,
                image: uploadedFile,
                userProfile,
                color,
                generateAudio: vocalizationSource === 'ai',
                generateIcon: shouldEnhanceUpload,
            });
        }

        let tileWithMeta: Tile = {
            ...generatedTile,
            category,
            color,
            translation: generatedTile.translation ?? null,
            audio: generatedTile.audio ?? null,
        };

        if (vocalizationSource === 'record' && recordingFile) {
            const uploadedAudio = await iconService.generateAudioFromRecording({
                file: recordingFile,
                iconId: generatedTile.id,
                label: generatedTile.label || label,
            });

            tileWithMeta = {
                ...tileWithMeta,
                audio: uploadedAudio.publicUrl
                    ? {
                        publicUrl: uploadedAudio.publicUrl,
                        mimeType: uploadedAudio.mimeType,
                        size: uploadedAudio.size,
                      }
                    : tileWithMeta.audio ?? null,
            };
        }

        if (tileWithMeta.image.startsWith('data:image')) {
            const payload = extractBase64Payload(tileWithMeta.image);
            const imageBytes = estimateBase64Size(payload);
            if (imageBytes > MAX_GENERATED_ICON_SIZE_BYTES) {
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

  const requiresRecording = vocalizationSource === 'record';
  const hasRecordingAudio = !requiresRecording || Boolean(recordingFile);
  const isFormValid = Boolean(
    label &&
    category &&
    ((iconSource === 'ai' && description.trim()) || (iconSource === 'upload' && uploadedFile)) &&
    hasRecordingAudio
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
                    <div
                        role="tablist"
                        aria-label="Icon source"
                        className="mb-4 inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 sm:w-auto"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={iconSource === 'ai'}
                            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${iconSource === 'ai'
                                ? 'bg-white text-indigo-600 shadow'
                                : 'text-gray-600 hover:text-gray-800'
                                }`}
                            onClick={() => handleIconSourceChange('ai')}
                        >
                            Create icon with AI
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={iconSource === 'upload'}
                            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${iconSource === 'upload'
                                ? 'bg-white text-indigo-600 shadow'
                                : 'text-gray-600 hover:text-gray-800'
                                }`}
                            onClick={() => handleIconSourceChange('upload')}
                        >
                            Upload image
                        </button>
                    </div>
                    {iconSource === 'ai' ? (
                        <TextInput label="Description for AI generated icon" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Filipino breakfast with fish" />
                    ) : (
                        <div>
                            <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500 hover:bg-gray-200">
                                {uploadedImage ? <img src={uploadedImage} alt="preview" className="max-h-24 mx-auto"/> : `Click to upload (max ${shouldEnhanceUpload ? '50KB' : '5MB'})`}
                            </button>
                            <div className="mt-4 flex items-start gap-3">
                                <input
                                    id="enhance-upload-toggle"
                                    type="checkbox"
                                    className="h-4 w-4 mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    checked={shouldEnhanceUpload}
                                    onChange={event => {
                                        setShouldEnhanceUpload(event.target.checked);
                                        if (uploadedFile) {
                                            const maxSize = event.target.checked ? MAX_GENERATED_ICON_SIZE_BYTES : MAX_UPLOAD_ONLY_ICON_SIZE_BYTES;
                                            if (uploadedFile.size > maxSize) {
                                                setErrorMessage(
                                                    event.target.checked
                                                        ? 'Please choose an image smaller than 50KB.'
                                                        : 'Please choose an image smaller than 5MB.'
                                                );
                                            } else {
                                                setErrorMessage(null);
                                            }
                                        }
                                    }}
                                />
                                <div>
                                    <label htmlFor="enhance-upload-toggle" className="text-sm font-medium text-gray-700">
                                        Enhance uploaded image with AI
                                    </label>
                                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                        When enabled, we’ll analyze your upload and generate a culturally appropriate icon. Turn it off to store the original image as-is.
                                    </p>
                                </div>
                            </div>
                            {!shouldEnhanceUpload && (
                                <p className="mt-2 text-xs text-gray-500">
                                    Upload-only mode supports images up to 5MB (JPG, PNG, GIF, or WEBP).
                                </p>
                            )}
                        </div>
                    )}
                </fieldset>

                {/* Vocalization Generation */}
                <fieldset className="border p-4 rounded-lg">
                    <legend className="font-semibold px-2">Vocalization</legend>
                    <div
                        role="tablist"
                        aria-label="Vocalization source"
                        className="mb-4 inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 sm:w-auto"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={vocalizationSource === 'ai'}
                            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${vocalizationSource === 'ai'
                                ? 'bg-white text-indigo-600 shadow'
                                : 'text-gray-600 hover:text-gray-800'
                                }`}
                            onClick={() => handleVocalizationSourceChange('ai')}
                        >
                            Generate vocalization with AI
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={vocalizationSource === 'record'}
                            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${vocalizationSource === 'record'
                                ? 'bg-white text-indigo-600 shadow'
                                : 'text-gray-600 hover:text-gray-800'
                                }`}
                            onClick={() => handleVocalizationSourceChange('record')}
                        >
                            Record audio
                        </button>
                    </div>
                    {vocalizationSource === 'ai' ? (
                        <>
                            <SelectInput label="Style" options={VOICE_STYLES} value={style} onChange={e => setStyle(e.target.value)} />
                            <p className="text-sm text-gray-500 mt-2">
                                We'll translate the label to your preferred language and generate audio using Gemini.
                            </p>
                        </>
                    ) : (
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <Button
                                    type="button"
                                    variant={isRecording ? 'danger' : recordingFile ? 'secondary' : 'primary'}
                                    size="medium"
                                    onClick={() => toggleRecording()}
                                    disabled={isGenerating || (!isRecordingSupported && !isRecording)}
                                    className="flex items-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isRecording ? 'text-white animate-pulse' : 'text-indigo-600'}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                        <path d="M12 14a3 3 0 003-3V6a3 3 0 10-6 0v5a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 0014 0h-2zm-5 7a7.01 7.01 0 01-4.95-2.05A6.95 6.95 0 015 13h2a4.99 4.99 0 004.5 4.975V20h-3a1 1 0 100 2h7a1 1 0 100-2h-3v-2.025A4.99 4.99 0 0017 13h2a6.95 6.95 0 01-2.05 4.95A7.01 7.01 0 0112 18z"/>
                                    </svg>
                                    {isRecording ? 'Stop recording' : recordingFile ? 'Record again' : 'Record audio'}
                                </Button>
                                {!isRecording && recordingFile && (
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="medium"
                                        onClick={playRecording}
                                        disabled={isPlayingRecording || isGenerating}
                                        className="flex items-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M5 4.5v15a.5.5 0 0 0 .757.429l13-7.5a.5.5 0 0 0 0-.858l-13-7.5A.5.5 0 0 0 5 4.5Z" />
                                        </svg>
                                        {isPlayingRecording ? 'Playing...' : 'Play recording'}
                                    </Button>
                                )}
                            </div>
                            {isRecording && (
                                <p className="text-sm text-red-600">Recording&hellip; tap the button to stop.</p>
                            )}
                            {recordingFile && !isRecording && (
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className="text-sm text-gray-500">Latest recording: {recordingFile.name}</p>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="small"
                                        onClick={handleRemoveRecording}
                                        disabled={isGenerating}
                                    >
                                        Remove recording
                                    </Button>
                                </div>
                            )}
                            {recordingError && (
                                <p className="text-sm text-red-600">{recordingError}</p>
                            )}
                            {!isRecordingSupported && !isRecording && (
                                <p className="text-sm text-red-600">
                                    Recording is not supported in this browser. Please try a different browser or use AI vocalization.
                                </p>
                            )}
                            {!recordingFile && !isRecording && (
                                <p className="text-sm text-gray-500">
                                    Tap the microphone to record a pronunciation. Once you generate the icon, we'll upload this audio and link it to the new tile.
                                </p>
                            )}
                            {recordingFile && (
                                <p className="text-xs text-gray-500">
                                    We’ll attach this recording to the icon after it’s generated.
                                </p>
                            )}
                        </div>
                    )}
                </fieldset>
            </div>

            <div className="flex flex-col items-end pt-6 gap-2">
                <Button onClick={handleSubmit} disabled={!isFormValid || isGenerating}>
                    {isGenerating ? 'Generating...' : 'Preview Icon'}
                </Button>
                {isGenerating && (
                    <p className="text-sm text-indigo-600">
                        {GENERATION_FEEDBACK_MESSAGES[generationMessageIndex]}
                    </p>
                )}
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
    const translation = tile.translation || null;
    const hasAudio = Boolean(tile.audio);
    const translationLanguageLabel = translation
        ? [translation.targetLanguage, translation.targetDialect].filter((value): value is string => Boolean(value && value.trim())).join(' • ')
        : '';
    const audioTranscription =
        typeof tile.audio === 'object' && tile.audio !== null && 'transcription' in tile.audio
            ? tile.audio.transcription
            : null;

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
              className={`my-6 bg-green-100 rounded-full p-4 transition-colors ${hasAudio ? 'hover:bg-green-200' : 'opacity-50 cursor-not-allowed'}`}
              aria-label={`Play audio for ${tile.label}`}
              disabled={!hasAudio}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
            </button>
            {!hasAudio && (
                <p className="text-sm text-gray-500 -mt-4 mb-4">Audio will be available once generated.</p>
            )}
            {translation && (
                <div className="w-full bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-sm text-indigo-800">
                    <p className="font-semibold">Translated label</p>
                    <p className="mt-1">
                        <span className="font-medium">{translation.translatedText}</span>
                        <span className="block text-xs text-indigo-600 mt-1">
                            Source: {translation.originalText}
                            {translationLanguageLabel ? ` • ${translationLanguageLabel}` : ''}
                        </span>
                    </p>
                </div>
            )}
            {audioTranscription && (
                <div className="w-full bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-800 mt-3">
                    <p className="font-semibold">Audio transcription</p>
                    <p className="mt-1">{audioTranscription}</p>
                </div>
            )}

            <div className="flex w-full justify-between mt-4">
                <Button variant="secondary" onClick={onEdit}>Generate another</Button>
                <Button variant="primary" onClick={onAdd}>Use this icon</Button>
            </div>
        </div>
    );
};