import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";
import { FieldState, FieldHelpers } from "../../hooks/use-field";

export interface BaseFieldProps {
  name: string;
  label?: string;
  placeholder?: string;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  helpText?: string;
  helpTextClassName?: string;
  required?: boolean;
}

export interface TextFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "type" | "value"> {
  type?: "text" | "email" | "password" | "number" | "tel" | "url";
  value?: string | number;
}

export interface TextAreaFieldProps
  extends BaseFieldProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "value"> {
  value?: string;
}

export interface SelectFieldProps
  extends BaseFieldProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, "name" | "value"> {
  value?: string | number;
  options: Array<{
    value: string | number;
    label: string;
  }>;
  placeholder?: string;
}

export interface CheckboxFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "type" | "value" | "checked"> {
  value?: boolean;
}

export interface RadioGroupFieldProps extends BaseFieldProps {
  value?: string | number;
  options: Array<{
    value: string | number;
    label: string;
  }>;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
}

export interface FieldComponentProps {
  field: FieldState;
  helpers: FieldHelpers;
  label?: string;
  error?: string;
  touched?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  helpText?: string;
  helpTextClassName?: string;
  required?: boolean;
}
