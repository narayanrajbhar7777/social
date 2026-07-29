import React, { useState } from 'react';
import { FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  containerClassName?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  icon = <FaLock className="w-3.5 h-3.5 opacity-50" />,
  containerClassName = '',
  className = '',
  placeholder = '••••••••',
  value,
  onChange,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label className="block font-semibold uppercase opacity-75 mb-1 text-[11px]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}

        <input
          {...props}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full ${icon ? 'pl-9' : 'pl-3'} pr-10 py-2 rounded-xl bg-slate-900/60 border border-slate-700/80 text-xs focus:outline-none focus:border-indigo-500 transition-colors ${className}`}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          tabIndex={0}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide Password' : 'Show Password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors focus:outline-none rounded-md"
        >
          {showPassword ? (
            <FaEyeSlash className="w-3.5 h-3.5 text-indigo-400" />
          ) : (
            <FaEye className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
