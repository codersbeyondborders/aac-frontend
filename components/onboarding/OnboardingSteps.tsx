
import React from 'react';
import { OnboardingData } from '../../types';
import {
    COUNTRY_OPTIONS,
    COUNTRY_REGION_MAP,
    LANGUAGE_OPTIONS,
    LANGUAGE_DIALECT_MAP,
    SECONDARY_LANGUAGE_OPTIONS,
    GENDER_OPTIONS,
    RELIGION_OPTIONS,
    ETHNICITY_OPTIONS,
} from '../../constants';
import { Button } from '../common/Button';
import { SelectInput } from '../common/SelectInput';
import { TextInput } from '../common/TextInput';

interface StepProps {
    onNext: () => void;
    onBack?: () => void;
    data: OnboardingData;
    setData: React.Dispatch<React.SetStateAction<OnboardingData>>;
}

interface OnboardingCardProps {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    step?: number;
    totalSteps?: number;
    children: React.ReactNode;
}

const OnboardingCard: React.FC<OnboardingCardProps> = ({ title, subtitle, icon, step, totalSteps, children }) => (
    <div className="relative w-full max-w-4xl bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/80 border border-white/60 rounded-[32px] shadow-xl overflow-hidden">
        <div className="relative px-6 sm:px-10 py-10">
            <div className="flex flex-row items-center justify-between gap-6 mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-1">{title}</h2>
                {subtitle && <p className="text-slate-600 max-w-xl">{subtitle}</p>}
            </div>
            <div className="relative">{children}</div>
        </div>
    </div>
);

interface StepNavigationProps {
    onNext: () => void;
    onBack?: () => void;
    isNextDisabled?: boolean;
    step: number;
    totalSteps: number;
}

const StepNavigation: React.FC<StepNavigationProps> = ({ onNext, onBack, isNextDisabled, step, totalSteps }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between w-full mt-10 gap-4">
        <div className="text-xs uppercase tracking-[0.3em] font-semibold text-slate-500">
            Progress {step}/{totalSteps}
        </div>
        <div className="flex gap-3 justify-end">
            {onBack && <Button variant="secondary" onClick={onBack}>Back</Button>}
            <Button onClick={onNext} disabled={isNextDisabled}>Next</Button>
        </div>
    </div>
);

export const WelcomeStep: React.FC<{ onNext: () => void }> = ({ onNext }) => (
    <OnboardingCard
        title="Welcome to Smart AAC"
        subtitle="We’ll personalize your experience in just a few guided steps. This helps us build icons, pronunciations, and boards that fit your voice."
        icon={
            <svg aria-hidden="true" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v5" />
                <path d="M5.5 9A6.5 6.5 0 0 1 12 2.5" />
                <path d="M18.5 9A6.5 6.5 0 0 0 12 2.5" />
                <path d="M3 11a9 9 0 1 0 18 0" />
                <path d="M8 21h8" />
            </svg>
        }
    >
        <div className="flex flex-col items-center text-center gap-8 px-4 sm:px-8 pb-4">
            {/* <div className="relative">
                <div className="absolute inset-0 bg-indigo-200/40 blur-2xl rounded-full" />
                <div className="relative rounded-3xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-2xl px-8 py-6">
                    <h3 className="text-xl font-semibold mb-2">A communication setup designed for you</h3>
                    <p className="text-sm text-indigo-50 leading-relaxed">
                        Tell us a little about where you live, the languages you use, and how you identify. We’ll tailor board suggestions
                        and AI-generated icons to reflect your community, culture, and voice.
                    </p>
                </div>
            </div> */}
            <div className="flex flex-col items-center gap-4 bg-white/80 rounded-2xl border border-white/70 shadow-lg px-6 py-5">
                <div className="flex-1 text-left">
                    <ul className="text-sm text-slate-600 space-y-1">
                        <li>• 3 short questions about location, language, and demographics</li>
                        <li>• Use defaults or adjust anytime</li>
                        <li>• Data stays private and shapes your icon results</li>
                    </ul>
                </div>
                <Button onClick={onNext} className="self-center sm:self-auto" size="large">
                    Start Onboarding
                </Button>
            </div>
        </div>
    </OnboardingCard>
);

