import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Tile, TileAudioAsset, UserProfile } from '../../types';
import { TILE_COLOR_OPTIONS, VOICE_STYLES } from '../../constants';
import iconService from '../../services/iconService';
import { TextInput } from '../common/TextInput';
import { SelectInput } from '../common/SelectInput';
import { Button } from '../common/Button';

interface TileEditModalProps {
    tile: Tile | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (tile: Tile) => void;
    availableCategories: string[];
    userProfile?: UserProfile | null;
}

type IconAction = 'none' | 'ai' | 'upload';
type VocalizationSource = 'keep' | 'ai' | 'record';

const MAX_GENERATED_ICON_SIZE_BYTES = 50 * 1024; // 50KB
const MAX_UPLOAD_ONLY_ICON_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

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

export const TileEditModal: React.FC<TileEditModalProps> = ({
    tile,
    isOpen,
    onClose,
    onSave,
    availableCategories,
    userProfile = null,
}) => {
    const [label, setLabel] = useState('');
    const [category, setCategory] = useState<string>(availableCategories[0] ?? '');
    const [imageInput, setImageInput] = useState('');
    const [audioValue, setAudioValue] = useState('');
    const [audioMetadata, setAudioMetadata] = useState<TileAudioAsset | null>(null);
    const [color, setColor] = useState<string>(TILE_COLOR_OPTIONS[0]?.value ?? 'default');

    const [iconAction, setIconAction] = useState<IconAction>('none');
    const [description, setDescription] = useState('');
    const [shouldEnhanceUpload, setShouldEnhanceUpload] = useState(true);
    const [uploadedImageFile, setUploadedImageFile] = useState<File | null>(null);
    const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null);
    const [iconError, setIconError] = useState<string | null>(null);

    const [vocalizationSource, setVocalizationSource] = useState<VocalizationSource>('keep');
    const [style, setStyle] = useState<string>(
        Array.isArray(VOICE_STYLES) && VOICE_STYLES.length > 0
            ? (typeof VOICE_STYLES[0] === 'string' ? VOICE_STYLES[0] : VOICE_STYLES[0].value)
            : ''
    );
    const [isSaving, setIsSaving] = useState(false);
    const [audioError, setAudioError] = useState<string | null>(null);

    const [recordingFile, setRecordingFile] = useState<File | null>(null);
    const [recordingPreviewUrl, setRecordingPreviewUrl] = useState<string | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingError, setRecordingError] = useState<string | null>(null);
    const [isRecordingSupported, setIsRecordingSupported] = useState(true);
    const [isPlayingRecording, setIsPlayingRecording] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordingStreamRef = useRef<MediaStream | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);
    const recordingPreviewUrlRef = useRef<string | null>(null);
    const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);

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
        if (!tile) {
            return;
        }

        setLabel(tile.label);
        setCategory(tile.category);
        setColor(tile.color ?? TILE_COLOR_OPTIONS[0]?.value ?? 'default');
        setImageInput(tile.image);
        const metadata = typeof tile.audio === 'object' && tile.audio !== null ? tile.audio : null;
        setAudioMetadata(metadata);
        if (metadata) {
            setAudioValue(metadata.publicUrl || metadata.dataUri || '');
        } else if (typeof tile.audio === 'string') {
            setAudioValue(tile.audio);
        } else {
            setAudioValue('');
        }

        setIconAction('none');
        setDescription('');
        setShouldEnhanceUpload(true);
        setUploadedImageFile(null);
        setUploadedImagePreview(null);
        setIconError(null);

        setVocalizationSource('keep');
        setAudioError(null);
        setRecordingError(null);
        handleRemoveRecording();
    }, [tile]);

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

    if (!isOpen || !tile) {
        return null;
    }

    const tilePreviewImage = useMemo(() => {
        if (iconAction === 'upload' && uploadedImagePreview) {
            return uploadedImagePreview;
        }
        if (iconAction === 'ai' && imageInput) {
            return imageInput;
        }
        return imageInput || tile.image;
    }, [iconAction, uploadedImagePreview, imageInput, tile.image]);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        const maxSize = shouldEnhanceUpload ? MAX_GENERATED_ICON_SIZE_BYTES : MAX_UPLOAD_ONLY_ICON_SIZE_BYTES;
        if (file.size > maxSize) {
            setIconError(
                shouldEnhanceUpload
                    ? 'Please choose an image smaller than 50KB.'
                    : 'Please choose an image smaller than 5MB.'
            );
            return;
        }
        setIconError(null);
        setUploadedImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setUploadedImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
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
            setAudioError(null);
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

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!tile) {
            return;
        }
        if (!label.trim()) {
            setIconError('Label is required.');
            return;
        }

        if (audioPlaybackRef.current) {
            audioPlaybackRef.current.pause();
            audioPlaybackRef.current = null;
            setIsPlayingRecording(false);
        }

        setIsSaving(true);
        setIconError(null);
        setAudioError(null);

        try {
            const trimmedLabel = label.trim();
            const trimmedImage = imageInput.trim();
            const trimmedAudio = audioValue.trim();

            let nextImage = trimmedImage || tile.image;
            let nextAudio: Tile['audio'] = null;
            let translation = tile.translation ?? null;

            if (trimmedAudio) {
                if (audioMetadata) {
                    const isDataUri = trimmedAudio.startsWith('data:');
                    const updatedMetadata: TileAudioAsset = {
                        ...audioMetadata,
                        publicUrl: isDataUri ? audioMetadata.publicUrl : trimmedAudio,
                        dataUri: isDataUri ? trimmedAudio : audioMetadata.dataUri,
                    };
                    nextAudio = updatedMetadata;
                } else {
                    nextAudio = trimmedAudio;
                }
            }

            if (iconAction === 'ai') {
                if (!description.trim()) {
                    throw new Error('Please provide a description for the AI-generated icon.');
                }
                const generatedTile = await iconService.createIconFromText({
                    label: trimmedLabel,
                    description,
                    category,
                    accent: style,
                    userProfile,
                    color,
                    generateAudio: vocalizationSource === 'ai',
                    generateTranslation: true,
                });
                nextImage = generatedTile.image || nextImage;
                nextAudio = generatedTile.audio ?? nextAudio;
                translation = generatedTile.translation ?? translation;
                setImageInput(generatedTile.image || nextImage);
            } else if (iconAction === 'upload') {
                if (!uploadedImageFile) {
                    throw new Error('Please select an image to upload.');
                }
                const generatedTile = await iconService.createIconFromImage({
                    label: trimmedLabel,
                    category,
                    image: uploadedImageFile,
                    userProfile,
                    color,
                    generateAudio: vocalizationSource === 'ai',
                    generateIcon: shouldEnhanceUpload,
                });
                nextImage = generatedTile.image || nextImage;
                nextAudio = generatedTile.audio ?? nextAudio;
                translation = generatedTile.translation ?? translation;
                setImageInput(generatedTile.image || nextImage);
                setUploadedImageFile(null);
            }

            if (vocalizationSource === 'ai') {
                const audioTile = await iconService.createIconFromText({
                    label: trimmedLabel,
                    description,
                    category,
                    accent: style,
                    userProfile,
                    color,
                    generateAudio: true,
                    generateTranslation: true,
                });
                nextAudio = audioTile.audio ?? nextAudio;
                translation = audioTile.translation ?? translation;
            } else if (vocalizationSource === 'record') {
                if (!recordingFile) {
                    throw new Error('Please record audio before saving.');
                }
                if (!tile.id) {
                    throw new Error('Missing icon identifier for this tile. Please regenerate the icon first.');
                }
                const uploadedAudio = await iconService.generateAudioFromRecording({
                    file: recordingFile,
                    iconId: tile.id,
                    label: trimmedLabel,
                });
                if (uploadedAudio.publicUrl) {
                    nextAudio = {
                        publicUrl: uploadedAudio.publicUrl,
                        mimeType: uploadedAudio.mimeType,
                        size: uploadedAudio.size,
                    };
                }
            }

            if (iconAction === 'ai' || iconAction === 'upload') {
                if (nextImage.startsWith('data:image')) {
                    const payload = extractBase64Payload(nextImage);
                    const imageBytes = estimateBase64Size(payload);
                    if (imageBytes > MAX_GENERATED_ICON_SIZE_BYTES) {
                        throw new Error('The generated icon is larger than 50KB. Please try generating again with a simpler description.');
                    }
                }
            }

            onSave({
                ...tile,
                label: trimmedLabel,
                category: category || tile.category,
                image: nextImage,
                audio: nextAudio,
                translation,
                color,
            });
        } catch (error: any) {
            console.error('Failed to update tile:', error);
            if (error?.message?.toLowerCase().includes('audio')) {
                setAudioError(error.message);
            } else {
                setIconError(error.message || 'Unable to save changes. Please try again.');
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl p-6 md:p-8 z-10 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Edit tile</h2>
                        <p className="text-sm text-gray-500">
                            Update the label, icon, color, or audio for this tile.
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

                <div className="mb-6">
                    <div
                        className="flex items-center justify-center w-full h-40 rounded-2xl border-4"
                        style={{
                            borderColor: TILE_COLOR_OPTIONS.find(option => option.value === color)?.border?.replace('border-', '') || '#CBD5F5',
                            backgroundColor: TILE_COLOR_OPTIONS.find(option => option.value === color)?.bg?.replace('bg-', '') || '#F8FAFC',
                        }}
                    >
                        {tilePreviewImage ? (
                            <img src={tilePreviewImage} alt={label || tile.label} className="max-h-32 object-contain" />
                        ) : (
                            <span className="text-sm text-gray-500">No icon selected</span>
                        )}
                    </div>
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

                    <div className="border rounded-xl p-4 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">Icon</h3>
                        <div
                            role="tablist"
                            aria-label="Icon update options"
                            className="inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 sm:w-auto"
                        >
                            {[
                                { key: 'none', label: 'Keep current' },
                                { key: 'ai', label: 'Create with AI' },
                                { key: 'upload', label: 'Upload image' },
                            ].map(option => (
                                <button
                                    key={option.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={iconAction === option.key}
                                    className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                        iconAction === option.key
                                            ? 'bg-white text-indigo-600 shadow'
                                            : 'text-gray-600 hover:text-gray-800'
                                    }`}
                                    onClick={() => setIconAction(option.key as IconAction)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        {iconAction === 'none' && (
                            <div className="space-y-3">
                                <TextInput
                                    label="Image URL"
                                    value={imageInput}
                                    onChange={(event) => setImageInput(event.target.value)}
                                    placeholder="https://..."
                                />
                                <p className="text-xs text-gray-500">
                                    Update the image URL directly or choose another option above to regenerate the icon.
                                </p>
                            </div>
                        )}

                        {iconAction === 'ai' && (
                            <div className="space-y-3">
                                <TextInput
                                    label="Description for AI generated icon"
                                    value={description}
                                    onChange={event => setDescription(event.target.value)}
                                    placeholder="Describe the updated icon you want to generate"
                                />
                                <p className="text-xs text-gray-500">
                                    We’ll generate a new icon that matches the description and updates your tile automatically.
                                </p>
                            </div>
                        )}

                        {iconAction === 'upload' && (
                            <div className="space-y-3">
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleImageUpload}
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-500 hover:bg-gray-200"
                                >
                                    {uploadedImagePreview ? (
                                        <img src={uploadedImagePreview} alt="Upload preview" className="max-h-24 mx-auto" />
                                    ) : (
                                        `Click to upload (max ${shouldEnhanceUpload ? '50KB' : '5MB'})`
                                    )}
                                </button>
                                <div className="flex items-start gap-3">
                                    <input
                                        id="enhance-upload-icon"
                                        type="checkbox"
                                        className="h-4 w-4 mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        checked={shouldEnhanceUpload}
                                        onChange={event => {
                                            setShouldEnhanceUpload(event.target.checked);
                                            if (uploadedImageFile) {
                                                const maxSize = event.target.checked ? MAX_GENERATED_ICON_SIZE_BYTES : MAX_UPLOAD_ONLY_ICON_SIZE_BYTES;
                                                if (uploadedImageFile.size > maxSize) {
                                                    setIconError(
                                                        event.target.checked
                                                            ? 'Please choose an image smaller than 50KB.'
                                                            : 'Please choose an image smaller than 5MB.'
                                                    );
                                                } else {
                                                    setIconError(null);
                                                }
                                            }
                                        }}
                                    />
                                    <div>
                                        <label htmlFor="enhance-upload-icon" className="text-sm font-medium text-gray-700">
                                            Enhance uploaded image with AI
                                        </label>
                                        <p className="text-xs text-gray-500 mt-1">
                                            When enabled, we’ll analyze your upload and generate a new accessible icon. Turn it off to keep the original image.
                                        </p>
                                    </div>
                                </div>
                                {!shouldEnhanceUpload && (
                                    <p className="text-xs text-gray-500">
                                        Upload-only mode supports images up to 5MB (JPG, PNG, GIF, WEBP).
                                    </p>
                                )}
                            </div>
                        )}

                        {iconError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-xs">
                                {iconError}
                            </div>
                        )}
                    </div>

                    <div className="border rounded-xl p-4 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">Audio</h3>
                        <div
                            role="tablist"
                            aria-label="Audio options"
                            className="inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 sm:w-auto"
                        >
                            {[
                                { key: 'keep', label: 'Keep current' },
                                { key: 'ai', label: 'Generate with AI' },
                                { key: 'record', label: 'Record audio' },
                            ].map(option => (
                                <button
                                    key={option.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={vocalizationSource === option.key}
                                    className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                        vocalizationSource === option.key
                                            ? 'bg-white text-indigo-600 shadow'
                                            : 'text-gray-600 hover:text-gray-800'
                                    }`}
                                    onClick={() => setVocalizationSource(option.key as VocalizationSource)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        {vocalizationSource === 'keep' && (
                            <div className="space-y-3">
                                <TextInput
                                    label="Audio URL or data URI"
                                    value={audioValue}
                                    onChange={(event) => setAudioValue(event.target.value)}
                                    placeholder="https://... or data:audio/..."
                                />
                                {audioMetadata && (
                                    <div className="text-xs text-gray-500 space-y-1">
                                        <p className="font-semibold text-gray-600">Stored audio metadata</p>
                                        {audioMetadata.mimeType && <p>Mime type: {audioMetadata.mimeType}</p>}
                                        {audioMetadata.language && <p>Language: {audioMetadata.language}</p>}
                                        {audioMetadata.dialect && <p>Dialect: {audioMetadata.dialect}</p>}
                                        {audioMetadata.size && <p>Size: {audioMetadata.size} bytes</p>}
                                        {audioMetadata.transcription && <p>Transcription: {audioMetadata.transcription}</p>}
                                    </div>
                                )}
                            </div>
                        )}

                        {vocalizationSource === 'ai' && (
                            <div className="space-y-3">
                                <SelectInput
                                    label="Style"
                                    options={VOICE_STYLES}
                                    value={style}
                                    onChange={event => setStyle(event.target.value)}
                                />
                                <p className="text-xs text-gray-500">
                                    We’ll translate the label to your preferred language and generate audio using Gemini.
                                </p>
                            </div>
                        )}

                        {vocalizationSource === 'record' && (
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-3">
                                    <Button
                                        type="button"
                                        variant={isRecording ? 'danger' : recordingFile ? 'secondary' : 'primary'}
                                        size="medium"
                                        onClick={() => toggleRecording()}
                                        disabled={isSaving || (!isRecordingSupported && !isRecording)}
                                        className="flex items-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isRecording ? 'text-white animate-pulse' : 'text-indigo-600'}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M12 14a3 3 0 003-3V6a3 3 0 10-6 0v5a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 0014 0h-2zm-5 7a7.01 7.01 0 01-4.95-2.05A6.95 6.95 0 015 13h2a4.99 4.99 0 004.5 4.975V20h-3a1 1 0 100 2h7a1 1 0 100-2h-3v-2.025A4.99 4.99 0 0017 13h2a6.95 6.95 0 01-2.05 4.95A7.01 7.01 0 0112 18z" />
                                        </svg>
                                        {isRecording ? 'Stop recording' : recordingFile ? 'Record again' : 'Record audio'}
                                    </Button>
                                    {!isRecording && recordingFile && (
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="medium"
                                            onClick={playRecording}
                                            disabled={isPlayingRecording || isSaving}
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
                                    <p className="text-sm text-red-600">Recording… tap the button to stop.</p>
                                )}
                                {recordingFile && !isRecording && (
                                    <div className="flex flex-wrap items-center gap-3">
                                        <p className="text-sm text-gray-500">Latest recording: {recordingFile.name}</p>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="small"
                                            onClick={handleRemoveRecording}
                                            disabled={isSaving}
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
                                        Tap the microphone to record a pronunciation. Once you save the tile, we'll upload this audio and link it to the icon.
                                    </p>
                                )}
                            </div>
                        )}

                        {audioError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-xs">
                                {audioError}
                            </div>
                        )}
                    </div>

                    {tile.translation && vocalizationSource === 'keep' && (
                        <div className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg px-3 py-2 space-y-1">
                            <p className="font-semibold text-indigo-800">Translation</p>
                            <p>Translated: {tile.translation.translatedText}</p>
                            <p>Original: {tile.translation.originalText}</p>
                            <p>
                                Target language: {tile.translation.targetLanguage}
                                {tile.translation.targetDialect ? ` (${tile.translation.targetDialect})` : ''}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? 'Saving…' : 'Save changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

