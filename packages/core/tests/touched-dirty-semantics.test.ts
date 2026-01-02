import { describe, expect, it } from "vitest";
import { FormStore } from "../src/store/form-store";

describe("Touched/Dirty Semantics", () => {
  describe("getTouchedMetadata", () => {
    it("should return default metadata for untouched field", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const metadata = store.getTouchedMetadata("email");
      expect(metadata).toEqual({
        touched: false,
      });
    });

    it("should track touched timestamp when field is touched", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const before = Date.now();
      store.setTouched("email", true, "blur");
      const after = Date.now();

      const metadata = store.getTouchedMetadata("email");
      expect(metadata.touched).toBe(true);
      expect(metadata.touchedAt).toBeDefined();
      expect(metadata.touchedAt! >= before && metadata.touchedAt! <= after).toBe(true);
      expect(metadata.touchType).toBe("blur");
    });

    it("should track touch type (blur vs change)", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setTouched("email", true, "blur");
      let metadata = store.getTouchedMetadata("email");
      expect(metadata.touchType).toBe("blur");

      store.setTouched("email", true, "change");
      metadata = store.getTouchedMetadata("email");
      expect(metadata.touchType).toBe("change");
    });

    it("should preserve touchedAt on subsequent touches", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setTouched("email", true, "blur");
      const firstTouchTime = store.getTouchedMetadata("email").touchedAt;

      // Wait a bit and touch again
      const delay = new Promise((resolve) => setTimeout(resolve, 10));
      await delay;

      store.setTouched("email", true, "change");
      const secondTouchTime = store.getTouchedMetadata("email").touchedAt;

      // touchedAt should be preserved (first touch time)
      expect(firstTouchTime).toBe(secondTouchTime);
    });

    it("should track when field value changes", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const before = Date.now();
      store.setValue("email", "test@example.com");
      const after = Date.now();

      const metadata = store.getTouchedMetadata("email");
      expect(metadata.changedAt).toBeDefined();
      expect(metadata.changedAt! >= before && metadata.changedAt! <= after).toBe(true);
    });

    it("should update changedAt each time value changes", async () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setValue("email", "first@example.com");
      const firstChangeTime = store.getTouchedMetadata("email").changedAt;

      const delay = new Promise((resolve) => setTimeout(resolve, 10));
      await delay;

      store.setValue("email", "second@example.com");
      const secondChangeTime = store.getTouchedMetadata("email").changedAt;

      expect(secondChangeTime! > firstChangeTime!).toBe(true);
    });

    it("should clear metadata when field is untouched", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setTouched("email", true, "blur");
      let metadata = store.getTouchedMetadata("email");
      expect(metadata.touched).toBe(true);

      store.setTouched("email", false);
      metadata = store.getTouchedMetadata("email");
      expect(metadata.touched).toBe(false);
      expect(metadata.touchedAt).toBeUndefined();
    });

    it("should clear all metadata on reset", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setTouched("email", true, "blur");
      store.setValue("email", "test@example.com");

      let metadata = store.getTouchedMetadata("email");
      expect(metadata.touched).toBe(true);
      expect(metadata.changedAt).toBeDefined();

      store.reset();

      metadata = store.getTouchedMetadata("email");
      expect(metadata.touched).toBe(false);
      expect(metadata.touchedAt).toBeUndefined();
      expect(metadata.changedAt).toBeUndefined();
    });
  });

  describe("isDirty - per-field and form-level", () => {
    it("should report form not dirty initially", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      expect(store.isDirty()).toBe(false);
      expect(store.isDirty("email")).toBe(false);
      expect(store.isDirty("name")).toBe(false);
    });

    it("should report form dirty when any field changes", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      store.setValue("email", "test@example.com");
      expect(store.isDirty()).toBe(true);
      expect(store.isDirty("email")).toBe(true);
      expect(store.isDirty("name")).toBe(false);
    });

    it("should track per-field dirty state independently", () => {
      const store = new FormStore({
        initialValues: { email: "old@example.com", name: "John" },
      });

      store.setValue("email", "new@example.com");

      expect(store.isDirty()).toBe(true);
      expect(store.isDirty("email")).toBe(true);
      expect(store.isDirty("name")).toBe(false);
    });

    it("should report not dirty after reset", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setValue("email", "test@example.com");
      expect(store.isDirty()).toBe(true);
      expect(store.isDirty("email")).toBe(true);

      store.reset();

      expect(store.isDirty()).toBe(false);
      expect(store.isDirty("email")).toBe(false);
    });

    it("should report not dirty when field is reverted to initial value", () => {
      const store = new FormStore({
        initialValues: { email: "initial@example.com" },
      });

      store.setValue("email", "changed@example.com");
      expect(store.isDirty("email")).toBe(true);

      store.setValue("email", "initial@example.com");
      expect(store.isDirty("email")).toBe(false);
    });

    it("should handle nested field paths", () => {
      const store = new FormStore({
        initialValues: {
          user: { profile: { name: "John", email: "john@example.com" } },
        },
      });

      store.setValue("user.profile.email", "jane@example.com");

      expect(store.isDirty()).toBe(true);
      expect(store.isDirty("user.profile.email")).toBe(true);
      expect(store.isDirty("user.profile.name")).toBe(false);
    });

    it("should distinguish between touched and dirty", () => {
      const store = new FormStore({
        initialValues: { email: "test@example.com" },
      });

      // Touch the field without changing value
      store.setTouched("email", true);

      expect(store.getTouched("email")).toBe(true);
      expect(store.isDirty("email")).toBe(false);
    });

    it("should be dirty without being touched when value changes via setValue", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setValue("email", "test@example.com");

      expect(store.getTouched("email")).toBe(false);
      expect(store.isDirty("email")).toBe(true);
    });
  });

  describe("getFieldDirtyState", () => {
    it("should return changed flag and timestamp", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const dirtyState = store.getFieldDirtyState("email");
      expect(dirtyState).toEqual({
        changed: false,
        changedAt: undefined,
      });
    });

    it("should include changedAt timestamp when value changes", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      const before = Date.now();
      store.setValue("email", "test@example.com");
      const after = Date.now();

      const dirtyState = store.getFieldDirtyState("email");
      expect(dirtyState.changed).toBe(true);
      expect(dirtyState.changedAt).toBeDefined();
      expect(dirtyState.changedAt! >= before && dirtyState.changedAt! <= after).toBe(true);
    });

    it("should clear changedAt on reset", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      store.setValue("email", "test@example.com");
      let dirtyState = store.getFieldDirtyState("email");
      expect(dirtyState.changedAt).toBeDefined();

      store.reset();
      dirtyState = store.getFieldDirtyState("email");
      expect(dirtyState.changed).toBe(false);
      expect(dirtyState.changedAt).toBeUndefined();
    });
  });

  describe("Integration with setValues", () => {
    it("should not update touched metadata when using setValues", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "" },
      });

      store.setValues({ email: "test@example.com", name: "John" });

      // Fields should be dirty but not touched
      expect(store.isDirty("email")).toBe(true);
      expect(store.isDirty("name")).toBe(true);
      expect(store.getTouched("email")).toBe(false);
      expect(store.getTouched("name")).toBe(false);
    });
  });

  describe("Touched metadata with touchAll", () => {
    it("should touch all fields", () => {
      const store = new FormStore({
        initialValues: { email: "", name: "", age: "" },
      });

      store.touchAll();

      expect(store.getTouched("email")).toBe(true);
      expect(store.getTouched("name")).toBe(true);
      expect(store.getTouched("age")).toBe(true);

      const emailMeta = store.getTouchedMetadata("email");
      expect(emailMeta.touched).toBe(true);
      expect(emailMeta.touchType).toBe("blur");
    });
  });

  describe("Backward compatibility", () => {
    it("should maintain getTouched() backward compatibility", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      expect(store.getTouched("email")).toBe(false);

      store.setTouched("email", true);
      expect(store.getTouched("email")).toBe(true);

      store.setTouched("email", false);
      expect(store.getTouched("email")).toBe(false);
    });

    it("should maintain isDirty() form-level backward compatibility", () => {
      const store = new FormStore({
        initialValues: { email: "" },
      });

      expect(store.isDirty()).toBe(false);

      store.setValue("email", "test@example.com");
      expect(store.isDirty()).toBe(true);

      store.reset();
      expect(store.isDirty()).toBe(false);
    });
  });
});
