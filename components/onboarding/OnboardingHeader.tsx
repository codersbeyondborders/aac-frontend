import React from 'react';

interface OnboardingHeaderProps {
  stepName: string;
}

export const OnboardingHeader: React.FC<OnboardingHeaderProps> = ({ stepName }) => (
  <header className="w-full bg-white shadow-md p-4 flex-shrink-0">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-2xl font-bold text-indigo-700">Personalize Your Board</h1>
        <span className="text-lg text-gray-600 font-medium">{stepName}</span>
    </div>
  </header>
);
