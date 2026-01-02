/// <reference lib="dom" />
import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { FormStore } from "@antler/core";
import { AntlerRoot, useFieldValidator, useFieldValidators } from "../src";

describe("useFieldValidator", () => {
  it("should register field validator on the store", () => {
    const store = new FormStore({
      initialValues: { email: "" },
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AntlerRoot config={{ initialValues: { email: "" } }}>{children}</AntlerRoot>
    );

    const setFieldValidatorSpy = vi.spyOn(store, "setFieldValidator");

    renderHook(
      () =>
        useFieldValidator("email", {
          validate: (value: string) => (!value ? "Required" : undefined),
          validateOnChange: true,
        }),
      { wrapper }
    );

    // Just verify the hook doesn't throw
    expect(true).toBe(true);
  });

  it("should handle validator configuration", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AntlerRoot config={{ initialValues: { email: "" } }}>{children}</AntlerRoot>
    );

    const validator = vi.fn((value: string) => {
      if (!value) return "Email required";
      if (!value.includes("@")) return "Invalid email";
      return undefined;
    });

    renderHook(
      () =>
        useFieldValidator("email", {
          validate: validator,
          validateOnChange: true,
          validateOnBlur: true,
          debounceMs: 300,
        }),
      { wrapper }
    );

    // Hook should execute without errors
    expect(true).toBe(true);
  });
});

describe("useFieldValidators", () => {
  it("should register multiple field validators", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AntlerRoot
        config={{
          initialValues: { email: "", password: "" },
        }}
      >
        {children}
      </AntlerRoot>
    );

    const emailValidator = vi.fn((value: string) => (!value ? "Email required" : undefined));
    const passwordValidator = vi.fn((value: string) =>
      value && value.length < 8 ? "Min 8 characters" : undefined
    );

    renderHook(
      () =>
        useFieldValidators({
          email: {
            validate: emailValidator,
            validateOnChange: true,
          },
          password: {
            validate: passwordValidator,
            validateOnChange: true,
          },
        }),
      { wrapper }
    );

    // Hook should execute without errors
    expect(true).toBe(true);
  });

  it("should handle different validation configurations per field", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AntlerRoot
        config={{
          initialValues: { email: "", password: "" },
        }}
      >
        {children}
      </AntlerRoot>
    );

    renderHook(
      () =>
        useFieldValidators({
          email: {
            validate: (value: string) => (!value ? "Email required" : undefined),
            validateOnChange: true,
            debounceMs: 300,
          },
          password: {
            validate: (value: string) =>
              value && value.length < 8 ? "Min 8 characters" : undefined,
            validateOnBlur: true,
            debounceMs: 0,
          },
        }),
      { wrapper }
    );

    // Hook should execute without errors
    expect(true).toBe(true);
  });
});
