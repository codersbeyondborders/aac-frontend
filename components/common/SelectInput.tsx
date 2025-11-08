
import React from 'react';

interface SelectOption {
  label: string;
  value: string;
}

interface SelectInputProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: (string | SelectOption)[];
  placeholder?: string;
  includePlaceholder?: boolean;
}

export const SelectInput: React.FC<SelectInputProps> = ({
  label,
  options,
  placeholder,
  includePlaceholder = true,
  ...props
}) => {
  const normalizedOptions: SelectOption[] = options.map(option =>
    typeof option === 'string' ? { label: option, value: option } : option
  );

  const placeholderText = placeholder ?? `Select ${label}`;

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select
        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        {...props}
      >
        {includePlaceholder && (
          <option value="" disabled>{placeholderText}</option>
        )}
        {normalizedOptions.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
};
