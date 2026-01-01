/// <reference lib="dom" />
import { describe, it, expect, beforeEach } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("FormStore", () => {
  describe("initialization", () => {
    it("should initialize with provided values", () => {
      const store = new FormStore({
        initialValues: {
          username: "",
          email: "",
        },
      });

      const state = store.getState();
      expect(state.values).toEqual({ username: "", email: "" });
      expect(state.errors).toEqual({});
      expect(state.touched).toEqual({});
      expect(state.isSubmitting).toBe(false);
      expect(state.submitCount).toBe(0);
    });

    it("should handle nested initial values", () => {
      const store = new FormStore({
        initialValues: {
          user: {
            profile: {
              firstName: "John",
              lastName: "Doe",
            },
          },
        },
      });

      expect(store.getValue("user.profile.firstName")).toBe("John");
      expect(store.getValue("user.profile.lastName")).toBe("Doe");
    });
  });

  describe("setValue", () => {
    let store: FormStore;

    beforeEach(() => {
      store = new FormStore({
        initialValues: {
          username: "",
          email: "",
          profile: {
            firstName: "",
            lastName: "",
          },
        },
      });
    });

    it("should set a simple value", () => {
      store.setValue("username", "johndoe");
      expect(store.getValue("username")).toBe("johndoe");
    });

    it("should set nested values", () => {
      store.setValue("profile.firstName", "John");
      store.setValue("profile.lastName", "Doe");

      expect(store.getValue("profile.firstName")).toBe("John");
      expect(store.getValue("profile.lastName")).toBe("Doe");
    });

    it("should maintain immutability", () => {
      const initialState = store.getState();
      store.setValue("username", "johndoe");
      const newState = store.getState();

      expect(initialState).not.toBe(newState);
      expect(initialState.values).not.toBe(newState.values);
    });
  });

  describe("setValues", () => {
    it("should set multiple values at once", () => {
      const store = new FormStore({
        initialValues: {
          username: "",
          email: "",
          age: 0,
        },
      });

      store.setValues({
        username: "johndoe",
        email: "john@example.com",
      });

      expect(store.getValue("username")).toBe("johndoe");
      expect(store.getValue("email")).toBe("john@example.com");
      expect(store.getValue("age")).toBe(0);
    });
  });

  describe("subscriptions", () => {
    it("should notify global subscribers on any change", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      let callCount = 0;
      store.subscribe(() => {
        callCount++;
      });

      store.setValue("username", "johndoe");
      expect(callCount).toBe(1);

      store.setValue("username", "janedoe");
      expect(callCount).toBe(2);
    });

    it("should notify path-specific subscribers", () => {
      const store = new FormStore({
        initialValues: {
          username: "",
          email: "",
        },
      });

      let usernameCallCount = 0;
      let emailCallCount = 0;

      store.subscribe("username", () => {
        usernameCallCount++;
      });

      store.subscribe("email", () => {
        emailCallCount++;
      });

      store.setValue("username", "johndoe");
      expect(usernameCallCount).toBe(1);
      expect(emailCallCount).toBe(0);

      store.setValue("email", "john@example.com");
      expect(usernameCallCount).toBe(1);
      expect(emailCallCount).toBe(1);
    });

    it("should notify parent paths of child changes", () => {
      const store = new FormStore({
        initialValues: {
          profile: {
            firstName: "",
            lastName: "",
          },
        },
      });

      let profileCallCount = 0;
      store.subscribe("profile", () => {
        profileCallCount++;
      });

      store.setValue("profile.firstName", "John");
      expect(profileCallCount).toBe(1);

      store.setValue("profile.lastName", "Doe");
      expect(profileCallCount).toBe(2);
    });

    it("should allow unsubscribing", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      let callCount = 0;
      const subscription = store.subscribe("username", () => {
        callCount++;
      });

      store.setValue("username", "johndoe");
      expect(callCount).toBe(1);

      subscription.unsubscribe();

      store.setValue("username", "janedoe");
      expect(callCount).toBe(1);
    });
  });

  describe("errors", () => {
    it("should set and get errors", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setError("email", "Email is required");
      expect(store.getError("email")).toBe("Email is required");
    });

    it("should clear errors", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setError("email", "Email is required");
      expect(store.getError("email")).toBe("Email is required");

      store.setError("email", undefined);
      expect(store.getError("email")).toBeUndefined();
    });

    it("should track form validity", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      expect(store.isValid()).toBe(true);

      store.setError("email", "Email is required");
      expect(store.isValid()).toBe(false);

      store.setError("email", undefined);
      expect(store.isValid()).toBe(true);
    });
  });

  describe("touched", () => {
    it("should set and get touched state", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      expect(store.getTouched("email")).toBe(false);

      store.setTouched("email", true);
      expect(store.getTouched("email")).toBe(true);
    });

    it("should clear touched state", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setTouched("email", true);
      expect(store.getTouched("email")).toBe(true);

      store.setTouched("email", false);
      expect(store.getTouched("email")).toBe(false);
    });
  });

  describe("reset", () => {
    it("should reset to initial values", () => {
      const store = new FormStore({
        initialValues: {
          username: "",
          email: "",
        },
      });

      store.setValue("username", "johndoe");
      store.setValue("email", "john@example.com");
      store.setError("email", "Invalid email");
      store.setTouched("email", true);

      store.reset();

      expect(store.getValue("username")).toBe("");
      expect(store.getValue("email")).toBe("");
      expect(store.getError("email")).toBeUndefined();
      expect(store.getTouched("email")).toBe(false);
    });

    it("should preserve submit count on reset", () => {
      const store = new FormStore({
        initialValues: { username: "" },
        onSubmit: async () => {},
      });

      const initialSubmitCount = store.getState().submitCount;
      store.reset();

      expect(store.getState().submitCount).toBe(initialSubmitCount);
    });
  });

  describe("validation", () => {
    it("should validate with sync validator", async () => {
      const store = new FormStore({
        initialValues: {
          email: "",
          password: "",
        },
        validate: (values) => {
          const errors: Record<string, string> = {};
          if (!values.email) {
            errors.email = "Email is required";
          }
          if (values.password && values.password.length < 6) {
            errors.password = "Password must be at least 6 characters";
          }
          return errors;
        },
      });

      const isValid = await store.validate();
      expect(isValid).toBe(false);
      expect(store.getError("email")).toBe("Email is required");
    });

    it("should validate with async validator", async () => {
      const store = new FormStore({
        initialValues: { username: "" },
        validate: async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 10));
          const errors: Record<string, string> = {};
          if (!values.username) {
            errors.username = "Username is required";
          }
          return errors;
        },
      });

      const isValid = await store.validate();
      expect(isValid).toBe(false);
      expect(store.getError("username")).toBe("Username is required");
    });

    it("should validate a specific field", async () => {
      const store = new FormStore({
        initialValues: {
          email: "",
          password: "",
        },
        validate: (values) => {
          const errors: Record<string, string> = {};
          if (!values.email) {
            errors.email = "Email is required";
          }
          if (!values.password) {
            errors.password = "Password is required";
          }
          return errors;
        },
      });

      await store.validateField("email");
      expect(store.getError("email")).toBe("Email is required");
      expect(store.getError("password")).toBeUndefined();
    });
  });

  describe("submit", () => {
    it("should call onSubmit when valid", async () => {
      let submittedValues = null;
      const store = new FormStore({
        initialValues: { username: "johndoe" },
        onSubmit: async (values) => {
          submittedValues = values;
        },
      });

      await store.submit();
      expect(submittedValues).toEqual({ username: "johndoe" });
    });

    it("should not call onSubmit when invalid", async () => {
      let submitCalled = false;
      const store = new FormStore({
        initialValues: { email: "" },
        validate: (values): Record<string, string> => {
          const errors: Record<string, string> = {};
          if (!values.email) {
            errors.email = "Email is required";
          }
          return errors;
        },
        onSubmit: async () => {
          submitCalled = true;
        },
      });

      await expect(store.submit()).rejects.toThrow("Form validation failed");
      expect(submitCalled).toBe(false);
    });

    it("should set isSubmitting during submission", async () => {
      const store = new FormStore({
        initialValues: { username: "" },
        onSubmit: async () => {
          await new Promise((resolve) => setTimeout(resolve, 10));
        },
      });

      const submitPromise = store.submit();
      expect(store.getState().isSubmitting).toBe(true);

      await submitPromise;
      expect(store.getState().isSubmitting).toBe(false);
    });

    it("should increment submit count", async () => {
      const store = new FormStore({
        initialValues: { username: "" },
        onSubmit: async () => {},
      });

      const initialCount = store.getState().submitCount;
      await store.submit();

      expect(store.getState().submitCount).toBe(initialCount + 1);
    });
  });

  describe("isDirty", () => {
    it("should return false when values match initial", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      expect(store.isDirty()).toBe(false);
    });

    it("should return true when values differ from initial", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      store.setValue("username", "johndoe");
      expect(store.isDirty()).toBe(true);
    });

    it("should return false after reset", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      store.setValue("username", "johndoe");
      expect(store.isDirty()).toBe(true);

      store.reset();
      expect(store.isDirty()).toBe(false);
    });
  });

  describe("getFieldMeta", () => {
    it("should return field metadata", () => {
      const store = new FormStore({
        initialValues: { email: "john@example.com" },
      });

      store.setError("email", "Invalid email");
      store.setTouched("email", true);

      const meta = store.getFieldMeta("email");
      expect(meta).toEqual({
        value: "john@example.com",
        error: "Invalid email",
        touched: true,
      });
    });
  });

  describe("array paths", () => {
    it("should handle array notation", () => {
      const store = new FormStore({
        initialValues: {
          items: ["", "", ""],
        },
      });

      store.setValue("items[0]", "First");
      store.setValue("items[1]", "Second");

      expect(store.getValue("items[0]")).toBe("First");
      expect(store.getValue("items[1]")).toBe("Second");
    });

    it("should handle nested array paths", () => {
      const store = new FormStore({
        initialValues: {
          users: [{ name: "", email: "" }],
        },
      });

      store.setValue("users[0].name", "John");
      store.setValue("users[0].email", "john@example.com");

      expect(store.getValue("users[0].name")).toBe("John");
      expect(store.getValue("users[0].email")).toBe("john@example.com");
    });
  });

  describe("destroy", () => {
    it("should clean up subscriptions", () => {
      const store = new FormStore({
        initialValues: { username: "" },
      });

      let callCount = 0;
      store.subscribe(() => {
        callCount++;
      });

      store.setValue("username", "johndoe");
      expect(callCount).toBe(1);

      store.destroy();

      store.setValue("username", "janedoe");
      expect(callCount).toBe(1);
    });
  });
});
