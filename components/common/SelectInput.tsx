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
  helperText?: string;
}

export const SelectInput: React.FC<SelectInputProps> = ({
  label,
  options,
  placeholder,
  includePlaceholder = true,
  helperText,
  className,
  ...props
}) => {
  const normalizedOptions: SelectOption[] = options.map(option =>
    typeof option === 'string' ? { label: option, value: option } : option
  );

  const placeholderText = placeholder ?? `Select ${label}`;

  return (
    <div className="w-full">
      <label className="block text-sm font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <select
        className={`block w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors sm:text-sm ${className || ''}`}
        {...props}
      >
        {includePlaceholder && (
          <option value="" disabled>{placeholderText}</option>
        )}
        {normalizedOptions.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {helperText && (
        <p className="mt-1 text-xs text-slate-500">
          {helperText}
        </p>
      )}
    </div>
  );
};

