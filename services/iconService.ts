import { Tile, TileAudioAsset, TileCategory, TileTranslation, UserProfile } from '../types';
import apiService from './apiService';
import { getDefaultTileColor } from '../constants';

interface ApiIconData {
    id: string;
    text?: string;
    label?: string;
    originalText?: string;
    category?: string;
    color?: string;
    publicUrl?: string;
    image?: string;
    translation?: {
        originalText?: string;
        translatedText?: string;
        targetLanguage?: string;
        targetDialect?: string;
    };
    audio?: ApiIconAudio | string | null;
    audioUrl?: string;
    mimeType?: string;
    size?: number;
    createdAt?: string;
    updatedAt?: string;
}

interface ApiIconAudio {
    publicUrl?: string;
    mimeType?: string;
    language?: string;
    dialect?: string;
    size?: number;
    transcription?: string;
    dataUri?: string;
}

interface ApiGenerateIconResponse {
    success: boolean;
    data: ApiIconData;
    message?: string;
    timestamp?: string;
}

interface ApiIconListResponse {
    success: boolean;
    data: {
        icons: ApiIconData[];
        pagination?: {
            total?: number;
            limit?: number;
            offset?: number;
            hasMore?: boolean;
        };
    };
    timestamp?: string;
}

const mapApiIconToTile = (icon: ApiIconData, fallback: { label?: string; category?: TileCategory; color?: string } = {}): Tile => {
    const label = icon.label || icon.text || icon.originalText || fallback.label || 'New Icon';
    const category = icon.category || fallback.category || 'Things';
    const image = icon.publicUrl || icon.image || '';

    let audio: Tile['audio'] = undefined;
    if (typeof icon.audio === 'string') {
        audio = icon.audio.trim() || undefined;
    } else if (icon.audio && typeof icon.audio === 'object') {
        audio = mapApiAudio(icon.audio);
    } else if (icon.audioUrl) {
        audio = { publicUrl: icon.audioUrl };
    }

    const translation: TileTranslation | null = icon.translation?.translatedText
        ? {
            originalText: icon.translation.originalText || label,
            translatedText: icon.translation.translatedText,
            targetLanguage: icon.translation.targetLanguage ?? '',
            targetDialect: icon.translation.targetDialect ?? null,
        }
        : null;

    return {
        id: icon.id?.toString() || `${Date.now()}`,
        label,
        image,
        audio,
        category,
        color: icon.color || fallback.color || getDefaultTileColor(category),
        translation,
    };
};

const mapApiAudio = (audio: ApiIconAudio): TileAudioAsset => ({
    publicUrl: audio.publicUrl,
    mimeType: audio.mimeType,
    language: audio.language,
    dialect: audio.dialect,
    size: audio.size,
    transcription: audio.transcription,
    dataUri: audio.dataUri,
});

const buildCulturalContextPayload = (profile: UserProfile | null) => {
    if (!profile) return undefined;
    return {
        country: profile.country,
        region: profile.region,
        languages: {
            primary: {
                language: profile.primaryLanguage,
                dialect: profile.primaryDialect,
            },
            secondary: profile.secondaryLanguage || profile.secondaryDialect
                ? {
                    language: profile.secondaryLanguage,
                    dialect: profile.secondaryDialect,
                }
                : undefined,
        },
        demographics: {
            age: profile.age,
            gender: profile.gender,
            religion: profile.religion,
            ethnicity: profile.ethnicity,
        },
    };
};

const buildEnhancedPrompt = (
    label: string,
    description: string,
    category: TileCategory,
    profile: UserProfile | null
) => {
    const profileDetails: string[] = [];
    if (profile?.country) profileDetails.push(`Country: ${profile.country}`);
    if (profile?.region) profileDetails.push(`Region: ${profile.region}`);
    if (profile?.primaryLanguage) profileDetails.push(`Primary language: ${profile.primaryLanguage}`);
    if (profile?.primaryDialect) profileDetails.push(`Dialect: ${profile.primaryDialect}`);
    if (profile?.age) profileDetails.push(`Age: ${profile.age}`);

    const context = profileDetails.length ? `User profile context -> ${profileDetails.join(', ')}.` : '';
    const baseDescription = description?.trim() || label;

    return `${baseDescription}. Create a culturally appropriate AAC icon for category "${category}". Use a simple, high-contrast 2D style with a completely transparent background. Ensure the final PNG is optimized below 50KB. ${context}`.trim();
};

interface CreateIconFromTextPayload {
    label: string;
    description: string;
    category: TileCategory;
    accent: string;
    userProfile: UserProfile | null;
    color: string;
    generateAudio?: boolean;
    generateTranslation?: boolean;
}

