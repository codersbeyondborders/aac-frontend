
import React from 'react';
import { OnboardingData } from '../../types';
import { COUNTRIES, REGIONS, LANGUAGES, DIALECTS, GENDERS, RELIGIONS, ETHNICITIES } from '../../constants';
import { Button } from '../common/Button';
import { SelectInput } from '../common/SelectInput';
import { TextInput } from '../common/TextInput';

interface StepProps {
    onNext: () => void;
    onBack?: () => void;
    data: OnboardingData;
    setData: React.Dispatch<React.SetStateAction<OnboardingData>>;
}

const OnboardingCard: React.FC<{title: string, children: React.ReactNode}> = ({title, children}) => (
    <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg w-full max-w-3xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">{title}</h2>
        {children}
    </div>
);

const StepNavigation: React.FC<{onNext: () => void, onBack?: () => void, isNextDisabled?: boolean}> = ({ onNext, onBack, isNextDisabled }) => (
    <div className={`flex w-full mt-8 ${onBack ? 'justify-between' : 'justify-end'}`}>
        {onBack && <Button variant="secondary" onClick={onBack}>Back</Button>}
        <Button onClick={onNext} disabled={isNextDisabled}>Next</Button>
    </div>
);

export const WelcomeStep: React.FC<{ onNext: () => void }> = ({ onNext }) => (
  <OnboardingCard title="">
      <div className="flex flex-col items-center text-center">
          <svg aria-hidden="true" className="w-24 h-24 text-gray-500 mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
          </svg>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Welcome to your AAC device!</h1>
          <p className="text-gray-600 max-w-md mb-8">
              On the next screen, answer a few quick questions so we can create personalized speech icons that make communication easier and more personal.
          </p>
          <Button onClick={onNext}>Get started</Button>
      </div>
  </OnboardingCard>
);

export const LocationStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => {
    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setData(prev => ({ ...prev, country: e.target.value, region: '' }));
    };
    return (
        <OnboardingCard title="Location">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectInput label="Country" options={COUNTRIES} value={data.country} onChange={handleCountryChange} />
                <SelectInput label="Region" options={REGIONS[data.country] || []} value={data.region} onChange={e => setData(prev => ({...prev, region: e.target.value}))} disabled={!data.country} />
            </div>
            <StepNavigation onNext={onNext} onBack={onBack} isNextDisabled={!data.country || !data.region} />
        </OnboardingCard>
    );
};

export const LanguageStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => (
    <OnboardingCard title="Language">
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectInput label="Primary language" options={LANGUAGES} value={data.primaryLanguage} onChange={e => setData(prev => ({...prev, primaryLanguage: e.target.value, primaryDialect: ''}))} />
                <SelectInput label="Dialect" options={DIALECTS[data.primaryLanguage] || []} value={data.primaryDialect} onChange={e => setData(prev => ({...prev, primaryDialect: e.target.value}))} disabled={!data.primaryLanguage} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectInput label="Secondary language" options={LANGUAGES} value={data.secondaryLanguage} onChange={e => setData(prev => ({...prev, secondaryLanguage: e.target.value, secondaryDialect: ''}))} />
                <SelectInput label="Dialect" options={DIALECTS[data.secondaryLanguage] || []} value={data.secondaryDialect} onChange={e => setData(prev => ({...prev, secondaryDialect: e.target.value}))} disabled={!data.secondaryLanguage} />
            </div>
        </div>
         <StepNavigation onNext={onNext} onBack={onBack} isNextDisabled={!data.primaryLanguage || !data.primaryDialect} />
    </OnboardingCard>
);

export const DemographicsStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => (
    <OnboardingCard title="Demographics">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <TextInput label="Age" type="number" value={data.age === 0 ? '' : data.age} onChange={e => setData(prev => ({...prev, age: parseInt(e.target.value, 10) || 0}))} />
            <SelectInput label="Gender" options={GENDERS} value={data.gender} onChange={e => setData(prev => ({...prev, gender: e.target.value}))} />
            <SelectInput label="Religion" options={RELIGIONS} value={data.religion} onChange={e => setData(prev => ({...prev, religion: e.target.value}))} />
            <SelectInput label="Ethnicity" options={ETHNICITIES} value={data.ethnicity} onChange={e => setData(prev => ({...prev, ethnicity: e.target.value}))} />
        </div>
        <StepNavigation onNext={onNext} onBack={onBack} isNextDisabled={!data.age || !data.gender || !data.religion || !data.ethnicity} />
    </OnboardingCard>
);

export const GenerationStep: React.FC = () => (
    <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg w-full max-w-md">
        <div className="flex flex-col items-center text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mb-6"></div>
            <h2 className="text-2xl font-bold text-gray-800">Generating custom icons</h2>
            <p className="text-gray-600 mt-2">Please wait a moment...</p>
        </div>
    </div>
);