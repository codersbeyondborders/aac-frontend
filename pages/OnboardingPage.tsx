import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OnboardingData } from '../types';
import { WelcomeStep, LocationStep, LanguageStep, DemographicsStep, GenerationStep } from '../components/onboarding/OnboardingSteps';
import { OnboardingHeader } from '../components/onboarding/OnboardingHeader';
import { useAuth } from '../contexts/AuthContext';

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
    const [screen, setScreen] = useState<OnboardingScreen>(OnboardingScreen.Welcome);
    const [onboardingData, setOnboardingData] = useState<OnboardingData>({
        country: '', region: '',
        primaryLanguage: '', primaryDialect: '',
        secondaryLanguage: '', secondaryDialect: '',
        age: 0, gender: '', religion: '', ethnicity: ''
    });
    const navigate = useNavigate();
    const { profileStatus } = useAuth();

    useEffect(() => {
        if (screen === OnboardingScreen.Generating) {
            const timer = setTimeout(async () => {
                await onComplete(onboardingData);
                // The App component will handle navigation after the state update.
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [screen, onComplete, onboardingData]);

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