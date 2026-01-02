import { describe, it, expect, beforeEach } from "vitest";
import { FormStore } from "../src/store/form-store";
import { FormError, ValidatorResult } from "../src/store/types";

describe("Form-Level Errors", () => {
  let store: FormStore;

  beforeEach(() => {
    store = new FormStore({
      initialValues: {
        password: "",
        confirmPassword: "",
        email: "",
      },
    });
  });

  describe("setFormError", () => {
    it("should add a form-level error", () => {
      const error: FormError = {
        message: "Something went wrong",
        type: "server",
      };

      store.setFormError(error);
      const formErrors = store.getFormErrors();

      expect(formErrors).toHaveLength(1);
      expect(formErrors[0].message).toBe("Something went wrong");
      expect(formErrors[0].type).toBe("server");
    });

    it("should generate an ID if not provided", () => {
      const error: FormError = {
        message: "Error message",
      };

      store.setFormError(error);
      const formErrors = store.getFormErrors();

      expect(formErrors[0].id).toBeDefined();
      expect(typeof formErrors[0].id).toBe("string");
      expect(formErrors[0].id).toMatch(/^error_\d+_/);
    });

    it("should use provided ID if given", () => {
      const error: FormError = {
        id: "custom-error-id",
        message: "Error with custom ID",
      };

      store.setFormError(error);
      const formErrors = store.getFormErrors();

      expect(formErrors[0].id).toBe("custom-error-id");
    });

    it("should replace error with same ID", () => {
      const error1: FormError = {
        id: "duplicate",
        message: "First message",
      };

      const error2: FormError = {
        id: "duplicate",
        message: "Updated message",
      };

      store.setFormError(error1);
      expect(store.getFormErrors()).toHaveLength(1);
      expect(store.getFormErrors()[0].message).toBe("First message");

      store.setFormError(error2);
      expect(store.getFormErrors()).toHaveLength(1);
      expect(store.getFormErrors()[0].message).toBe("Updated message");
    });

    it("should allow multiple errors with different IDs", () => {
      const error1: FormError = {
        id: "error-1",
        message: "First error",
      };

      const error2: FormError = {
        id: "error-2",
        message: "Second error",
      };

      store.setFormError(error1);
      store.setFormError(error2);

      expect(store.getFormErrors()).toHaveLength(2);
    });

    it("should include fields in error if provided", () => {
      const error: FormError = {
        id: "password-mismatch",
        message: "Passwords do not match",
        fields: ["password", "confirmPassword"],
      };

      store.setFormError(error);
      const formErrors = store.getFormErrors();

      expect(formErrors[0].fields).toEqual(["password", "confirmPassword"]);
    });

    it("should include metadata if provided", () => {
      const error: FormError = {
        id: "rate-limit",
        message: "Too many requests",
        metadata: {
          retryAfter: 60,
          endpoint: "/api/register",
        },
      };

      store.setFormError(error);
      const formErrors = store.getFormErrors();

      expect(formErrors[0].metadata).toEqual({
        retryAfter: 60,
        endpoint: "/api/register",
      });
    });

    it("should notify subscribers when error is added", () => {
      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      const error: FormError = {
        message: "Test error",
      };

      store.setFormError(error);

      expect(callCount).toBeGreaterThanOrEqual(1);
    });

    it("should notify global subscribers when error is added", () => {
      let callCount = 0;
      store.subscribe(() => {
        callCount++;
      });

      const error: FormError = {
        message: "Test error",
      };

      store.setFormError(error);

      expect(callCount).toBe(1);
    });
  });

  describe("removeFormError", () => {
    it("should remove error by ID", () => {
      const error: FormError = {
        id: "error-to-remove",
        message: "This will be removed",
      };

      store.setFormError(error);
      expect(store.getFormErrors()).toHaveLength(1);

      store.removeFormError("error-to-remove");
      expect(store.getFormErrors()).toHaveLength(0);
    });

    it("should not notify if error ID does not exist", () => {
      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      store.removeFormError("non-existent");
      expect(callCount).toBe(0);
    });

    it("should remove only the specified error", () => {
      store.setFormError({ id: "error-1", message: "First" });
      store.setFormError({ id: "error-2", message: "Second" });
      store.setFormError({ id: "error-3", message: "Third" });

      store.removeFormError("error-2");

      const remaining = store.getFormErrors();
      expect(remaining).toHaveLength(2);
      expect(remaining.map((e) => e.id)).toEqual(["error-1", "error-3"]);
    });

    it("should notify subscribers when error is removed", () => {
      store.setFormError({ id: "test", message: "Test" });

      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      store.removeFormError("test");

      expect(callCount).toBe(1);
    });

    it("should not notify if error did not exist", () => {
      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      store.removeFormError("non-existent");

      expect(callCount).toBe(0); // No notification when error didn't exist
    });
  });

  describe("clearFormErrors", () => {
    it("should remove all form errors", () => {
      store.setFormError({ id: "error-1", message: "First" });
      store.setFormError({ id: "error-2", message: "Second" });
      store.setFormError({ id: "error-3", message: "Third" });

      expect(store.getFormErrors()).toHaveLength(3);

      store.clearFormErrors();

      expect(store.getFormErrors()).toHaveLength(0);
    });

    it("should notify subscribers when errors are cleared", () => {
      store.setFormError({ id: "test", message: "Test" });

      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      store.clearFormErrors();

      expect(callCount).toBe(1);
    });

    it("should not notify if no errors to clear", () => {
      let callCount = 0;
      store.subscribe("formErrors", () => {
        callCount++;
      });

      store.clearFormErrors();

      expect(callCount).toBe(0); // No notification when already empty
    });
  });

  describe("getFormErrors", () => {
    it("should return empty array initially", () => {
      expect(store.getFormErrors()).toEqual([]);
    });

    it("should return all form errors", () => {
      const error1: FormError = { id: "1", message: "Error 1" };
      const error2: FormError = { id: "2", message: "Error 2" };

      store.setFormError(error1);
      store.setFormError(error2);

      const errors = store.getFormErrors();

      expect(errors).toHaveLength(2);
      expect(errors[0].message).toBe("Error 1");
      expect(errors[1].message).toBe("Error 2");
    });

    it("should return errors from getState", () => {
      const error: FormError = {
        id: "test",
        message: "Test error",
        type: "validation",
      };

      store.setFormError(error);

      const state = store.getState();
      expect(state.formErrors).toHaveLength(1);
      expect(state.formErrors[0]).toEqual(error);
    });
  });

  describe("Validation with form errors", () => {
    beforeEach(() => {
      store = new FormStore({
        initialValues: {
          password: "",
          confirmPassword: "",
          email: "",
        },
        validate: (values): ValidatorResult => {
          const fieldErrors: Record<string, string> = {};
          const formErrors: FormError[] = [];

          if (!values.password) {
            fieldErrors.password = "Password is required";
          }

          if (!values.confirmPassword) {
            fieldErrors.confirmPassword = "Please confirm password";
          }

          if (
            values.password &&
            values.confirmPassword &&
            values.password !== values.confirmPassword
          ) {
            formErrors.push({
              id: "password-mismatch",
              message: "Passwords do not match",
              type: "validation",
              fields: ["password", "confirmPassword"],
            });
          }

          return {
            fieldErrors,
            formErrors,
          };
        },
      });
    });

    it("should populate formErrors from validator", async () => {
      store.setValue("password", "Test123!");
      store.setValue("confirmPassword", "Test456!");

      await store.validate();

      const state = store.getState();
      expect(state.formErrors).toHaveLength(1);
      expect(state.formErrors[0].id).toBe("password-mismatch");
    });

    it("should clear formErrors when validation passes", async () => {
      store.setValue("password", "Test123!");
      store.setValue("confirmPassword", "Test456!");

      await store.validate();
      expect(store.getFormErrors()).toHaveLength(1);

      store.setValue("confirmPassword", "Test123!");
      await store.validate();

      expect(store.getFormErrors()).toHaveLength(0);
    });

    it("should handle legacy validation format", async () => {
      const legacyStore = new FormStore({
        initialValues: { email: "" },
        validate: (values) => ({
          email: !values.email ? "Email is required" : "",
        }),
      });

      const isValid = await legacyStore.validate();
      expect(isValid).toBe(false);
      expect(legacyStore.getError("email")).toBe("Email is required");
    });

    it("should support both fieldErrors and formErrors simultaneously", async () => {
      store.setValue("password", "Test123!");

      await store.validate();

      let state = store.getState();
      expect(Object.keys(state.errors)).toContain("confirmPassword");
      expect(state.formErrors).toHaveLength(0);

      store.setValue("confirmPassword", "Different!");
      await store.validate();

      state = store.getState();
      expect(state.errors).toEqual({}); // All field errors resolved
      expect(store.getFormErrors()).toHaveLength(1); // But form-level error exists
    });
  });

  describe("reset clears form errors", () => {
    it("should clear form errors on reset", () => {
      store.setFormError({ id: "error-1", message: "Error 1" });
      store.setFormError({ id: "error-2", message: "Error 2" });

      expect(store.getFormErrors()).toHaveLength(2);

      store.reset();

      expect(store.getFormErrors()).toHaveLength(0);
    });
  });

  describe("Form error types and classification", () => {
    it("should support validation error type", () => {
      const error: FormError = {
        message: "Invalid input",
        type: "validation",
      };

      store.setFormError(error);
      expect(store.getFormErrors()[0].type).toBe("validation");
    });

    it("should support async error type", () => {
      const error: FormError = {
        message: "Username already taken",
        type: "async",
      };

      store.setFormError(error);
      expect(store.getFormErrors()[0].type).toBe("async");
    });

    it("should support server error type", () => {
      const error: FormError = {
        message: "Internal server error",
        type: "server",
      };

      store.setFormError(error);
      expect(store.getFormErrors()[0].type).toBe("server");
    });

    it("should support custom error type", () => {
      const error: FormError = {
        message: "Custom error",
        type: "custom",
      };

      store.setFormError(error);
      expect(store.getFormErrors()[0].type).toBe("custom");
    });
  });

  describe("Form errors state in getState", () => {
    it("should include formErrors in state", () => {
      const error: FormError = {
        id: "test",
        message: "Test error",
      };

      store.setFormError(error);

      const state = store.getState();
      expect(state.formErrors).toBeDefined();
      expect(state.formErrors).toHaveLength(1);
      expect(state.formErrors[0]).toEqual(error);
    });

    it("should initialize formErrors as empty array", () => {
      const state = store.getState();
      expect(state.formErrors).toBeDefined();
      expect(Array.isArray(state.formErrors)).toBe(true);
      expect(state.formErrors).toHaveLength(0);
    });
  });

  describe("Form errors with fields reference", () => {
    it("should track which fields an error affects", () => {
      const error: FormError = {
        id: "password-mismatch",
        message: "Passwords do not match",
        fields: ["password", "confirmPassword"],
      };

      store.setFormError(error);

      const errors = store.getFormErrors();
      expect(errors[0].fields).toEqual(["password", "confirmPassword"]);
    });

    it("should allow partial field references", () => {
      const error1: FormError = {
        id: "error-1",
        message: "Error affecting one field",
        fields: ["email"],
      };

      const error2: FormError = {
        id: "error-2",
        message: "Error affecting multiple fields",
        fields: ["password", "confirmPassword"],
      };

      store.setFormError(error1);
      store.setFormError(error2);

      const errors = store.getFormErrors();
      expect(errors[0].fields).toHaveLength(1);
      expect(errors[1].fields).toHaveLength(2);
    });
  });
});
