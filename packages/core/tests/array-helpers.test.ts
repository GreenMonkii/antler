/// <reference lib="dom" />
import { describe, it, expect, beforeEach } from "vitest";
import { FormStore } from "../src/store/form-store";
import {
  pushArrayItem,
  removeArrayItem,
  insertArrayItem,
  moveArrayItem,
  swapArrayItems,
  replaceArrayItem,
  clearArray,
  getArrayLength,
} from "../src/utils/array-helpers";

describe("Array Helpers Utilities", () => {
  describe("pushArrayItem", () => {
    it("should push an item to the end of an array", () => {
      const obj = { items: [1, 2, 3] };
      const result = pushArrayItem(obj, "items", 4);
      expect(result.items).toEqual([1, 2, 3, 4]);
    });

    it("should work with nested array paths", () => {
      const obj = { users: [{ tags: ["a", "b"] }] };
      const result = pushArrayItem(obj, "users[0].tags", "c");
      expect(result.users[0].tags).toEqual(["a", "b", "c"]);
    });

    it("should push objects to an array", () => {
      const obj = { items: [] };
      const result = pushArrayItem(obj, "items", { id: 1, name: "item1" });
      expect(result.items).toEqual([{ id: 1, name: "item1" }]);
    });

    it("should throw error for non-array path", () => {
      const obj = { notArray: "value" };
      expect(() => pushArrayItem(obj, "notArray", 1)).toThrow(
        'Path "notArray" does not contain an array'
      );
    });

    it("should maintain immutability", () => {
      const obj = { items: [1, 2] };
      const result = pushArrayItem(obj, "items", 3);
      expect(obj.items).toEqual([1, 2]);
      expect(result.items).toEqual([1, 2, 3]);
    });
  });

  describe("removeArrayItem", () => {
    it("should remove an item by index", () => {
      const obj = { items: [1, 2, 3, 4] };
      const result = removeArrayItem(obj, "items", 1);
      expect(result.items).toEqual([1, 3, 4]);
    });

    it("should remove first item", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = removeArrayItem(obj, "items", 0);
      expect(result.items).toEqual(["b", "c"]);
    });

    it("should remove last item", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = removeArrayItem(obj, "items", 2);
      expect(result.items).toEqual(["a", "b"]);
    });

    it("should throw error for out of bounds index", () => {
      const obj = { items: [1, 2] };
      expect(() => removeArrayItem(obj, "items", 5)).toThrow("Index 5 is out of bounds");
    });

    it("should throw error for negative index", () => {
      const obj = { items: [1, 2] };
      expect(() => removeArrayItem(obj, "items", -1)).toThrow("Index -1 is out of bounds");
    });

    it("should maintain immutability", () => {
      const obj = { items: [1, 2, 3] };
      const result = removeArrayItem(obj, "items", 1);
      expect(obj.items).toEqual([1, 2, 3]);
      expect(result.items).toEqual([1, 3]);
    });
  });

  describe("insertArrayItem", () => {
    it("should insert at the beginning", () => {
      const obj = { items: [2, 3, 4] };
      const result = insertArrayItem(obj, "items", 0, 1);
      expect(result.items).toEqual([1, 2, 3, 4]);
    });

    it("should insert in the middle", () => {
      const obj = { items: [1, 2, 4] };
      const result = insertArrayItem(obj, "items", 2, 3);
      expect(result.items).toEqual([1, 2, 3, 4]);
    });

    it("should insert at the end", () => {
      const obj = { items: [1, 2, 3] };
      const result = insertArrayItem(obj, "items", 3, 4);
      expect(result.items).toEqual([1, 2, 3, 4]);
    });

    it("should throw error for out of bounds index", () => {
      const obj = { items: [1, 2] };
      expect(() => insertArrayItem(obj, "items", 5, 3)).toThrow("Index 5 is out of bounds");
    });

    it("should maintain immutability", () => {
      const obj = { items: [1, 3] };
      const result = insertArrayItem(obj, "items", 1, 2);
      expect(obj.items).toEqual([1, 3]);
      expect(result.items).toEqual([1, 2, 3]);
    });
  });

  describe("moveArrayItem", () => {
    it("should move item forward", () => {
      const obj = { items: ["a", "b", "c", "d"] };
      const result = moveArrayItem(obj, "items", 0, 2);
      expect(result.items).toEqual(["b", "c", "a", "d"]);
    });

    it("should move item backward", () => {
      const obj = { items: ["a", "b", "c", "d"] };
      const result = moveArrayItem(obj, "items", 3, 1);
      expect(result.items).toEqual(["a", "d", "b", "c"]);
    });

    it("should handle moving to same index", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = moveArrayItem(obj, "items", 1, 1);
      expect(result.items).toEqual(["a", "b", "c"]);
    });

    it("should throw error for out of bounds fromIndex", () => {
      const obj = { items: [1, 2] };
      expect(() => moveArrayItem(obj, "items", 5, 0)).toThrow("Index 5 is out of bounds");
    });

    it("should throw error for out of bounds toIndex", () => {
      const obj = { items: [1, 2] };
      expect(() => moveArrayItem(obj, "items", 0, 5)).toThrow("Index 5 is out of bounds");
    });

    it("should maintain immutability", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = moveArrayItem(obj, "items", 0, 2);
      expect(obj.items).toEqual(["a", "b", "c"]);
      expect(result.items).toEqual(["b", "c", "a"]);
    });
  });

  describe("swapArrayItems", () => {
    it("should swap adjacent items", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = swapArrayItems(obj, "items", 0, 1);
      expect(result.items).toEqual(["b", "a", "c"]);
    });

    it("should swap non-adjacent items", () => {
      const obj = { items: ["a", "b", "c", "d"] };
      const result = swapArrayItems(obj, "items", 0, 3);
      expect(result.items).toEqual(["d", "b", "c", "a"]);
    });

    it("should throw error for out of bounds indexA", () => {
      const obj = { items: [1, 2] };
      expect(() => swapArrayItems(obj, "items", 5, 0)).toThrow("Index 5 is out of bounds");
    });

    it("should throw error for out of bounds indexB", () => {
      const obj = { items: [1, 2] };
      expect(() => swapArrayItems(obj, "items", 0, 5)).toThrow("Index 5 is out of bounds");
    });

    it("should maintain immutability", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = swapArrayItems(obj, "items", 0, 2);
      expect(obj.items).toEqual(["a", "b", "c"]);
      expect(result.items).toEqual(["c", "b", "a"]);
    });
  });

  describe("replaceArrayItem", () => {
    it("should replace an item", () => {
      const obj = { items: [1, 2, 3] };
      const result = replaceArrayItem(obj, "items", 1, 20);
      expect(result.items).toEqual([1, 20, 3]);
    });

    it("should replace with object", () => {
      const obj = { items: [{ id: 1 }, { id: 2 }] };
      const result = replaceArrayItem(obj, "items", 0, { id: 10 });
      expect(result.items).toEqual([{ id: 10 }, { id: 2 }]);
    });

    it("should throw error for out of bounds index", () => {
      const obj = { items: [1, 2] };
      expect(() => replaceArrayItem(obj, "items", 5, 0)).toThrow("Index 5 is out of bounds");
    });

    it("should maintain immutability", () => {
      const obj = { items: [1, 2, 3] };
      const result = replaceArrayItem(obj, "items", 1, 20);
      expect(obj.items).toEqual([1, 2, 3]);
      expect(result.items).toEqual([1, 20, 3]);
    });
  });

  describe("clearArray", () => {
    it("should clear all items from array", () => {
      const obj = { items: [1, 2, 3, 4, 5] };
      const result = clearArray(obj, "items");
      expect(result.items).toEqual([]);
    });

    it("should handle already empty array", () => {
      const obj = { items: [] };
      const result = clearArray(obj, "items");
      expect(result.items).toEqual([]);
    });

    it("should maintain immutability", () => {
      const obj = { items: [1, 2, 3] };
      const result = clearArray(obj, "items");
      expect(obj.items).toEqual([1, 2, 3]);
      expect(result.items).toEqual([]);
    });
  });

  describe("getArrayLength", () => {
    it("should return array length", () => {
      const obj = { items: [1, 2, 3] };
      expect(getArrayLength(obj, "items")).toBe(3);
    });

    it("should return 0 for empty array", () => {
      const obj = { items: [] };
      expect(getArrayLength(obj, "items")).toBe(0);
    });

    it("should throw error for non-array", () => {
      const obj = { notArray: "value" };
      expect(() => getArrayLength(obj, "notArray")).toThrow(
        'Path "notArray" does not contain an array'
      );
    });
  });
});

