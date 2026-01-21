import React from "react";
import { useField } from "../../hooks/use-field";
import { FieldWrapper } from "./field-wrapper";

export interface TextFieldProps {
  name: string;
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "tel" | "url";
  required?: boolean;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hint?: string;
  hintClassName?: string;
  [key: string]: any;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      name,
      label,
      placeholder,
      type = "text",
      required,
      disabled,
      className,
      containerClassName,
      labelClassName,
      errorClassName,
      hint,
      hintClassName,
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
        <input
          ref={ref}
          id={name}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={
            className ||
            `w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed ${
              field.error && field.touched ? "border-red-500" : ""
            }`
          }
          {...inputProps}
          {...props}
        />
      </FieldWrapper>
    );
  }
);

TextField.displayName = "TextField";
