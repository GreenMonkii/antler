import { describe, it, expect } from "vitest";
import {
  parsePath,
  getByPath,
  setByPath,
  deleteByPath,
  matchesPath,
  shallowEqual,
  getChangedPaths,
} from "../src/utils/path";

describe("path utilities", () => {
  describe("parsePath", () => {
    it("should parse simple paths", () => {
      expect(parsePath("user")).toEqual(["user"]);
      expect(parsePath("user.email")).toEqual(["user", "email"]);
    });

    it("should parse array notation", () => {
      expect(parsePath("items[0]")).toEqual(["items", "0"]);
      expect(parsePath("users[0].name")).toEqual(["users", "0", "name"]);
      expect(parsePath("matrix[1][2]")).toEqual(["matrix", "1", "2"]);
    });

    it("should handle empty paths", () => {
      expect(parsePath("")).toEqual([]);
    });

    it("should filter out empty segments", () => {
      expect(parsePath("user..email")).toEqual(["user", "email"]);
    });
  });

  describe("getByPath", () => {
    const obj = {
      user: {
        name: "John",
        email: "john@example.com",
        profile: {
          age: 30,
        },
      },
      items: ["a", "b", "c"],
      users: [
        { name: "Alice", age: 25 },
        { name: "Bob", age: 30 },
      ],
    };

    it("should get simple values", () => {
      expect(getByPath(obj, "user.name")).toBe("John");
      expect(getByPath(obj, "user.email")).toBe("john@example.com");
    });

    it("should get nested values", () => {
      expect(getByPath(obj, "user.profile.age")).toBe(30);
    });

    it("should get array values", () => {
      expect(getByPath(obj, "items[0]")).toBe("a");
      expect(getByPath(obj, "items[1]")).toBe("b");
    });

    it("should get nested array values", () => {
      expect(getByPath(obj, "users[0].name")).toBe("Alice");
      expect(getByPath(obj, "users[1].age")).toBe(30);
    });

    it("should return undefined for non-existent paths", () => {
      expect(getByPath(obj, "nonexistent")).toBeUndefined();
      expect(getByPath(obj, "user.nonexistent")).toBeUndefined();
      expect(getByPath(obj, "items[10]")).toBeUndefined();
    });

    it("should handle null/undefined objects", () => {
      expect(getByPath(null, "user.name")).toBeUndefined();
      expect(getByPath(undefined, "user.name")).toBeUndefined();
    });

    it("should handle empty paths", () => {
      expect(getByPath(obj, "")).toBeUndefined();
    });
  });

  describe("setByPath", () => {
    it("should set simple values immutably", () => {
      const obj = { name: "John" };
      const result = setByPath(obj, "name", "Jane");

      expect(result).toEqual({ name: "Jane" });
      expect(result).not.toBe(obj);
      expect(obj.name).toBe("John");
    });

    it("should set nested values", () => {
      const obj = { user: { name: "John" } };
      const result = setByPath(obj, "user.name", "Jane");

      expect(result).toEqual({ user: { name: "Jane" } });
      expect(result).not.toBe(obj);
      expect(result.user).not.toBe(obj.user);
      expect(obj.user.name).toBe("John");
    });

    it("should create intermediate objects", () => {
      const obj = {};
      const result = setByPath(obj, "user.profile.name", "John");

      expect(result).toEqual({
        user: {
          profile: {
            name: "John",
          },
        },
      });
    });

    it("should set array values", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = setByPath(obj, "items[1]", "x");

      expect(result.items).toEqual(["a", "x", "c"]);
      expect(result.items).not.toBe(obj.items);
      expect(obj.items[1]).toBe("b");
    });

    it("should set nested array values", () => {
      const obj = {
        users: [
          { name: "Alice", age: 25 },
          { name: "Bob", age: 30 },
        ],
      };
      const result = setByPath(obj, "users[0].name", "Alicia");

      expect(result.users[0].name).toBe("Alicia");
      expect(result.users).not.toBe(obj.users);
      expect(result.users[0]).not.toBe(obj.users[0]);
      expect(obj.users[0].name).toBe("Alice");
    });

    it("should create intermediate arrays", () => {
      const obj = {};
      const result = setByPath(obj, "items[0]", "value");

      expect(result).toEqual({ items: ["value"] });
    });

    it("should handle empty paths", () => {
      const obj = { name: "John" };
      const result = setByPath(obj, "", "value");

      expect(result).toBe(obj);
    });
  });

  describe("deleteByPath", () => {
    it("should delete simple values", () => {
      const obj = { name: "John", age: 30 };
      const result = deleteByPath(obj, "age");

      expect(result).toEqual({ name: "John" });
      expect(result).not.toBe(obj);
      expect(obj.age).toBe(30);
    });

    it("should delete nested values", () => {
      const obj = {
        user: {
          name: "John",
          email: "john@example.com",
        },
      };
      const result = deleteByPath(obj, "user.email");

      expect(result).toEqual({ user: { name: "John" } });
      expect(result).not.toBe(obj);
      expect(result.user).not.toBe(obj.user);
      expect(obj.user.email).toBe("john@example.com");
    });

    it("should delete array items", () => {
      const obj = { items: ["a", "b", "c"] };
      const result = deleteByPath(obj, "items[1]");

      expect(result.items).toEqual(["a", "c"]);
      expect(result.items).not.toBe(obj.items);
      expect(obj.items).toEqual(["a", "b", "c"]);
    });

    it("should handle non-existent paths", () => {
      const obj = { name: "John" };
      const result = deleteByPath(obj, "nonexistent");

      expect(result).toEqual({ name: "John" });
    });

    it("should handle empty paths", () => {
      const obj = { name: "John" };
      const result = deleteByPath(obj, "");

      expect(result).toBe(obj);
    });
  });

  describe("matchesPath", () => {
    it("should match exact paths", () => {
      expect(matchesPath("user.email", "user.email")).toBe(true);
      expect(matchesPath("items[0]", "items[0]")).toBe(true);
    });

    it("should match parent to child", () => {
      expect(matchesPath("user", "user.email")).toBe(true);
      expect(matchesPath("user", "user.profile.name")).toBe(true);
      expect(matchesPath("items", "items[0]")).toBe(true);
    });

    it("should match child to parent", () => {
      expect(matchesPath("user.email", "user")).toBe(true);
      expect(matchesPath("user.profile.name", "user")).toBe(true);
      expect(matchesPath("items[0]", "items")).toBe(true);
    });

    it("should not match siblings", () => {
      expect(matchesPath("user.email", "user.name")).toBe(false);
      expect(matchesPath("items[0]", "items[1]")).toBe(false);
    });

    it("should not match unrelated paths", () => {
      expect(matchesPath("user", "profile")).toBe(false);
      expect(matchesPath("user.email", "profile.name")).toBe(false);
    });

    it("should handle empty paths", () => {
      expect(matchesPath("", "user")).toBe(false);
      expect(matchesPath("user", "")).toBe(false);
      expect(matchesPath("", "")).toBe(true);
    });
  });

  describe("shallowEqual", () => {
    it("should return true for identical primitives", () => {
      expect(shallowEqual(1, 1)).toBe(true);
      expect(shallowEqual("test", "test")).toBe(true);
      expect(shallowEqual(true, true)).toBe(true);
      expect(shallowEqual(null, null)).toBe(true);
    });

    it("should return false for different primitives", () => {
      expect(shallowEqual(1, 2)).toBe(false);
      expect(shallowEqual("test", "other")).toBe(false);
      expect(shallowEqual(true, false)).toBe(false);
    });

    it("should return true for same reference", () => {
      const obj = { a: 1 };
      expect(shallowEqual(obj, obj)).toBe(true);
    });

    it("should return true for shallowly equal objects", () => {
      const a = { x: 1, y: 2 };
      const b = { x: 1, y: 2 };
      expect(shallowEqual(a, b)).toBe(true);
    });

    it("should return false for objects with different keys", () => {
      const a = { x: 1, y: 2 };
      const b = { x: 1, z: 2 };
      expect(shallowEqual(a, b)).toBe(false);
    });

    it("should return false for objects with different values", () => {
      const a = { x: 1, y: 2 };
      const b = { x: 1, y: 3 };
      expect(shallowEqual(a, b)).toBe(false);
    });

    it("should return false for nested object differences", () => {
      const a = { x: { y: 1 } };
      const b = { x: { y: 1 } };
      expect(shallowEqual(a, b)).toBe(false);
    });

    it("should handle null and undefined", () => {
      expect(shallowEqual(null, undefined)).toBe(false);
      expect(shallowEqual({}, null)).toBe(false);
      expect(shallowEqual({}, undefined)).toBe(false);
    });
  });

  describe("getChangedPaths", () => {
    it("should detect simple value changes", () => {
      const prev = { name: "John", age: 30 };
      const next = { name: "Jane", age: 30 };

      const changed = getChangedPaths(prev, next);
      expect(changed).toContain("name");
      expect(changed).not.toContain("age");
    });

    it("should detect nested changes", () => {
      const prev = { user: { name: "John", email: "john@example.com" } };
      const next = { user: { name: "Jane", email: "john@example.com" } };

      const changed = getChangedPaths(prev, next);
      expect(changed).toContain("user.name");
      expect(changed).not.toContain("user.email");
    });

    it("should detect added keys", () => {
      const prev = { name: "John" };
      const next = { name: "John", age: 30 };

      const changed = getChangedPaths(prev, next);
      expect(changed).toContain("age");
    });

    it("should detect removed keys", () => {
      const prev = { name: "John", age: 30 };
      const next = { name: "John" };

      const changed = getChangedPaths(prev, next);
      expect(changed).toContain("age");
    });

    it("should handle arrays", () => {
      const prev = { items: ["a", "b", "c"] };
      const next = { items: ["a", "x", "c"] };

      const changed = getChangedPaths(prev, next);
      expect(changed).toContain("items.1");
    });

    it("should return empty array for no changes", () => {
      const prev = { name: "John", age: 30 };
      const next = { name: "John", age: 30 };

      const changed = getChangedPaths(prev, next);
      expect(changed).toEqual([]);
    });

    it("should handle primitive value change at root", () => {
      const changed = getChangedPaths("old", "new");
      expect(changed).toEqual([""]);
    });

    it("should handle null/undefined", () => {
      expect(getChangedPaths(null, { a: 1 })).toEqual([""]);
      expect(getChangedPaths({ a: 1 }, null)).toEqual([""]);
      expect(getChangedPaths(null, null)).toEqual([]);
    });
  });
});
