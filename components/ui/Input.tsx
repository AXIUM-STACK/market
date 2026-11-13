"use client";

import { type InputHTMLAttributes, forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, helperText, className = "", id, type, ...props },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
  const isPassword = type === "password";
  const actualType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="form-control w-full">
      {label && (
        <label className="label py-1.5" htmlFor={inputId}>
          <span className="label-text font-medium text-sm text-base-content/80">
            {label}
          </span>
        </label>
      )}
      <div className="relative w-full">
        <input
          id={inputId}
          ref={ref}
          type={actualType}
          className={`input input-bordered w-full text-base transition-colors focus:input-primary ${
            isPassword ? "pr-11" : ""
          } ${error ? "input-error" : ""} ${className}`.trim()}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-base-content/50 hover:text-base-content transition-colors focus:outline-hidden"
            tabIndex={-1}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        )}
      </div>
      {error && (
        <label className="label py-1" id={`${inputId}-error`}>
          <span className="label-text-alt text-error text-xs">{error}</span>
        </label>
      )}
      {!error && helperText && (
        <label className="label py-1">
          <span className="label-text-alt text-base-content/60 text-xs whitespace-normal leading-snug">{helperText}</span>
        </label>
      )}
    </div>
  );
});
