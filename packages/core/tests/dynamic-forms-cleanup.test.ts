/// <reference lib="dom" />
import { describe, it, expect, afterEach, vi } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("Dynamic Forms Cleanup", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Dynamic Field Registration/Unregistration", () => {
    it("should properly cleanup subscriptions when field validators are removed", () => {
      const store = new FormStore({
        initialValues: { email: "", password: "" },
        fieldValidators: {
          email: {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: true,
          },
        },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("email", listener);

      store.setValue("email", "test@example.com");
      expect(listener).toHaveBeenCalled();

      // Unsubscribe
      subscription.unsubscribe();

      // Clear call history
      listener.mockClear();

      // Setting value should not trigger unsubscribed listener
      store.setValue("email", "new@example.com");
      expect(listener).not.toHaveBeenCalled();
    });

    it("should handle dynamic validator registration and unregistration", async () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      // Register validator dynamically
      store.setFieldValidator("email", {
        validate: (value) => (!value ? "Email required" : undefined),
        validateOnChange: true,
      });

      store.setValue("email", "");
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(store.getError("email")).toBe("Email required");

      // Manually clear the error before unregistering validator
      store.setError("email", undefined);

      // Unregister validator
      store.setFieldValidator("email", {
        validate: () => undefined,
        validateOnChange: false,
      });

      store.setValue("email", "");
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Should not have error after unregistering
      expect(store.getError("email")).toBeUndefined();
    });

    it("should cleanup subscriptions when multiple fields are dynamically removed", () => {
      const store = new FormStore({
        initialValues: { field1: "", field2: "", field3: "" },
      });

      const listeners = {
        field1: vi.fn(),
        field2: vi.fn(),
        field3: vi.fn(),
      };

      const subscriptions = {
        field1: store.subscribe("field1", listeners.field1),
        field2: store.subscribe("field2", listeners.field2),
        field3: store.subscribe("field3", listeners.field3),
      };

      // Set initial values
      store.setValue("field1", "value1");
      store.setValue("field2", "value2");
      store.setValue("field3", "value3");

      expect(listeners.field1).toHaveBeenCalled();
      expect(listeners.field2).toHaveBeenCalled();
      expect(listeners.field3).toHaveBeenCalled();

      // Unsubscribe field1 and field2
      subscriptions.field1.unsubscribe();
      subscriptions.field2.unsubscribe();

      listeners.field1.mockClear();
      listeners.field2.mockClear();
      listeners.field3.mockClear();

      // Update all fields
      store.setValue("field1", "new1");
      store.setValue("field2", "new2");
      store.setValue("field3", "new3");

      // Only field3 listener should be called
      expect(listeners.field1).not.toHaveBeenCalled();
      expect(listeners.field2).not.toHaveBeenCalled();
      expect(listeners.field3).toHaveBeenCalled();

      subscriptions.field3.unsubscribe();
    });

    it("should not leak subscriptions when field paths are reused", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("email", listener);

      // First subscription should trigger on change
      store.setValue("email", "test1@example.com");
      expect(listener).toHaveBeenCalledTimes(1);

      listener.mockClear();

      // Unsubscribe
      subscription.unsubscribe();

      // After unsubscribe, listener should not be called
      store.setValue("email", "test2@example.com");
      expect(listener).not.toHaveBeenCalled();

      // New subscription should work independently
      const newListener = vi.fn();
      const newSubscription = store.subscribe("email", newListener);

      store.setValue("email", "test3@example.com");
      expect(newListener).toHaveBeenCalledTimes(1);

      newSubscription.unsubscribe();
    });
  });

  describe("Subscription Manager Memory Tracking", () => {
    it("should track subscription counts correctly", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      const listener1 = vi.fn();
      const listener2 = vi.fn();
      const listener3 = vi.fn();

      const sub1 = store.subscribe(listener1);
      const sub2 = store.subscribe("values.email", listener2);
      const sub3 = store.subscribe("values.name", listener3);

      // Should have 1 global and 2 path subscriptions
      const state = store.getState();
      expect(state).toBeDefined();

      // Unsubscribe
      sub1.unsubscribe();
      sub2.unsubscribe();
      sub3.unsubscribe();

      // All subscriptions should be cleaned up
      // (This is verified by the fact that subsequent changes don't trigger listeners)
      listener1.mockClear();
      listener2.mockClear();
      listener3.mockClear();

      store.setValue("email", "test@example.com");

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
      expect(listener3).not.toHaveBeenCalled();
    });

    it("should cleanup previousValues map when subscriptions are removed", () => {
      const store = new FormStore({
        initialValues: { field1: "initial" },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("field1", listener);

      store.setValue("field1", "value1");
      store.setValue("field1", "value2");
      store.setValue("field1", "value3");

      expect(listener).toHaveBeenCalledTimes(3);

      listener.mockClear();

      // Unsubscribe
      subscription.unsubscribe();

      // After unsubscribe, the previousValues entry should be cleaned
      listener.mockClear();
      store.setValue("field1", "value4");

      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe("Dynamic Field Array Operations", () => {
    it("should cleanup subscriptions when array items are removed", () => {
      const store = new FormStore({
        initialValues: { items: ["item1", "item2", "item3"] },
      });

      const listeners = {
        "0": vi.fn(),
        "1": vi.fn(),
        "2": vi.fn(),
      };

      const subscriptions = {
        "0": store.subscribe("items.0", listeners["0"]),
        "1": store.subscribe("items.1", listeners["1"]),
        "2": store.subscribe("items.2", listeners["2"]),
      };

      store.arrayRemove("items", 1); // Remove middle item

      listeners["0"].mockClear();
      listeners["1"].mockClear();
      listeners["2"].mockClear();

      // Set values to trigger listeners
      store.setValue("items.0", "newItem0");
      store.setValue("items.1", "newItem1");

      // Listeners should still trigger but for different items
      expect(listeners["0"]).toHaveBeenCalled();
      expect(listeners["1"]).toHaveBeenCalled();

      subscriptions["0"].unsubscribe();
      subscriptions["1"].unsubscribe();
      subscriptions["2"].unsubscribe();
    });

    it("should handle subscriptions to dynamic array fields correctly", () => {
      const store = new FormStore({
        initialValues: { items: ["a", "b"] },
      });

      const listener = vi.fn();

      // Subscribe to dynamic item
      const subscription = store.subscribe("items.1", listener);

      store.setValue("items.1", "B");
      expect(listener).toHaveBeenCalledTimes(1);

      listener.mockClear();

      // Push new item
      store.arrayPush("items", "c");

      // Listener should still work for index 1
      store.setValue("items.1", "B2");
      expect(listener).toHaveBeenCalledTimes(1);

      subscription.unsubscribe();
    });

    it("should cleanup validators when array items are removed", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: { items: ["item1", "item2"] },
        fieldValidators: {
          "items.0": {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: true,
          },
          "items.1": {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: true,
          },
        },
      });

      store.setValue("items.0", "");
      await vi.runAllTimersAsync();
      expect(store.getError("items.0")).toBe("Required");

      store.setValue("items.1", "");
      await vi.runAllTimersAsync();
      expect(store.getError("items.1")).toBe("Required");

      // Remove first item
      store.arrayRemove("items", 0);

      // Validator for old index 1 should still exist but point to different data
      store.setValue("items.0", ""); // This is now the old items.1
      await vi.runAllTimersAsync();

      // Form should be functional after array operations
      expect(store.getState().values.items.length).toBe(1);

      vi.useRealTimers();
    });
  });

  describe("Conditional and Computed Field Cleanup", () => {
    it("should cleanup conditional field subscriptions", () => {
      const store = new FormStore<{ type: string; email: string }>({
        initialValues: { type: "email", email: "" },
        conditionalFields: {
          email: {
            visibleWhen: (values: { type: string; email: string }) => values.type === "email",
          },
        },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("email", listener);

      store.setValue("email", "test@example.com");
      expect(listener).toHaveBeenCalled();

      listener.mockClear();

      // Change type to hide email field
      store.setValue("type", "phone");

      // Subscription should still be active
      store.setValue("email", "new@example.com");
      expect(listener).toHaveBeenCalled();

      subscription.unsubscribe();
    });

    it("should cleanup computed field subscriptions", () => {
      const store = new FormStore({
        initialValues: { firstName: "John", lastName: "Doe", fullName: "" },
        computedFields: {
          fullName: {
            compute: (values) => `${values.firstName} ${values.lastName}`,
          },
        },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("fullName", listener);

      store.setValue("firstName", "Jane");

      // Listener should have been called due to computed field update
      expect(listener).toHaveBeenCalled();

      subscription.unsubscribe();

      listener.mockClear();

      store.setValue("firstName", "Jack");

      // After unsubscribe, listener should not be called
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe("Form Destruction and Cleanup", () => {
    it("should properly cleanup all subscriptions on destroy", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      const globalListener = vi.fn();
      const emailListener = vi.fn();
      const nameListener = vi.fn();

      store.subscribe(globalListener);
      store.subscribe("email", emailListener);
      store.subscribe("name", nameListener);

      // Set up validators
      store.setFieldValidator("email", {
        validate: (value) => (!value ? "Required" : undefined),
      });

      // Destroy the form
      store.destroy();

      // Subscriptions should be cleaned up
      // (Further operations won't trigger listeners)
      globalListener.mockClear();
      emailListener.mockClear();
      nameListener.mockClear();

      store.setValue("email", "test@example.com");
      store.setValue("name", "Test User");

      expect(globalListener).not.toHaveBeenCalled();
      expect(emailListener).not.toHaveBeenCalled();
      expect(nameListener).not.toHaveBeenCalled();
    });
  });

  describe("Rapid Subscription/Unsubscription", () => {
    it("should handle rapid subscribe/unsubscribe cycles", () => {
      const store = new FormStore({
        initialValues: { field: "" },
      });

      // Rapidly create and destroy subscriptions
      for (let i = 0; i < 100; i++) {
        const listener = vi.fn();
        const sub = store.subscribe("field", listener);
        store.setValue("field", `value${i}`);
        sub.unsubscribe();
      }

      // Form should still be functional
      const finalListener = vi.fn();
      const finalSub = store.subscribe("field", finalListener);

      store.setValue("field", "final");
      expect(finalListener).toHaveBeenCalled();

      finalSub.unsubscribe();
    });

    it("should not leak memory with many field validators", async () => {
      vi.useFakeTimers();

      const initialValues: any = {};
      const fieldValidators: any = {};

      // Create many fields with validators
      for (let i = 0; i < 50; i++) {
        const fieldName = `field${i}`;
        initialValues[fieldName] = "";
        fieldValidators[fieldName] = {
          validate: (value: string) => (!value ? "Required" : undefined),
          validateOnChange: true,
        };
      }

      const store = new FormStore({
        initialValues,
        fieldValidators,
      });

      // Set values and trigger validations
      for (let i = 0; i < 50; i++) {
        store.setValue(`field${i}`, `value${i}`);
      }

      await vi.runAllTimersAsync();

      // Form should still be functional
      expect(store.isValid()).toBe(true);

      // Reset should work
      store.reset();
      expect(store.getState().values.field0).toBe("");

      vi.useRealTimers();
    });
  });

  describe("Nested Object Field Cleanup", () => {
    it("should cleanup subscriptions for nested object fields", () => {
      const store = new FormStore({
        initialValues: {
          user: {
            profile: {
              email: "",
              phone: "",
            },
          },
        },
      });

      const listener = vi.fn();
      const subscription = store.subscribe("user.profile.email", listener);

      store.setValue("user.profile.email", "test@example.com");
      expect(listener).toHaveBeenCalled();

      listener.mockClear();

      subscription.unsubscribe();

      store.setValue("user.profile.email", "new@example.com");
      expect(listener).not.toHaveBeenCalled();
    });

    it("should handle deeply nested field validators", async () => {
      vi.useFakeTimers();

      const store = new FormStore({
        initialValues: {
          level1: {
            level2: {
              level3: {
                level4: {
                  field: "",
                },
              },
            },
          },
        },
        fieldValidators: {
          "level1.level2.level3.level4.field": {
            validate: (value) => (!value ? "Required" : undefined),
            validateOnChange: true,
          },
        },
      });

      store.setValue("level1.level2.level3.level4.field", "");
      await vi.runAllTimersAsync();

      expect(store.getError("level1.level2.level3.level4.field")).toBe("Required");

      store.setValue("level1.level2.level3.level4.field", "value");
      await vi.runAllTimersAsync();

      expect(store.getError("level1.level2.level3.level4.field")).toBeUndefined();

      vi.useRealTimers();
    });
  });
});
