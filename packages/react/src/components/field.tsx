import { ReactNode, useEffect, useRef } from "react";
import { FieldHelpers, FieldState, useField } from "../hooks/use-field";

export interface FieldRenderProps<TValue = any> {
  field: FieldState<TValue>;
  helpers: FieldHelpers;
  ref: (instance: HTMLInputElement | null) => void;
  inputProps: {
    value: TValue;
    onChange: (e: any) => void;
    onBlur: () => void;
  };
}

export interface FieldProps<TValue = any> {
  name: string;
  children: (props: FieldRenderProps<TValue>) => ReactNode;
}

export function Field<TValue = any>({ name, children }: FieldProps<TValue>) {
  const { field, helpers } = useField<TValue>(name);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== field.value) {
      inputRef.current.value = field.value as any;
    }
  }, [field.value]);

  const handleRef = (instance: HTMLInputElement | null) => {
    inputRef.current = instance;
    if (instance && instance.value !== field.value) {
      instance.value = field.value as any;
    }
  };

  const handleChange = (e: any) => {
    const value = e.target ? e.target.value : e;
    helpers.setValue(value);
  };

  const handleBlur = () => {
    helpers.setTouched(true);
  };

  const inputProps = {
    value: field.value,
    onChange: handleChange,
    onBlur: handleBlur,
  };

  return <>{children({ field, helpers, ref: handleRef, inputProps })}</>;
}
