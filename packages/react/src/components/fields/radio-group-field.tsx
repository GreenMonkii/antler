import React, { InputHTMLAttributes } from "react";
import { useField } from "../../hooks/use-field";
import { FieldWrapper } from "./field-wrapper";

export interface RadioOption {
  value: string | number;
  label: string;
}

export interface RadioGroupFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "type" | "value"> {
  name: string;
  label?: string;
  hint?: string;
  options: RadioOption[];
  required?: boolean;
  containerClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  hintClassName?: string;
  groupClassName?: string;
  optionClassName?: string;
  optionLabelClassName?: string;
}

export const RadioGroupField = React.forwardRef<HTMLDivElement, RadioGroupFieldProps>(
  (
    {
      name,
      label,
      hint,
      options,
      required,
      disabled,
      containerClassName,
      labelClassName,
      errorClassName,
      hintClassName,
      groupClassName = "space-y-2",
      optionClassName = "flex items-center gap-2",
      optionLabelClassName = "cursor-pointer select-none",
      className,
      ...props
    },
    ref
  ) => {
    const { field, helpers } = useField(name);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      helpers.setValue(e.target.value);
    };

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
        <div ref={ref} className={groupClassName}>
          {options.map((option) => (
            <label key={option.value} className={optionClassName}>
              <input
                type="radio"
                name={name}
                value={option.value}
                disabled={disabled}
                required={required}
                checked={field.value === option.value}
                onChange={handleChange}
                onBlur={() => helpers.setTouched(true, "blur")}
                className={`w-4 h-4 accent-blue-600 cursor-pointer ${
                  disabled ? "cursor-not-allowed opacity-50" : ""
                } ${className || ""}`}
                {...props}
              />
              <span className={optionLabelClassName}>{option.label}</span>
            </label>
          ))}
        </div>
      </FieldWrapper>
    );
  }
);

RadioGroupField.displayName = "RadioGroupField";