describe("FormStore Array Methods", () => {
  let store: FormStore;

  beforeEach(() => {
    store = new FormStore({
      initialValues: {
        items: [
          { id: 1, name: "Item 1" },
          { id: 2, name: "Item 2" },
          { id: 3, name: "Item 3" },
        ],
        tags: ["a", "b", "c"],
      },
    });
  });

  describe("arrayPush", () => {
    it("should push an item to array field", () => {
      store.arrayPush("items", { id: 4, name: "Item 4" });
      expect(store.getValue("items")).toEqual([
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
        { id: 4, name: "Item 4" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arrayPush("items", { id: 4, name: "Item 4" });
      expect(notified).toBe(true);
    });
  });

  describe("arrayRemove", () => {
    it("should remove item from array field", () => {
      store.arrayRemove("items", 1);
      expect(store.getValue("items")).toEqual([
        { id: 1, name: "Item 1" },
        { id: 3, name: "Item 3" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arrayRemove("items", 0);
      expect(notified).toBe(true);
    });
  });

  describe("arrayInsert", () => {
    it("should insert item at specific index", () => {
      store.arrayInsert("items", 1, { id: 1.5, name: "Item 1.5" });
      expect(store.getValue("items")).toEqual([
        { id: 1, name: "Item 1" },
        { id: 1.5, name: "Item 1.5" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arrayInsert("items", 0, { id: 0, name: "Item 0" });
      expect(notified).toBe(true);
    });
  });

  describe("arrayMove", () => {
    it("should move item from one index to another", () => {
      store.arrayMove("items", 0, 2);
      expect(store.getValue("items")).toEqual([
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
        { id: 1, name: "Item 1" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arrayMove("items", 0, 1);
      expect(notified).toBe(true);
    });
  });

  describe("arraySwap", () => {
    it("should swap two items in array", () => {
      store.arraySwap("items", 0, 2);
      expect(store.getValue("items")).toEqual([
        { id: 3, name: "Item 3" },
        { id: 2, name: "Item 2" },
        { id: 1, name: "Item 1" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arraySwap("items", 0, 1);
      expect(notified).toBe(true);
    });
  });

  describe("arraySet", () => {
    it("should replace item at index", () => {
      store.arraySet("items", 1, { id: 20, name: "Item 20" });
      expect(store.getValue("items")).toEqual([
        { id: 1, name: "Item 1" },
        { id: 20, name: "Item 20" },
        { id: 3, name: "Item 3" },
      ]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arraySet("items", 0, { id: 10, name: "Item 10" });
      expect(notified).toBe(true);
    });
  });

  describe("arrayClear", () => {
    it("should clear all items from array", () => {
      store.arrayClear("items");
      expect(store.getValue("items")).toEqual([]);
    });

    it("should notify subscribers", () => {
      let notified = false;
      store.subscribe("items", () => {
        notified = true;
      });
      store.arrayClear("items");
      expect(notified).toBe(true);
    });
  });

  describe("getArrayLength", () => {
    it("should return array length", () => {
      expect(store.getArrayLength("items")).toBe(3);
    });

    it("should reflect length after push", () => {
      store.arrayPush("items", { id: 4, name: "Item 4" });
      expect(store.getArrayLength("items")).toBe(4);
    });

    it("should reflect length after remove", () => {
      store.arrayRemove("items", 0);
      expect(store.getArrayLength("items")).toBe(2);
    });
  });

  describe("complex scenarios", () => {
    it("should handle multiple operations in sequence", () => {
      store.arrayPush("items", { id: 4, name: "Item 4" });
      store.arrayRemove("items", 1);
      store.arraySwap("items", 0, 2);

      expect(store.getValue("items")).toHaveLength(3);
      expect(store.getValue("items")[0].id).toBe(4);
      expect(store.getValue("items")[2].id).toBe(1);
    });

    it("should work with simple array values", () => {
      store.arrayPush("tags", "d");
      store.arrayRemove("tags", 0);
      expect(store.getValue("tags")).toEqual(["b", "c", "d"]);
    });

    it("should maintain form dirty state with array operations", () => {
      expect(store.isDirty()).toBe(false);
      store.arrayPush("items", { id: 4, name: "Item 4" });
      expect(store.isDirty()).toBe(true);
    });

    it("should reset array values", () => {
      store.arrayPush("items", { id: 4, name: "Item 4" });
      store.reset();
      expect(store.getValue("items")).toHaveLength(3);
      expect(store.getValue("items")[0].id).toBe(1);
    });
  });
});
