import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, helperText, className = "", id, ...props },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="form-control w-full">
      {label && (
        <label className="label py-1.5" htmlFor={inputId}>
          <span className="label-text font-medium text-sm text-base-content/80">
            {label}
          </span>
        </label>
      )}
      <input
        id={inputId}
        ref={ref}
        className={`input input-bordered w-full text-base transition-colors focus:input-primary ${
          error ? "input-error" : ""
        } ${className}`.trim()}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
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
