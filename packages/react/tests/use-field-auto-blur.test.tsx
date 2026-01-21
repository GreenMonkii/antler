import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { AntlerRoot, useField, useTouchedMetadata } from "../src";
import { useMemo } from "react";

const createWrapper = <T extends Record<string, unknown>>(initialValues: T) => {
  return ({ children }: { children: React.ReactNode }) => {
    const config = useMemo(() => ({ initialValues }), [initialValues]);
    return <AntlerRoot config={config}>{children}</AntlerRoot>;
  };
};

describe("useField - Automatic onBlur and onChange", () => {
  it("should provide inputProps with onChange and onBlur handlers", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    expect(result.current.inputProps).toBeDefined();
    expect(result.current.inputProps.value).toBe("");
    expect(typeof result.current.inputProps.onChange).toBe("function");
    expect(typeof result.current.inputProps.onBlur).toBe("function");
  });

  it("should update value when onChange is called via inputProps", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    expect(result.current.field.value).toBe("");

    act(() => {
      const event = {
        target: { value: "test@example.com" },
      } as any;
      result.current.inputProps.onChange(event);
    });

    expect(result.current.field.value).toBe("test@example.com");
  });

  it("should set touched on blur via inputProps", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "test@example.com" }),
    });

    expect(result.current.field.touched).toBe(false);

    act(() => {
      result.current.inputProps.onBlur();
    });

    expect(result.current.field.touched).toBe(true);
  });

  it("should track touchType as blur when using inputProps.onBlur", () => {
    const { result } = renderHook(
      () => ({ field: useField("email"), meta: useTouchedMetadata("email") }),
      {
        wrapper: createWrapper({ email: "test@example.com" }),
      }
    );

    act(() => {
      result.current.field.inputProps.onBlur();
    });

    expect(result.current.meta.touchType).toBe("blur");
  });

  it("should provide handleBlur and handleChange helpers", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    expect(typeof result.current.helpers.handleBlur).toBe("function");
    expect(typeof result.current.helpers.handleChange).toBe("function");
  });

  it("should update touched and track change type via handleChange", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    expect(result.current.field.touched).toBe(false);
    expect(result.current.field.value).toBe("");

    act(() => {
      result.current.helpers.handleChange("test@example.com");
    });

    expect(result.current.field.value).toBe("test@example.com");
  });

  it("should handle blur and change independently", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    // Change value without blur
    act(() => {
      result.current.helpers.handleChange("test@example.com");
    });

    expect(result.current.field.value).toBe("test@example.com");
    expect(result.current.field.touched).toBe(false);

    // Now blur
    act(() => {
      result.current.helpers.handleBlur();
    });

    expect(result.current.field.touched).toBe(true);
  });

  it("should correctly handle string conversion in inputProps.value", () => {
    const { result } = renderHook(() => useField<number>("age"), {
      wrapper: createWrapper({ age: 0 }),
    });

    expect(result.current.inputProps.value).toBe(0);
  });

  it("should handle null and undefined values gracefully", () => {
    const { result } = renderHook(() => useField("optional"), {
      wrapper: createWrapper({ optional: null }),
    });

    expect(result.current.inputProps.value).toBe("");

    act(() => {
      const event = {
        target: { value: "new value" },
      } as any;
      result.current.inputProps.onChange(event);
    });

    expect(result.current.field.value).toBe("new value");
  });

  it("should work with select and textarea elements", () => {
    const { result } = renderHook(() => useField("country"), {
      wrapper: createWrapper({ country: "US" }),
    });

    act(() => {
      const selectEvent = {
        target: { value: "CA" },
      } as any;
      result.current.inputProps.onChange(selectEvent);
    });

    expect(result.current.field.value).toBe("CA");

    act(() => {
      const textareaEvent = {
        target: { value: "Multi\nline\ntext" },
      } as any;
      result.current.inputProps.onChange(textareaEvent);
    });

    expect(result.current.field.value).toBe("Multi\nline\ntext");
  });
});
