import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { renderHook, act } from "@testing-library/react";
import { AntlerRoot } from "../src/context/antler-context";
import { useField } from "../src/hooks/use-field";
import { ReactNode, useMemo } from "react";

interface WrapperProps {
  children: ReactNode;
}

const createWrapper = <T extends Record<string, unknown>>(initialValues: T) => {
  return ({ children }: WrapperProps) => {
    const config = useMemo(() => ({ initialValues }), [initialValues]);
    return <AntlerRoot config={config}>{children}</AntlerRoot>;
  };
};

describe("useField", () => {
  it("should return field state and helpers", () => {
    const { result } = renderHook(() => useField("name"), {
      wrapper: createWrapper({ name: "John" }),
    });

    expect(result.current.field).toBeDefined();
    expect(result.current.helpers).toBeDefined();
    expect(result.current.field.value).toBe("John");
    expect(result.current.field.error).toBeUndefined();
    expect(result.current.field.touched).toBe(false);
  });

  it("should update value when setValue is called", () => {
    const { result } = renderHook(() => useField("email"), {
      wrapper: createWrapper({ email: "" }),
    });

    expect(result.current.field.value).toBe("");

    act(() => {
      result.current.helpers.setValue("test@example.com");
    });

    expect(result.current.field.value).toBe("test@example.com");
  });

  it("should update error when setError is called", () => {
    const { result } = renderHook(() => useField("password"), {
      wrapper: createWrapper({ password: "" }),
    });

    expect(result.current.field.error).toBeUndefined();

    act(() => {
      result.current.helpers.setError("Password is required");
    });

    expect(result.current.field.error).toBe("Password is required");
  });

  it("should clear error when setError is called with undefined", () => {
    const { result } = renderHook(() => useField("username"), {
      wrapper: createWrapper({ username: "" }),
    });

    act(() => {
      result.current.helpers.setError("Username is required");
    });

    expect(result.current.field.error).toBe("Username is required");

    act(() => {
      result.current.helpers.setError(undefined);
    });

    expect(result.current.field.error).toBeUndefined();
  });

  it("should update touched when setTouched is called", () => {
    const { result } = renderHook(() => useField("age"), {
      wrapper: createWrapper({ age: 0 }),
    });

    expect(result.current.field.touched).toBe(false);

    act(() => {
      result.current.helpers.setTouched(true);
    });

    expect(result.current.field.touched).toBe(true);
  });

  it("should handle nested field paths", () => {
    const { result } = renderHook(() => useField("user.profile.name"), {
      wrapper: createWrapper({
        user: { profile: { name: "Alice" } },
      }),
    });

    expect(result.current.field.value).toBe("Alice");

    act(() => {
      result.current.helpers.setValue("Bob");
    });

    expect(result.current.field.value).toBe("Bob");
  });

  it("should handle array field paths", () => {
    const { result } = renderHook(() => useField("items.0.title"), {
      wrapper: createWrapper({
        items: [{ title: "First" }, { title: "Second" }],
      }),
    });

    expect(result.current.field.value).toBe("First");

    act(() => {
      result.current.helpers.setValue("Updated First");
    });

    expect(result.current.field.value).toBe("Updated First");
  });

  it("should subscribe to field changes from store", () => {
    const TestComponent = () => {
      const { field, helpers } = useField<string>("message");
      return (
        <div>
          <div data-testid="value">{field.value}</div>
          <button onClick={() => helpers.setValue("Updated")}>Update</button>
        </div>
      );
    };

    const { getByTestId, getByRole } = render(
      <AntlerRoot config={{ initialValues: { message: "Hello" } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(getByTestId("value")).toHaveTextContent("Hello");

    act(() => {
      getByRole("button").click();
    });

    expect(getByTestId("value")).toHaveTextContent("Updated");
  });

  it("should handle multiple fields independently", () => {
    const TestComponent = () => {
      const firstName = useField<string>("firstName");
      const lastName = useField<string>("lastName");

      return (
        <div>
          <div data-testid="first">{firstName.field.value}</div>
          <div data-testid="last">{lastName.field.value}</div>
          <button onClick={() => firstName.helpers.setValue("Jane")} data-testid="update-first">
            Update First
          </button>
          <button onClick={() => lastName.helpers.setValue("Smith")} data-testid="update-last">
            Update Last
          </button>
        </div>
      );
    };

    const { getByTestId } = render(
      <AntlerRoot config={{ initialValues: { firstName: "John", lastName: "Doe" } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(getByTestId("first")).toHaveTextContent("John");
    expect(getByTestId("last")).toHaveTextContent("Doe");

    act(() => {
      getByTestId("update-first").click();
    });

    expect(getByTestId("first")).toHaveTextContent("Jane");
    expect(getByTestId("last")).toHaveTextContent("Doe");

    act(() => {
      getByTestId("update-last").click();
    });

    expect(getByTestId("first")).toHaveTextContent("Jane");
    expect(getByTestId("last")).toHaveTextContent("Smith");
  });

  it("should only re-render when field-specific state changes", () => {
    let renderCount = 0;

    const TestComponent = () => {
      const { field } = useField<string>("name");
      renderCount++;
      return <div>{field.value}</div>;
    };

    const OtherFieldComponent = () => {
      const { helpers } = useField<string>("email");
      return <button onClick={() => helpers.setValue("new@example.com")}>Update Email</button>;
    };

    const { getByRole } = render(
      <AntlerRoot config={{ initialValues: { name: "John", email: "john@example.com" } }}>
        <TestComponent />
        <OtherFieldComponent />
      </AntlerRoot>
    );

    const initialRenderCount = renderCount;

    act(() => {
      getByRole("button").click();
    });

    // TestComponent should not re-render when email field changes
    expect(renderCount).toBe(initialRenderCount);
  });

  it("should maintain stable helpers reference", () => {
    const { result, rerender } = renderHook(() => useField("test"), {
      wrapper: createWrapper({ test: "value" }),
    });

    const firstHelpers = result.current.helpers;

    rerender();

    const secondHelpers = result.current.helpers;

    expect(firstHelpers).toBe(secondHelpers);
  });

  it("should work with boolean values", () => {
    const { result } = renderHook(() => useField<boolean>("isActive"), {
      wrapper: createWrapper({ isActive: false }),
    });

    expect(result.current.field.value).toBe(false);

    act(() => {
      result.current.helpers.setValue(true);
    });

    expect(result.current.field.value).toBe(true);
  });

  it("should work with number values", () => {
    const { result } = renderHook(() => useField<number>("count"), {
      wrapper: createWrapper({ count: 0 }),
    });

    expect(result.current.field.value).toBe(0);

    act(() => {
      result.current.helpers.setValue(42);
    });

    expect(result.current.field.value).toBe(42);
  });

  it("should work with object values", () => {
    const { result } = renderHook(() => useField<{ city: string }>("address"), {
      wrapper: createWrapper({ address: { city: "NYC" } }),
    });

    expect(result.current.field.value).toEqual({ city: "NYC" });

    act(() => {
      result.current.helpers.setValue({ city: "LA" });
    });

    expect(result.current.field.value).toEqual({ city: "LA" });
  });

  it("should work with array values", () => {
    const { result } = renderHook(() => useField<string[]>("tags"), {
      wrapper: createWrapper({ tags: ["react", "typescript"] }),
    });

    expect(result.current.field.value).toEqual(["react", "typescript"]);

    act(() => {
      result.current.helpers.setValue(["react", "typescript", "vitest"]);
    });

    expect(result.current.field.value).toEqual(["react", "typescript", "vitest"]);
  });

  it("should handle undefined initial values", () => {
    const { result } = renderHook(() => useField("optional"), {
      wrapper: createWrapper({}),
    });

    expect(result.current.field.value).toBeUndefined();

    act(() => {
      result.current.helpers.setValue("now defined");
    });

    expect(result.current.field.value).toBe("now defined");
  });

  it("should preserve touched state across value changes", () => {
    const { result } = renderHook(() => useField("field"), {
      wrapper: createWrapper({ field: "" }),
    });

    act(() => {
      result.current.helpers.setTouched(true);
    });

    expect(result.current.field.touched).toBe(true);

    act(() => {
      result.current.helpers.setValue("new value");
    });

    expect(result.current.field.touched).toBe(true);
  });

  it("should allow clearing touched state", () => {
    const { result } = renderHook(() => useField("field"), {
      wrapper: createWrapper({ field: "" }),
    });

    act(() => {
      result.current.helpers.setTouched(true);
    });

    expect(result.current.field.touched).toBe(true);

    act(() => {
      result.current.helpers.setTouched(false);
    });

    expect(result.current.field.touched).toBe(false);
  });
});
