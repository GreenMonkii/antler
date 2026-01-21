import React, { TextareaHTMLAttributes } from "react";
import { useField } from "../../hooks/use-field";
import { FieldWrapper } from "./field-wrapper";

export interface TextAreaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "value"> {
  name: string;
  label?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hintClassName?: string;
}

export const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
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
      className,
      rows = 4,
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
        <textarea
          ref={ref}
          id={name}
          rows={rows}
          disabled={disabled}
          required={required}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-vertical ${
            field.error && field.touched
              ? "border-red-500 focus:ring-red-500"
              : "border-gray-300"
          } ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"} ${
            className || ""
          }`}
          {...(inputProps as any)}
          {...props}
        />
      </FieldWrapper>
    );
  }
);

TextAreaField.displayName = "TextAreaField";
