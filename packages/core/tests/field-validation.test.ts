/// <reference lib="dom" />
import { describe, it, expect, beforeEach, vi } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("Field-Level Validation", () => {
  describe("validateOnChange", () => {
    it("should validate field when value changes if validateOnChange is true", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: true,
          },
        },
      });

      expect(store.getError("email")).toBeUndefined();

      store.setValue("email", "test");
      await vi.runAllTimersAsync();

      expect(store.getError("email")).toBeUndefined();

      store.setValue("email", "");
      await vi.runAllTimersAsync();

      expect(store.getError("email")).toBe("Email is required");

      vi.useRealTimers();
    });

    it("should not validate if validateOnChange is false", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnChange: false,
          },
        },
      });

      store.setValue("email", "");
      vi.runAllTimers();

      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should use config default validateOnChange if field validator doesn't specify", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        validateOnChange: true,
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
          },
        },
      });

      store.setValue("email", "");
      await vi.runAllTimersAsync();

      expect(store.getError("email")).toBe("Required");

      vi.useRealTimers();
    });

    it("should override config default with field validator setting", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        validateOnChange: true,
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: false,
          },
        },
      });

      store.setValue("email", "");
      vi.runAllTimers();

      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should debounce validation on change", async () => {
      vi.useFakeTimers();

      const validator = vi.fn((value: string) => (!value ? "Required" : undefined));

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: validator,
            validateOnChange: true,
            debounceMs: 300,
          },
        },
      });

      store.setValue("email", "a");
      expect(validator).not.toHaveBeenCalled();

      store.setValue("email", "ab");
      expect(validator).not.toHaveBeenCalled();

      store.setValue("email", "abc");
      expect(validator).not.toHaveBeenCalled();

      vi.advanceTimersByTime(300);
      expect(validator).toHaveBeenCalledTimes(1);
      expect(validator).toHaveBeenCalledWith("abc");

      vi.useRealTimers();
    });

    it("should reset debounce timer on each change", async () => {
      vi.useFakeTimers();

      const validator = vi.fn((value: string) => (!value ? "Required" : undefined));

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: validator,
            validateOnChange: true,
            debounceMs: 300,
          },
        },
      });

      store.setValue("email", "a");
      vi.advanceTimersByTime(100);

      store.setValue("email", "ab");
      vi.advanceTimersByTime(100);

      store.setValue("email", "abc");
      vi.advanceTimersByTime(300);

      expect(validator).toHaveBeenCalledTimes(1);
      expect(validator).toHaveBeenCalledWith("abc");

      vi.useRealTimers();
    });

    it("should use field-level debounceMs over config default", async () => {
      vi.useFakeTimers();

      const validator = vi.fn((value: string) => undefined);

      const store = new FormStore({
        initialValues: { email: "" },
        debounceMs: 500,
        fieldValidators: {
          email: {
            validate: validator,
            validateOnChange: true,
            debounceMs: 100,
          },
        },
      });

      store.setValue("email", "test");
      vi.advanceTimersByTime(100);

      expect(validator).toHaveBeenCalledTimes(1);

      vi.useRealTimers();
    });

    it("should handle async validators on change", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { username: "" },
        fieldValidators: {
          username: {
            validate: async (value) => {
              await new Promise((resolve) => setTimeout(resolve, 50));
              return value === "taken" ? "Username already taken" : undefined;
            },
            validateOnChange: true,
            debounceMs: 0,
          },
        },
      });

      store.setValue("username", "taken");
      await vi.runAllTimersAsync();

      expect(store.getError("username")).toBe("Username already taken");

      store.setValue("username", "available");
      await vi.runAllTimersAsync();

      expect(store.getError("username")).toBeUndefined();

      vi.useRealTimers();
    });
  });

  describe("validateOnBlur", () => {
    it("should validate field when touched if validateOnBlur is true", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnBlur: true,
          },
        },
      });

      expect(store.getError("email")).toBeUndefined();

      store.setTouched("email", true);
      await Promise.resolve(); // Let microtasks settle

      expect(store.getError("email")).toBe("Email is required");
    });

    it("should not validate if validateOnBlur is false", () => {
      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email is required" : undefined),
            validateOnBlur: false,
          },
        },
      });

      store.setTouched("email", true);

      expect(store.getError("email")).toBeUndefined();
    });

    it("should use config default validateOnBlur if field validator doesn't specify", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        validateOnBlur: true,
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
          },
        },
      });

      store.setTouched("email", true);
      await Promise.resolve(); // Let microtasks settle

      expect(store.getError("email")).toBe("Required");
    });

    it("should override config default with field validator setting", () => {
      const store = new FormStore({
        initialValues: { email: "" },
        validateOnBlur: true,
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnBlur: false,
          },
        },
      });

      store.setTouched("email", true);

      expect(store.getError("email")).toBeUndefined();
    });

    it("should not validate on blur if field is being set to untouched", () => {
      const validator = vi.fn((value: string) => (!value ? "Required" : undefined));

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: validator,
            validateOnBlur: true,
          },
        },
      });

      store.setTouched("email", false);

      expect(validator).not.toHaveBeenCalled();
    });

    it("should handle async validators on blur", async () => {
      const store = new FormStore({
        initialValues: { username: "taken" },
        fieldValidators: {
          username: {
            validate: async (value) => {
              await new Promise((resolve) => setTimeout(resolve, 10));
              return value === "taken" ? "Username already taken" : undefined;
            },
            validateOnBlur: true,
          },
        },
      });

      store.setTouched("username", true);
      await new Promise((resolve) => setTimeout(resolve, 30));

      expect(store.getError("username")).toBe("Username already taken");
    });
  });

  describe("setFieldValidator", () => {
    it("should allow setting validator dynamically", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setFieldValidator("email", {
        validate: (value) => (!value ? "Required" : undefined),
        validateOnChange: true,
      });

      store.setValue("email", "");
      await vi.runAllTimersAsync();

      expect(store.getError("email")).toBe("Required");

      vi.useRealTimers();
    });

    it("should replace existing validator", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: true,
          },
        },
      });

      // Replace with a different validator
      store.setFieldValidator("email", {
        validate: (value) => {
          if (!value) return "Email is required";
          if (!value.includes("@")) return "Invalid email format";
          return undefined;
        },
        validateOnChange: true,
      });

      store.setValue("email", "test");
      await vi.runAllTimersAsync();

      expect(store.getError("email")).toBe("Invalid email format");

      vi.useRealTimers();
    });
  });

  describe("multiple field validators", () => {
    it("should validate multiple fields independently", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Email required" : undefined),
            validateOnChange: true,
          },
          password: {
            validate: (value) => (value && value.length < 8 ? "Min 8 characters" : undefined),
            validateOnChange: true,
          },
        },
      });

      store.setValue("email", "");
      await vi.runAllTimersAsync();
      expect(store.getError("email")).toBe("Email required");
      expect(store.getError("password")).toBeUndefined();

      store.setValue("password", "short");
      await vi.runAllTimersAsync();
      expect(store.getError("email")).toBe("Email required");
      expect(store.getError("password")).toBe("Min 8 characters");

      store.setValue("email", "test@example.com");
      await vi.runAllTimersAsync();
      expect(store.getError("email")).toBeUndefined();
      expect(store.getError("password")).toBe("Min 8 characters");

      vi.useRealTimers();
    });

    it("should handle different debounce times per field", async () => {
      vi.useFakeTimers();

      const emailValidator = vi.fn((value: string) => undefined);
      const passwordValidator = vi.fn((value: string) => undefined);

      const store = new FormStore({
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: emailValidator,
            validateOnChange: true,
            debounceMs: 100,
          },
          password: {
            validate: passwordValidator,
            validateOnChange: true,
            debounceMs: 500,
          },
        },
      });

      store.setValue("email", "test");
      store.setValue("password", "test");

      vi.advanceTimersByTime(100);
      expect(emailValidator).toHaveBeenCalledTimes(1);
      expect(passwordValidator).not.toHaveBeenCalled();

      vi.advanceTimersByTime(400);
      expect(emailValidator).toHaveBeenCalledTimes(1);
      expect(passwordValidator).toHaveBeenCalledTimes(1);

      vi.useRealTimers();
    });
  });

  describe("destroy and cleanup", () => {
    it("should clear debounce timers on destroy", async () => {
      vi.useFakeTimers();

      const validator = vi.fn((value: string) => undefined);

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: validator,
            validateOnChange: true,
            debounceMs: 300,
          },
        },
      });

      store.setValue("email", "test");
      expect(validator).not.toHaveBeenCalled();

      store.destroy();
      vi.advanceTimersByTime(300);

      expect(validator).not.toHaveBeenCalled();

      vi.useRealTimers();
    });
  });

  describe("error handling", () => {
    it("should handle validation errors gracefully", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: (value) => {
              throw new Error("Validation failed");
            },
            validateOnChange: true,
          },
        },
      });

      store.setValue("email", "test");
      vi.runAllTimers();

      // Should not crash, error is silently ignored
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });

    it("should handle async validation errors gracefully", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: async (value) => {
              throw new Error("Async validation failed");
            },
            validateOnChange: true,
            debounceMs: 0,
          },
        },
      });

      store.setValue("email", "test");
      vi.advanceTimersByTime(0);
      vi.advanceTimersByTime(10);

      // Should not crash
      expect(store.getError("email")).toBeUndefined();

      vi.useRealTimers();
    });
  });
});
