/// <reference lib="dom" />
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useMemo } from "react";
import { AntlerRoot, useFieldArray } from "../src";

const createWrapper = <T extends Record<string, unknown>>(initialValues: T) => {
  return ({ children }: { children: React.ReactNode }) => {
    const config = useMemo(() => ({ initialValues }), [initialValues]);
    return <AntlerRoot config={config}>{children}</AntlerRoot>;
  };
};

describe("useFieldArray", () => {
  it("should return array methods and length", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    expect(result.current).toHaveProperty("push");
    expect(result.current).toHaveProperty("remove");
    expect(result.current).toHaveProperty("insert");
    expect(result.current).toHaveProperty("move");
    expect(result.current).toHaveProperty("swap");
    expect(result.current).toHaveProperty("set");
    expect(result.current).toHaveProperty("clear");
    expect(result.current).toHaveProperty("length");
    expect(result.current.length).toBe(3);
  });

  it("should push an item", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.push({ id: 4, name: "Item 4" });
    });

    expect(result.current.length).toBe(4);
  });

  it("should remove an item", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.remove(1);
    });

    expect(result.current.length).toBe(2);
  });

  it("should insert an item", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.insert(1, { id: 1.5, name: "Item 1.5" });
    });

    expect(result.current.length).toBe(4);
  });

  it("should move an item", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.move(0, 2);
    });

    expect(result.current.length).toBe(3);
  });

  it("should swap items", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.swap(0, 2);
    });

    expect(result.current.length).toBe(3);
  });

  it("should replace an item", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.set(1, { id: 20, name: "Item 20" });
    });

    expect(result.current.length).toBe(3);
  });

  it("should clear all items", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.clear();
    });

    expect(result.current.length).toBe(0);
  });

  it("should work with simple array values", () => {
    const wrapper = createWrapper({
      tags: ["a", "b", "c"],
    });

    const { result } = renderHook(() => useFieldArray("tags"), { wrapper });

    expect(result.current.length).toBe(3);

    act(() => {
      result.current.push("d");
    });

    expect(result.current.length).toBe(4);
  });

  it("should handle multiple operations", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result } = renderHook(() => useFieldArray("items"), { wrapper });

    act(() => {
      result.current.push({ id: 4, name: "Item 4" });
      result.current.remove(1);
      result.current.swap(0, 1);
    });

    expect(result.current.length).toBe(3);
  });

  it("should update length after each operation", () => {
    const wrapper = createWrapper({
      items: [
        { id: 1, name: "Item 1" },
        { id: 2, name: "Item 2" },
        { id: 3, name: "Item 3" },
      ],
    });

    const { result, rerender } = renderHook(() => useFieldArray("items"), { wrapper });

    expect(result.current.length).toBe(3);

    act(() => {
      result.current.push({ id: 4, name: "Item 4" });
    });

    rerender();
    expect(result.current.length).toBe(4);

    act(() => {
      result.current.remove(0);
    });

    rerender();
    expect(result.current.length).toBe(3);
  });
});
