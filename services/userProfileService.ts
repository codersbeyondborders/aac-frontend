import { UserProfile, OnboardingData } from '../types';
import apiService from './apiService';

export interface ProfileStatus {
    hasCompletedOnboarding: boolean;
}

interface ApiProfileResponse {
    success: boolean;
    data: any;
}

const defaultUserProfile = (): UserProfile => ({
    id: '',
    email: '',
    displayName: '',
    hasCompletedOnboarding: false,
    country: '',
    region: '',
    primaryLanguage: '',
    primaryDialect: '',
    secondaryLanguage: '',
    secondaryDialect: '',
    age: 0,
    gender: '',
    religion: '',
    ethnicity: '',
});

const mapApiProfileToUserProfile = (profileData: any): UserProfile => {
    if (!profileData) {
        return defaultUserProfile();
    }

    const baseProfile = defaultUserProfile();

    return {
        ...baseProfile,
        id: profileData.userId ?? profileData.id ?? baseProfile.id,
        email: profileData.email ?? baseProfile.email,
        displayName: profileData.displayName ?? profileData.name ?? baseProfile.displayName,
        hasCompletedOnboarding: profileData.profileComplete ?? profileData.isComplete ?? baseProfile.hasCompletedOnboarding,
        country: profileData.location?.country ?? baseProfile.country,
        region: profileData.location?.region ?? baseProfile.region,
        primaryLanguage: profileData.languages?.primary?.language ?? baseProfile.primaryLanguage,
        primaryDialect: profileData.languages?.primary?.dialect ?? baseProfile.primaryDialect,
        secondaryLanguage: profileData.languages?.secondary?.language ?? baseProfile.secondaryLanguage,
        secondaryDialect: profileData.languages?.secondary?.dialect ?? baseProfile.secondaryDialect,
        age: profileData.demographics?.age ?? baseProfile.age,
        gender: profileData.demographics?.gender ?? baseProfile.gender,
        religion: profileData.demographics?.religion ?? baseProfile.religion,
        ethnicity: profileData.demographics?.ethnicity ?? baseProfile.ethnicity,
    };
};

const buildProfilePayload = (data: Partial<Omit<UserProfile, 'id' | 'email'>>) => {
    const payload: any = {};

    const normalizeString = (value?: string) => (value ?? '').trim();
    const hasValue = (value?: string) => !!value && value.trim().length > 0;

    if (data.displayName !== undefined) {
        payload.displayName = normalizeString(data.displayName);
    }

    if (data.country !== undefined || data.region !== undefined) {
        payload.location = {
            country: normalizeString(data.country),
            region: normalizeString(data.region),
        };
    }

    if (
        data.primaryLanguage !== undefined ||
        data.primaryDialect !== undefined ||
        data.secondaryLanguage !== undefined ||
        data.secondaryDialect !== undefined
    ) {
        payload.languages = {
            primary: {
                language: normalizeString(data.primaryLanguage),
                dialect: normalizeString(data.primaryDialect),
            },
        };

        if (hasValue(data.secondaryLanguage) || hasValue(data.secondaryDialect)) {
            payload.languages.secondary = {
                language: normalizeString(data.secondaryLanguage),
                dialect: normalizeString(data.secondaryDialect),
            };
        }
    }

    const ageValue = typeof data.age === 'number' && data.age > 0 ? data.age : undefined;
    const genderValue = hasValue(data.gender) ? normalizeString(data.gender) : undefined;
    const religionValue = hasValue(data.religion) ? normalizeString(data.religion) : undefined;
    const ethnicityValue = hasValue(data.ethnicity) ? normalizeString(data.ethnicity) : undefined;

    if (
        ageValue !== undefined ||
        genderValue !== undefined ||
        religionValue !== undefined ||
        ethnicityValue !== undefined
    ) {
        payload.demographics = {} as any;

        if (ageValue !== undefined) {
            payload.demographics.age = ageValue;
        }
        if (genderValue !== undefined) {
            payload.demographics.gender = genderValue;
        }
        if (religionValue !== undefined) {
            payload.demographics.religion = religionValue;
        }
        if (ethnicityValue !== undefined) {
            payload.demographics.ethnicity = ethnicityValue;
        }
    }

    if (data.hasCompletedOnboarding !== undefined) {
        payload.profileComplete = data.hasCompletedOnboarding;
    }

    return payload;
};

const attachStatus = (error: any, fallbackMessage: string) => {
    const status = error?.status || error?.response?.status;
    const message = error?.message || fallbackMessage;
    const err = new Error(message) as Error & { status?: number };
    err.status = status;
    return err;
};

const getUserProfile = async (): Promise<UserProfile> => {
    try {
        const response = await apiService.get<ApiProfileResponse>('/profile');

        if (!response.success || !response.data) {
            throw new Error('Failed to fetch user profile');
        }

        return mapApiProfileToUserProfile(response.data);
    } catch (error: any) {
        console.error('Error fetching user profile:', error);
        const status = error?.status || error?.response?.status;

        if (status === 404) {
            return defaultUserProfile();
        }

        if (status === 401) {
            throw attachStatus(error, 'Please sign in to view your profile.');
        }

        throw attachStatus(error, 'Failed to fetch user profile. Please try again.');
    }
};

const createUserProfile = async (data: OnboardingData): Promise<UserProfile> => {
    try {
        const payload = buildProfilePayload({ ...data, hasCompletedOnboarding: true });
        const response = await apiService.post<ApiProfileResponse>('/profile', payload);

        if (!response.success || !response.data) {
            throw new Error('Failed to create profile');
        }

        return mapApiProfileToUserProfile(response.data);
    } catch (error: any) {
        console.error('Error creating user profile:', error);
        const status = error?.status || error?.response?.status;

        if (status === 401) {
            throw attachStatus(error, 'Please sign in to complete your profile.');
        }

        if (status === 400) {
            throw attachStatus(error, error.message || 'Invalid profile data. Please check your input.');
        }

        if (status === 409) {
            throw attachStatus(error, 'Profile already exists.');
        }

        throw attachStatus(error, 'Failed to complete profile. Please try again.');
    }
};

const updateUserProfile = async (data: Partial<Omit<UserProfile, 'id' | 'email'>>): Promise<UserProfile> => {
    try {
        const payload = buildProfilePayload(data);
        const response = await apiService.put<ApiProfileResponse>('/profile', payload);

        if (response && response.success && response.data) {
            return mapApiProfileToUserProfile(response.data);
        }

        return await getUserProfile();
    } catch (error: any) {
        console.error('Error updating user profile:', error);
        const status = error?.status || error?.response?.status;

        if (status === 401) {
            throw attachStatus(error, 'Please sign in to update your profile.');
        }

        if (status === 400) {
            throw attachStatus(error, error.message || 'Invalid profile data. Please check your input.');
        }

        throw attachStatus(error, 'Failed to update profile. Please try again.');
    }
};

const getProfileStatus = async (): Promise<ProfileStatus> => {
    const profile = await getUserProfile();
    return {
        hasCompletedOnboarding: profile.hasCompletedOnboarding,
    };
};

const userProfileService = {
    getUserProfile,
    createUserProfile,
    updateUserProfile,
    getProfileStatus,
};

export default userProfileService;