const createIconFromText = async (payload: CreateIconFromTextPayload): Promise<Tile> => {
    try {
        const requestBody: Record<string, any> = {
            text: buildEnhancedPrompt(payload.label, payload.description, payload.category, payload.userProfile),
            label: payload.label,
            category: payload.category,
            accent: payload.accent,
            color: payload.color,
        };

        if (payload.generateAudio) {
            requestBody.generateAudio = true;
        }

        if (payload.generateTranslation !== undefined) {
            requestBody.generateTranslation = payload.generateTranslation;
        }

        const culturalContext = buildCulturalContextPayload(payload.userProfile);
        if (culturalContext) {
            requestBody.culturalContext = culturalContext;
        }

        const response = await apiService.post<ApiGenerateIconResponse>('/icons/generate-from-text', requestBody);

        if (!response.success || !response.data) {
            throw new Error('Failed to generate icon from text');
        }

        return mapApiIconToTile(response.data, {
            label: payload.label,
            category: payload.category,
            color: payload.color,
        });
    } catch (error: any) {
        console.error('Error generating icon from text:', error);
        const status = error.status || error.response?.status;

        if (status === 429) {
            throw new Error('Icon generation limit reached. Please try again later.');
        }

        if (status === 400) {
            throw new Error(error.message || 'Invalid icon prompt. Please adjust your description.');
        }

        throw new Error(error.message || 'Failed to generate icon. Please try again.');
    }
};

interface CreateIconFromImagePayload {
    label: string;
    category: TileCategory;
    image: File;
    userProfile?: UserProfile | null;
    color: string;
    generateAudio?: boolean;
    generateIcon?: boolean;
}

const createIconFromImage = async (payload: CreateIconFromImagePayload): Promise<Tile> => {
    try {
        const formData = new FormData();
        formData.append('image', payload.image);
        formData.append('label', payload.label);
        formData.append('category', payload.category);

        if (payload.generateAudio) {
            formData.append('generateAudio', 'true');
        }

        if (payload.generateIcon !== undefined) {
            formData.append('generateIcon', String(payload.generateIcon));
        }

        const response = await apiService.post<ApiGenerateIconResponse>('/icons/generate-from-image', formData);

        if (!response.success || !response.data) {
            throw new Error('Failed to generate icon from image');
        }

        return mapApiIconToTile(response.data, {
            label: payload.label,
            category: payload.category,
            color: payload.color,
        });
    } catch (error: any) {
        console.error('Error generating icon from image:', error);
        const status = error.status || error.response?.status;

        if (status === 413) {
            throw new Error('The uploaded image is too large. Please choose a smaller file (max 10MB).');
        }

        if (status === 400) {
            throw new Error(error.message || 'Invalid image file. Please upload a valid image.');
        }

        throw new Error(error.message || 'Failed to generate icon from image. Please try again.');
    }
};

const getUserIcons = async (page = 1, limit = 20): Promise<Tile[]> => {
    try {
        const offset = (page - 1) * limit;
        const params = new URLSearchParams();
        params.append('limit', limit.toString());
        params.append('offset', offset.toString());

        const response = await apiService.get<ApiIconListResponse>(`/icons?${params.toString()}`);

        if (!response.success || !response.data?.icons) {
            throw new Error('Failed to fetch icons');
        }

        return response.data.icons.map(icon => mapApiIconToTile(icon, {
            category: icon.category,
            color: getDefaultTileColor(icon.category),
        }));
    } catch (error: any) {
        console.error('Error fetching user icons:', error);
        const status = error.status || error.response?.status;

        if (status === 401) {
            throw new Error('Please sign in to access your icon library.');
        }

        throw new Error(error.message || 'Failed to fetch icons. Please try again.');
    }
};

const deleteIcon = async (iconId: string): Promise<void> => {
    try {
        await apiService.delete(`/icons/${iconId}`);
    } catch (error: any) {
        console.error('Error deleting icon:', error);
        const status = error.status || error.response?.status;

        if (status === 404) {
            throw new Error('Icon not found. It may have already been deleted.');
        }

        if (status === 401) {
            throw new Error('Please sign in to delete icons.');
        }

        throw new Error(error.message || 'Failed to delete icon. Please try again.');
    }
};

interface ApiAudioUploadResponse {
    success: boolean;
    audio: {
        filename?: string;
        publicUrl?: string;
        mimeType?: string;
        size?: number;
        uploadedAt?: string;
    };
    iconId: string;
    message?: string;
}

export interface UploadedIconAudio {
    filename?: string;
    publicUrl?: string;
    mimeType?: string;
    size?: number;
    uploadedAt?: string;
}

const generateAudioFromRecording = async (payload: {
    file: File;
    iconId: string;
    label?: string;
}): Promise<UploadedIconAudio> => {
    try {
        const formData = new FormData();
        formData.append('audio', payload.file);
        formData.append('iconId', payload.iconId);
        if (payload.label) {
            formData.append('label', payload.label);
        }

        const response = await apiService.post<ApiAudioUploadResponse>('/icons/generate-audio-from-recording', formData);

        if (!response.success || !response.audio) {
            throw new Error('Failed to attach recording to icon');
        }

        return {
            filename: response.audio.filename,
            publicUrl: response.audio.publicUrl,
            mimeType: response.audio.mimeType,
            size: response.audio.size,
            uploadedAt: response.audio.uploadedAt,
        };
    } catch (error: any) {
        console.error('Error uploading audio recording:', error);
        const status = error.status || error.response?.status;

        if (status === 400) {
            throw new Error(error.message || 'Invalid audio recording. Please upload a valid audio file.');
        }

        throw new Error(error.message || 'Failed to upload audio. Please try again.');
    }
};

const iconService = {
    createIconFromText,
    createIconFromImage,
    getUserIcons,
    deleteIcon,
    generateAudioFromRecording,
};

export default iconService;
