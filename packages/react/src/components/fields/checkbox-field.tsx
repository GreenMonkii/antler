import React, { InputHTMLAttributes } from "react";
import { useField } from "../../hooks/use-field";
import { FieldWrapper } from "./field-wrapper";

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "type" | "value"> {
  name: string;
  label?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hintClassName?: string;
  checkboxLabelClassName?: string;
}

export const CheckboxField = React.forwardRef<HTMLInputElement, CheckboxFieldProps>(
  (
    {
      name,
      label,
      hint,
      required,
      disabled,
      containerClassName,
      labelClassName,
      errorClassName,
      hintClassName,
      checkboxLabelClassName = "flex items-center gap-2 cursor-pointer",
      className,
      ...props
    },
    ref
  ) => {
    const { field, inputProps } = useField(name);

    return (
      <FieldWrapper
        label={label}
        hint={hint}
        error={field.error}
        touched={field.touched}
        required={required}
        containerClassName={containerClassName}
        labelClassName={labelClassName}
        errorClassName={errorClassName}
        hintClassName={hintClassName}
      >
        <label className={checkboxLabelClassName}>
          <input
            ref={ref}
            id={name}
            type="checkbox"
            disabled={disabled}
            required={required}
            className={`w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer ${
              disabled ? "cursor-not-allowed opacity-50" : ""
            } ${className || ""}`}
            checked={field.value || false}
            {...inputProps}
            {...props}
          />
          {label && <span>{label}</span>}
        </label>
      </FieldWrapper>
    );
  }
);

CheckboxField.displayName = "CheckboxField";