export const LocationStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => {
    const regionsForCountry = COUNTRY_REGION_MAP[data.country] || [];
    const handleCountryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const country = event.target.value;
        const firstRegion = COUNTRY_REGION_MAP[country]?.[0] ?? '';
        setData(prev => ({ ...prev, country, region: firstRegion }));
    };

    return (
        <OnboardingCard
            title="Let’s start with location"
            subtitle="We use your country and region to prioritize culturally relevant iconography, phrases, and holiday content."
            icon={
                <svg aria-hidden="true" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                </svg>
            }
            step={1}
            totalSteps={3}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectInput
                    label="Country"
                    options={COUNTRY_OPTIONS}
                    value={data.country}
                    onChange={handleCountryChange}
                    includePlaceholder={false}
                    helperText="Select the country where the AAC system will primarily be used."
                />
                <SelectInput
                    label="Region / State / Province"
                    options={regionsForCountry.map(region => ({ label: region, value: region }))}
                    value={data.region}
                    onChange={event => setData(prev => ({ ...prev, region: event.target.value }))}
                    includePlaceholder={false}
                    disabled={regionsForCountry.length === 0}
                    helperText={regionsForCountry.length === 0 ? 'No regions available for this country.' : 'Choose the region that best matches your community.'}
                />
            </div>
            <div className="mt-6 bg-white/60 border border-white rounded-2xl px-6 py-4 text-sm text-slate-600 leading-relaxed">
                <p className="font-semibold text-slate-700 mb-1">Why we ask</p>
                <p>
                    Icon prompts and speech suggestions differ between regions—selecting a specific area helps tailor vocabulary,
                    foods, landmarks, and celebrations that matter to your daily life.
                </p>
            </div>
            <StepNavigation
                onNext={onNext}
                onBack={onBack}
                isNextDisabled={!data.country || !data.region}
                step={1}
                totalSteps={3}
            />
        </OnboardingCard>
    );
};

export const LanguageStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => {
    const primaryDialectOptions = LANGUAGE_DIALECT_MAP[data.primaryLanguage] || [];
    const secondaryDialectOptions = LANGUAGE_DIALECT_MAP[data.secondaryLanguage] || [];

    return (
        <OnboardingCard
            title="Languages we should speak"
            subtitle="Choose the primary language and dialect for speech output. Add a secondary language if you often switch between languages."
            icon={
                <svg aria-hidden="true" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 8h14" />
                    <path d="M7 4h10" />
                    <path d="M9 4c0 8-3 10-3 10h12" />
                    <path d="M12 20l4-9" />
                </svg>
            }
            step={2}
            totalSteps={3}
        >
            <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectInput
                        label="Primary Language"
                        options={LANGUAGE_OPTIONS}
                        value={data.primaryLanguage}
                        onChange={event => setData(prev => ({ ...prev, primaryLanguage: event.target.value, primaryDialect: (LANGUAGE_DIALECT_MAP[event.target.value] || [])[0] ?? '' }))}
                        includePlaceholder={false}
                        helperText="We’ll default the speech synthesizer and icon labels to this language."
                    />
                    <SelectInput
                        label="Primary Dialect"
                        options={primaryDialectOptions.map(dialect => ({ label: dialect, value: dialect }))}
                        value={data.primaryDialect}
                        onChange={event => setData(prev => ({ ...prev, primaryDialect: event.target.value }))}
                        includePlaceholder={false}
                        disabled={primaryDialectOptions.length === 0}
                        helperText={primaryDialectOptions.length === 0 ? 'No dialects available for this language.' : 'Pick the accent or dialect that feels most natural.'}
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectInput
                        label="Secondary Language (optional)"
                        options={SECONDARY_LANGUAGE_OPTIONS}
                        value={data.secondaryLanguage}
                        onChange={event => setData(prev => ({ ...prev, secondaryLanguage: event.target.value, secondaryDialect: (LANGUAGE_DIALECT_MAP[event.target.value] || [])[0] ?? '' }))}
                        includePlaceholder={false}
                        helperText="Select “None / Not Applicable” if you typically communicate in one language."
                    />
                    <SelectInput
                        label="Secondary Dialect"
                        options={secondaryDialectOptions.map(dialect => ({ label: dialect, value: dialect }))}
                        value={data.secondaryDialect}
                        onChange={event => setData(prev => ({ ...prev, secondaryDialect: event.target.value }))}
                        includePlaceholder={false}
                        disabled={data.secondaryLanguage === 'None / Not Applicable' || secondaryDialectOptions.length === 0}
                        helperText={data.secondaryLanguage === 'None / Not Applicable' ? 'Skip this if you do not need a secondary language.' : 'Optional: set a dialect for your second language.'}
                    />
                </div>
            </div>
            <StepNavigation
                onNext={onNext}
                onBack={onBack}
                isNextDisabled={!data.primaryLanguage || !data.primaryDialect}
                step={2}
                totalSteps={3}
            />
        </OnboardingCard>
    );
};

