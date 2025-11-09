import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingData } from '../types';
import { WelcomeStep, LocationStep, LanguageStep, DemographicsStep, GenerationStep } from '../components/onboarding/OnboardingSteps';
import { OnboardingHeader } from '../components/onboarding/OnboardingHeader';
import { useAuth } from '../contexts/AuthContext';
import {
    COUNTRY_OPTIONS,
    COUNTRY_REGION_MAP,
    LANGUAGE_OPTIONS,
    LANGUAGE_DIALECT_MAP,
    SECONDARY_LANGUAGE_OPTIONS,
    GENDER_OPTIONS,
    RELIGION_OPTIONS,
    ETHNICITY_OPTIONS,
} from '../constants';

enum OnboardingScreen {
    Welcome,
    Location,
    Language,
    Demographics,
    Generating
}

interface OnboardingPageProps {
    onComplete: (data: OnboardingData) => Promise<void>;
}

const OnboardingPage: React.FC<OnboardingPageProps> = ({ onComplete }) => {
    const defaultSelections = useMemo(() => {
        const defaultCountry = COUNTRY_OPTIONS.find(option => option.value === 'United Kingdom')?.value || COUNTRY_OPTIONS[0]?.value || '';
        const defaultRegion = defaultCountry ? (COUNTRY_REGION_MAP[defaultCountry] || [])[0] ?? '' : '';

        const preferredPrimaryLanguage = LANGUAGE_OPTIONS.find(option => option.value === 'English')?.value || LANGUAGE_OPTIONS[0]?.value || '';
        const defaultPrimaryLanguage = preferredPrimaryLanguage;
        const defaultPrimaryDialect = (LANGUAGE_DIALECT_MAP[defaultPrimaryLanguage] || [])[0] ?? '';

        const defaultSecondaryLanguage = SECONDARY_LANGUAGE_OPTIONS[0]?.value || 'None / Not Applicable';
        const defaultSecondaryDialect = (LANGUAGE_DIALECT_MAP[defaultSecondaryLanguage] || [])[0] ?? '';

        const defaultGender = GENDER_OPTIONS[0]?.value || 'Prefer not to say';
        const defaultReligion = RELIGION_OPTIONS[0]?.value || 'Prefer not to say';
        const defaultEthnicity = ETHNICITY_OPTIONS[0]?.value || 'Prefer not to say';

        return {
            country: defaultCountry,
            region: defaultRegion,
            primaryLanguage: defaultPrimaryLanguage,
            primaryDialect: defaultPrimaryDialect,
            secondaryLanguage: defaultSecondaryLanguage,
            secondaryDialect: defaultSecondaryDialect,
            age: 8,
            gender: defaultGender,
            religion: defaultReligion,
            ethnicity: defaultEthnicity,
        };
    }, []);

    const [screen, setScreen] = useState<OnboardingScreen>(OnboardingScreen.Welcome);
    const [onboardingData, setOnboardingData] = useState<OnboardingData>(defaultSelections);
    const navigate = useNavigate();
    const { profileStatus } = useAuth();

    useEffect(() => {
        if (screen === OnboardingScreen.Generating) {
            let isCancelled = false;
            const timer = setTimeout(async () => {
                try {
                    await onComplete(onboardingData);
                    if (!isCancelled) {
                        navigate('/boards', { replace: true });
                    }
                } catch (error) {
                    console.error('Failed to complete onboarding:', error);
                }
            }, 2400);
            return () => {
                isCancelled = true;
                clearTimeout(timer);
            };
        }
    }, [screen, onComplete, onboardingData, navigate]);

    useEffect(() => {
        if (profileStatus?.hasCompletedOnboarding) {
            navigate('/boards', { replace: true });
        }
    }, [profileStatus?.hasCompletedOnboarding, navigate]);
    
    const stepName = OnboardingScreen[screen];
    const showHeader = screen !== OnboardingScreen.Welcome && screen !== OnboardingScreen.Generating;

    const renderScreen = () => {
        switch (screen) {
            case OnboardingScreen.Welcome:
                return <WelcomeStep onNext={() => setScreen(OnboardingScreen.Location)} />;
            case OnboardingScreen.Location:
                return <LocationStep data={onboardingData} setData={setOnboardingData} onNext={() => setScreen(OnboardingScreen.Language)} onBack={() => setScreen(OnboardingScreen.Welcome)} />;
            case OnboardingScreen.Language:
                return <LanguageStep data={onboardingData} setData={setOnboardingData} onNext={() => setScreen(OnboardingScreen.Demographics)} onBack={() => setScreen(OnboardingScreen.Location)} />;
            case OnboardingScreen.Demographics:
                return <DemographicsStep data={onboardingData} setData={setOnboardingData} onNext={() => setScreen(OnboardingScreen.Generating)} onBack={() => setScreen(OnboardingScreen.Language)} />;
            case OnboardingScreen.Generating:
                return <GenerationStep />;
            default:
                return <WelcomeStep onNext={() => setScreen(OnboardingScreen.Location)} />;
        }
    };
    
    return (
        <div className="flex flex-col h-screen bg-gray-100">
            {showHeader && <OnboardingHeader stepName={stepName} />}
            <div className="flex-grow flex items-center justify-center p-4">
                {renderScreen()}
            </div>
        </div>
    );
};

export default OnboardingPage;