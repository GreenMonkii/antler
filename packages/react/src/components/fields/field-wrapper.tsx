import React, { ReactNode } from "react";

export interface FieldWrapperProps {
  label?: string | ReactNode;
  hint?: string | ReactNode;
  error?: string;
  touched?: boolean;
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hintClassName?: string;
  children: ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  label,
  hint,
  error,
  touched,
  required,
  containerClassName = "form-group",
  labelClassName = "form-label",
  errorClassName = "error-message",
  hintClassName = "field-hint",
  children,
}) => {
  const showError = error && touched;

  return (
    <div className={containerClassName}>
      {label && (
        <label className={labelClassName}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {hint && !showError && <div className={hintClassName}>{hint}</div>}
      {showError && <div className={errorClassName}>{error}</div>}
    </div>
  );
};
