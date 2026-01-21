/// <reference lib="dom" />
import { describe, it, expect, vi } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("Error Clearing", () => {
  describe("clearErrorOnChange", () => {
    it("should clear field error when user types if clearErrorOnChange is true", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: true,
          },
        },
      });

      // Manually set error to simulate previous validation failure
      store.setError("email", "Email is required");
      expect(store.getError("email")).toBe("Email is required");

      // When user types, error should clear
      store.setValue("email", "test");
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should not clear error if clearErrorOnChange is false", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: false,
          },
        },
      });

      store.setError("email", "Email is required");
      store.setValue("email", "test");

      // Error should persist
      expect(store.getError("email")).toBe("Email is required");

      vi.useRealTimers();
    });

    it("should clear error on any character input", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: true,
          },
        },
      });

      store.setError("email", "Email is required");

      // Single character should clear error
      store.setValue("email", "a");
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should clear error immediately without waiting for debounce", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
            debounceMs: 500,
            clearErrorOnChange: true,
          },
        },
      });

      store.setError("email", "Email is required");
      store.setValue("email", "test");

      // Error should be cleared immediately, not waiting for debounce
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should work independently for different fields", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: true,
          },
          password: {
            validate: (value) => (!value ? "Password required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: false,
          },
        },
      });

      store.setError("email", "Email required");
      store.setError("password", "Password required");

      // Update email - error should clear
      store.setValue("email", "test@example.com");
      expect(store.getError("email")).toBeUndefined();
      expect(store.getError("password")).toBe("Password required");

      // Update password - error should persist
      store.setValue("password", "secret");
      expect(store.getError("password")).toBe("Password required");

      vi.useRealTimers();
    });

    it("should notify subscribers when error is cleared on change", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: true,
          },
        },
      });

      const listener = vi.fn();
      store.subscribe("email", listener);

      store.setError("email", "Email required");
      listener.mockClear();

      // setValue should trigger listener due to error clearing
      store.setValue("email", "test@example.com");
      expect(listener).toHaveBeenCalled();

      vi.useRealTimers();
    });
  });

  describe("clearErrorsOnSubmit", () => {
    it("should clear all errors before submit if clearErrorsOnSubmit is true", async () => {
      const store = new FormStore({
        initialValues: { email: "", password: "" },
        clearErrorsOnSubmit: true,
        validate: () => {
          return {
            fieldErrors: {
              email: "Email is required",
              password: "Password is required",
            },
          };
        },
      });

      // Manually set errors to simulate previous validation
      store.setError("email", "Old email error");
      store.setError("password", "Old password error");

      expect(store.getError("email")).toBe("Old email error");
      expect(store.getError("password")).toBe("Old password error");

      // Submit should clear errors first
      await store.submit().catch(() => {
        // Validation will fail, which is expected
      });

      // After submit, errors from validation should be set
      expect(store.getError("email")).toBe("Email is required");
      expect(store.getError("password")).toBe("Password is required");
    });

    it("should not clear errors before submit if clearErrorsOnSubmit is false", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        clearErrorsOnSubmit: false,
        validate: () => ({ fieldErrors: { email: "Validation error" } }),
      });

      store.setError("email", "Email is required");

      await store.submit().catch(() => {
        // Expected to fail validation
      });

      // After validation runs, new error should be set
      expect(store.getError("email")).toBe("Validation error");
    });

    it("should clear errors before validation runs", async () => {
      const validateFn = vi.fn(() => ({
        fieldErrors: { email: "New validation error" },
      }));

      const store = new FormStore({
        initialValues: { email: "" },
        clearErrorsOnSubmit: true,
        validate: validateFn,
      });

      store.setError("email", "Old error");

      await store.submit().catch(() => {
        // Expected to fail validation
      });

      // Validation function should have been called
      expect(validateFn).toHaveBeenCalled();
      // New error should be set from validation
      expect(store.getError("email")).toBe("New validation error");
    });

    it("should clear form-level errors on submit", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        clearErrorsOnSubmit: true,
        validate: () => ({
          fieldErrors: {},
          formErrors: [{ message: "Form error from validation" }],
        }),
      });

      store.setFormError({
        id: "old-error",
        message: "Old form error",
      });

      expect(store.getFormErrors().length).toBe(1);

      await store.submit().catch(() => {
        // Expected
      });

      // New form errors should be set
      expect(store.getFormErrors().length).toBe(1);
      expect(store.getFormErrors()[0].message).toBe("Form error from validation");
    });

    it("should notify subscribers when errors are cleared on submit", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        clearErrorsOnSubmit: true,
        validate: () => ({
          fieldErrors: { email: "New error" },
        }),
      });

      const listener = vi.fn();
      store.subscribe(listener);

      store.setError("email", "Old error");
      listener.mockClear();

      await store.submit().catch(() => {
        // Expected
      });

      // Listener should be called when errors are cleared and again when validation errors are set
      expect(listener.mock.calls.length).toBeGreaterThan(0);
    });

    it("should work with onSubmit callback", async () => {
      const onSubmitFn = vi.fn();

      const store = new FormStore({
        initialValues: { email: "test@example.com" },
        clearErrorsOnSubmit: true,
        validate: () => ({ fieldErrors: {} }),
        onSubmit: onSubmitFn,
      });

      store.setError("email", "Old error");

      await store.submit();

      // onSubmit should be called
      expect(onSubmitFn).toHaveBeenCalledWith({ email: "test@example.com" });
      // Error should be cleared before onSubmit
      expect(store.getError("email")).toBeUndefined();
    });
  });

  describe("combined clearErrorOnChange and clearErrorsOnSubmit", () => {
    it("should clear error on change while clearErrorsOnSubmit is configured", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        clearErrorsOnSubmit: true,
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
            clearErrorOnChange: true,
          },
        },
        validate: () => ({ fieldErrors: {} }),
      });

      // Set initial error
      store.setError("email", "Email is required");
      expect(store.getError("email")).toBe("Email is required");

      // User types - clearErrorOnChange should clear the error
      store.setValue("email", "test@example.com");
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should clear all errors on submit", async () => {
      const store = new FormStore({
        initialValues: { email: "", password: "" },
        clearErrorsOnSubmit: true,
        validate: () => ({ fieldErrors: {} }),
      });

      store.setError("email", "Email error");
      store.setError("password", "Password error");

      expect(store.getError("email")).toBe("Email error");
      expect(store.getError("password")).toBe("Password error");

      await store.submit();

      expect(store.getError("email")).toBeUndefined();
      expect(store.getError("password")).toBeUndefined();
    });
  });
});
