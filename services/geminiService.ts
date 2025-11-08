import { GoogleGenAI, Modality, GenerateContentResponse } from '@google/genai';
import { UserProfile } from '../types';

// Get Gemini API key from environment variable
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;

if (!GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY is not set. Icon generation will not work.');
}

const ai = GEMINI_API_KEY ? new GoogleGenAI({ apiKey: GEMINI_API_KEY }) : null;

const generateIconFromText = async (label: string, description: string, userProfile: Partial<UserProfile>): Promise<string> => {
    if (!ai) {
        throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file.');
    }

    const prompt = `Generate a culturally appropriate AAC (Augmentative and Alternative Communication) icon for a user with the following profile:
- Country: ${userProfile.country || 'not specified'}
- Language: ${userProfile.primaryLanguage || 'not specified'}
- Age: ${userProfile.age || 'not specified'}
- Gender: ${userProfile.gender || 'not specified'}

The icon should represent: "${label}".
Description: "${description}".

The icon should be simple, clear, and easily recognizable, suitable for an AAC board. It must have a white background. Return only the image.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    throw new Error('Image generation failed.');
};

const generateAudio = async (label: string, accent: string): Promise<string> => {
    if (!ai) {
        throw new Error('Gemini API key is not configured. Please set GEMINI_API_KEY in your .env file.');
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say: ${label}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: accent },
                },
            },
        },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
        return base64Audio;
    }
    throw new Error('Audio generation failed.');
};

const geminiService = {
    generateIconFromText,
    generateAudio,
};

export default geminiService;
