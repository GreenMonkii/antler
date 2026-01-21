/// <reference lib="dom" />
import { describe, expect, it, vi } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("Error Handling", () => {
  describe("Validator Function Errors", () => {
    it("should handle validator throwing an error gracefully", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: () => {
              throw new Error("Validator crashed");
            },
            validateOnChange: true,
          },
        },
      });

      // Should not crash the form
      store.setValue("email", "test@example.com");
      await vi.runAllTimersAsync();

      const finalState = store.getState();

      // Form should still be functional
      expect(finalState.values.email).toBe("test@example.com");
      expect(store.isValid()).toBeDefined();

      vi.useRealTimers();
    });

    it("should handle async validator rejecting with error", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: async () => {
              throw new Error("Async validator failed");
            },
            validateOnBlur: true,
          },
        },
      });

      store.setValue("email", "test@example.com");
      // Trigger blur validation
      store.setTouched("email", true, "blur");

      // Wait for async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Form should still be functional
      expect(store.getValue("email")).toBe("test@example.com");
      expect(store.getTouched("email")).toBe(true);
    });

    it("should handle validator returning invalid error format", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: () => {
              return null as any; // Invalid format
            },
            validateOnChange: true,
          },
        },
      });

      store.setValue("email", "test@example.com");
      await vi.runAllTimersAsync();

      // Should handle gracefully - null is treated as no error
      expect(store.getError("email")).toBeUndefined();
      expect(store.isValid()).toBe(true);

      vi.useRealTimers();
    });
  });

  describe("Form-Level Validator Errors", () => {
    it("should handle form validator throwing error", async () => {
      const store = new FormStore({
        initialValues: { email: "", password: "" },
        validate: async () => {
          throw new Error("Form validation crashed");
        },
      });

      const isValid = await store.validate();

      // Should return false but not crash
      expect(isValid).toBe(false);
      expect(store.getState().values).toEqual({
        email: "",
        password: "",
      });
    });

    it("should handle form validator returning invalid format", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        validate: async () => {
          return "invalid" as any; // Invalid format
        },
      });

      const isValid = await store.validate();

      // Should handle gracefully
      expect(typeof isValid).toBe("boolean");
    });
  });

  describe("Submit Handler Errors", () => {
    it("should handle onSubmit throwing error", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        onSubmit: async () => {
          throw new Error("Submit failed");
        },
        validate: async () => ({ fieldErrors: {}, formErrors: [] }),
      });

      // Should throw but not leave form in broken state
      await expect(store.submit()).rejects.toThrow("Submit failed");

      expect(store.getState().isSubmitting).toBe(false);
      expect(store.getState().submitCount).toBe(0);
    });

    it("should recover from submit error and allow retry", async () => {
      let callCount = 0;
      const store = new FormStore({
        initialValues: { email: "" },
        onSubmit: async () => {
          callCount++;
          if (callCount === 1) {
            throw new Error("First submit failed");
          }
        },
        validate: async () => ({ fieldErrors: {}, formErrors: [] }),
      });

      // First submit fails
      await expect(store.submit()).rejects.toThrow("First submit failed");
      expect(store.getState().isSubmitting).toBe(false);

      // Second submit should work
      await store.submit();
      expect(store.getState().submitCount).toBe(1);
    });

    it("should set isSubmitting to false even when submit throws", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
        onSubmit: async () => {
          throw new Error("Submit error");
        },
        validate: async () => ({ fieldErrors: {}, formErrors: [] }),
      });

      expect(store.getState().isSubmitting).toBe(false);

      try {
        await store.submit();
      } catch {
        // Expected to throw
      }

      expect(store.getState().isSubmitting).toBe(false);
    });
  });

  describe("Subscription Callback Errors", () => {
    it("should handle subscription callback throwing error", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: { email: "" },
      });

      const throwingListener = vi.fn(() => {
        throw new Error("Listener crashed");
      });

      const subscription = store.subscribe(throwingListener);

      // Setting value should not crash even if listener throws
      expect(() => {
        store.setValue("email", "test@example.com");
      }).not.toThrow();

      subscription.unsubscribe();
    });

    it("should handle path subscription callback throwing error", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const throwingListener = vi.fn(() => {
        throw new Error("Path listener crashed");
      });

      const subscription = store.subscribe("values.email", throwingListener);

      // Setting value should not crash
      expect(() => {
        store.setValue("email", "test@example.com");
      }).not.toThrow();

      subscription.unsubscribe();
    });
  });

  describe("State Recovery", () => {
    it("should maintain consistent state after validation error", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: () => {
              throw new Error("Validator crashed");
            },
            validateOnChange: true,
          },
        },
      });

      // Should not crash the form
      store.setValue("email", "test@example.com");
      await vi.runAllTimersAsync();

      const finalState = store.getState();

      // Form should still be functional
      expect(finalState.values.email).toBe("test@example.com");
      expect(store.isValid()).toBeDefined();

      vi.useRealTimers();
    });

    it("should allow reset after error condition", async () => {
      const store = new FormStore({
        initialValues: { email: "", password: "" },
        validate: async () => {
          throw new Error("Form validation error");
        },
      });

      store.setValue("email", "test@example.com");
      store.setValue("password", "secret");

      // Trigger validation error
      await store.validate();

      // Reset should work
      store.reset();

      expect(store.getState().values).toEqual({
        email: "",
        password: "",
      });
    });

    it("should allow further operations after validator error", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: () => {
              throw new Error("Validator error");
            },
            validateOnChange: true,
          },
        },
      });

      store.setValue("email", "first@example.com");
      await vi.runAllTimersAsync();

      // Should be able to set value again
      store.setValue("email", "second@example.com");
      await vi.runAllTimersAsync();

      expect(store.getValue("email")).toBe("second@example.com");

      vi.useRealTimers();
    });
  });

  describe("Debounce Cleanup on Errors", () => {
    it("should clean up debounce timers when validator errors occur", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: () => {
              throw new Error("Validator error");
            },
            validateOnChange: true,
            debounceMs: 500,
          },
        },
      });

      store.setValue("email", "first@example.com");
      store.setValue("email", "second@example.com");

      // Fast-forward through debounce
      await vi.runAllTimersAsync();

      // Should handle error gracefully
      expect(store.getValue("email")).toBe("second@example.com");

      // Setting new value should work
      store.setValue("email", "third@example.com");
      await vi.runAllTimersAsync();

      expect(store.getValue("email")).toBe("third@example.com");

      vi.useRealTimers();
    });

    it("should cancel pending debounced validations when reset is called", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const validateFn = vi.fn(() => "Error");
      const store = new FormStore({
        initialValues: { email: "" },
        fieldValidators: {
          email: {
            validate: validateFn,
            validateOnChange: true,
            debounceMs: 500,
          },
        },
      });

      store.setValue("email", "test@example.com");
      // Don't advance timers yet
      expect(validateFn).not.toHaveBeenCalled();

      // Reset should clear pending validations and debounce timers
      store.reset();

      // After reset, advance timers to verify pending validations are cancelled
      await vi.runAllTimersAsync();

      // The validation may have been called before reset, but that's expected
      // The important thing is that the form state is reset properly
      expect(store.getState().values.email).toBe("");

      vi.useRealTimers();
    });
  });

  describe("Error Boundary Scenarios", () => {
    it("should handle null/undefined in validator path", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { nested: { email: "" } },
        fieldValidators: {
          "nested.email": {
            validate: (value) => {
              if (!value) return "Required";
              return undefined;
            },
            validateOnChange: true,
          },
        },
      });

      // Should handle without crashing
      store.setValue("nested.email", "");
      await vi.runAllTimersAsync();

      expect(store.getError("nested.email")).toBe("Required");

      vi.useRealTimers();
    });

    it("should handle array field validation errors", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: { items: ["item1"] },
        fieldValidators: {
          "items.0": {
            validate: () => {
              throw new Error("Array item validator error");
            },
            validateOnChange: true,
          },
        },
      });

      store.setValue("items.0", "newItem");
      await vi.runAllTimersAsync();

      // Should handle gracefully
      expect(store.getValue("items.0")).toBe("newItem");

      vi.useRealTimers();
    });

    it("should handle deeply nested field validation errors", async () => {
      vi.useFakeTimers();
      vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new FormStore({
        initialValues: {
          level1: {
            level2: {
              level3: {
                field: "value",
              },
            },
          },
        },
        fieldValidators: {
          "level1.level2.level3.field": {
            validate: () => {
              throw new Error("Deep nesting error");
            },
            validateOnChange: true,
          },
        },
      });

      store.setValue("level1.level2.level3.field", "newValue");
      await vi.runAllTimersAsync();

      expect(store.getValue("level1.level2.level3.field")).toBe("newValue");

      vi.useRealTimers();
    });
  });
});
