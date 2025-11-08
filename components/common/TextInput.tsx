import React from 'react';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  wrapperClassName?: string;
}

export const TextInput: React.FC<TextInputProps> = ({ label, className, wrapperClassName, ...props }) => {
  const baseInputClasses = "block w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors sm:text-sm";
  
  return (
    <div className={wrapperClassName || "w-full"}>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        className={`${baseInputClasses} ${className || ''}`}
        {...props}
      />
    </div>
  );
};