export const DemographicsStep: React.FC<StepProps> = ({ onNext, onBack, data, setData }) => {
    const isAgeValid = Number.isFinite(data.age) && data.age >= 1 && data.age <= 120;
    const ageDisplayValue = data.age ? data.age : '';

    return (
        <OnboardingCard
            title="Tell us about the communicator"
            subtitle="We personalize icon imagery, clothing, and cultural references based on demographic selections. Share only what you’re comfortable with."
            icon={
                <svg aria-hidden="true" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 12c2.7 0 4.5-1.8 4.5-4.5S14.7 3 12 3 7.5 4.8 7.5 7.5 9.3 12 12 12z" />
                    <path d="M4 21v-2c0-2.2 1.8-4 4-4h8c2.2 0 4 1.8 4 4v2" />
                </svg>
            }
            step={3}
            totalSteps={3}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextInput
                    label="Age"
                    type="number"
                    min={1}
                    max={120}
                    value={ageDisplayValue}
                    onChange={event => {
                        const nextValue = event.target.value ? parseInt(event.target.value, 10) : 0;
                        setData(prev => ({ ...prev, age: Number.isNaN(nextValue) ? 0 : nextValue }));
                    }}
                    helperText={isAgeValid ? 'Helps us tailor icon imagery to the communicator’s developmental stage.' : 'Please enter an age between 1 and 120.'}
                    className={!isAgeValid && data.age !== 0 ? 'border-red-400 focus:border-red-500 focus:ring-red-500' : undefined}
                    required
                />
                <SelectInput
                    label="Gender"
                    options={GENDER_OPTIONS}
                    value={data.gender}
                    onChange={event => setData(prev => ({ ...prev, gender: event.target.value }))}
                    includePlaceholder={false}
                    helperText="Used only to balance icon depiction and pronoun suggestions."
                    required
                />
                <SelectInput
                    label="Religion"
                    options={RELIGION_OPTIONS}
                    value={data.religion}
                    onChange={event => setData(prev => ({ ...prev, religion: event.target.value }))}
                    includePlaceholder={false}
                    helperText="Optional. Choose “Prefer not to say” if you’d rather skip this."
                    required
                />
                <SelectInput
                    label="Ethnicity"
                    options={ETHNICITY_OPTIONS}
                    value={data.ethnicity}
                    onChange={event => setData(prev => ({ ...prev, ethnicity: event.target.value }))}
                    includePlaceholder={false}
                    helperText="Used to diversify AI-generated icon suggestions. Choose “Prefer not to say” anytime."
                    required
                />
            </div>
            <StepNavigation
                onNext={onNext}
                onBack={onBack}
                isNextDisabled={!isAgeValid || !data.gender || !data.religion || !data.ethnicity}
                step={3}
                totalSteps={3}
            />
        </OnboardingCard>
    );
};

export const GenerationStep: React.FC = () => (
    <div className="bg-white/95 border border-white/70 rounded-[28px] shadow-2xl w-full max-w-lg p-10">
        <div className="flex flex-col items-center text-center gap-6">
            <div className="relative">
                <div className="absolute inset-0 bg-indigo-300/40 blur-2xl rounded-full" />
                <div className="relative animate-spin rounded-full h-16 w-16 border-[6px] border-indigo-200 border-t-indigo-500" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Generating your custom experience</h2>
                <p className="text-slate-600 mt-3 max-w-sm">
                    We’re crafting culturally aware icon prompts, recommended boards, and a personalized dashboard. This usually
                    takes just a few seconds.
                </p>
            </div>
            <div className="flex items-center gap-3 text-sm text-indigo-500 font-semibold uppercase tracking-[0.3em]">
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                Personalizing
            </div>
        </div>
    </div>
);