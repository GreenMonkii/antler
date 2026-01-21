import React, { SelectHTMLAttributes } from "react";
import { useField } from "../../hooks/use-field";
import { FieldWrapper } from "./field-wrapper";

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "name" | "value"> {
  name: string;
  label?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hintClassName?: string;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      name,
      label,
      hint,
      options,
      placeholder,
      required,
      disabled,
      containerClassName,
      labelClassName,
      errorClassName,
      hintClassName,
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
        <select
          ref={ref}
          id={name}
          disabled={disabled}
          required={required}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
            field.error && field.touched
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300"
          } ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"} ${
            className || ""
          }`}
          {...inputProps}
          {...props}
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FieldWrapper>
    );
  }
);

SelectField.displayName = "SelectField";
