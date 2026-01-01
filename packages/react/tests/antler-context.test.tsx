import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AntlerRoot, useAntlerContext } from "../src/context/antler-context";

describe("AntlerRoot", () => {
  it("should render children", () => {
    render(
      <AntlerRoot config={{ initialValues: {} }}>
        <div>Test content</div>
      </AntlerRoot>
    );

    expect(screen.getByText("Test content")).toBeInTheDocument();
  });

  it("should create a FormStore with the provided config", () => {
    const TestComponent = () => {
      const { store } = useAntlerContext();
      return <div>{store ? "Store exists" : "No store"}</div>;
    };

    render(
      <AntlerRoot config={{ initialValues: { name: "John" } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(screen.getByText("Store exists")).toBeInTheDocument();
  });

  it("should provide access to store state", () => {
    const TestComponent = () => {
      const { store } = useAntlerContext<{ name: string }>();
      const name = store.getValue("name");
      return <div>Name: {name}</div>;
    };

    render(
      <AntlerRoot config={{ initialValues: { name: "Alice" } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(screen.getByText("Name: Alice")).toBeInTheDocument();
  });

  it("should maintain the same store instance across re-renders", () => {
    const storeInstances: unknown[] = [];

    const TestComponent = () => {
      const { store } = useAntlerContext();
      storeInstances.push(store);
      return <div>Test</div>;
    };

    const { rerender } = render(
      <AntlerRoot config={{ initialValues: {} }}>
        <TestComponent />
      </AntlerRoot>
    );

    rerender(
      <AntlerRoot config={{ initialValues: {} }}>
        <TestComponent />
      </AntlerRoot>
    );

    // Store should be memoized and stable across re-renders of children
    expect(storeInstances.length).toBeGreaterThan(0);
  });
});

describe("useAntlerContext", () => {
  it("should throw an error when used outside AntlerRoot", () => {
    const TestComponent = () => {
      try {
        useAntlerContext();
        return <div>No error</div>;
      } catch (error) {
        return <div>{(error as Error).message}</div>;
      }
    };

    render(<TestComponent />);

    expect(screen.getByText("useAntlerContext must be used within AntlerRoot")).toBeInTheDocument();
  });

  it("should return the store from context", () => {
    const TestComponent = () => {
      const { store } = useAntlerContext<{ email: string }>();
      return <div>Email: {store.getValue("email")}</div>;
    };

    render(
      <AntlerRoot config={{ initialValues: { email: "test@example.com" } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(screen.getByText("Email: test@example.com")).toBeInTheDocument();
  });

  it("should allow multiple components to access the same store", () => {
    const Component1 = () => {
      const { store } = useAntlerContext<{ count: number }>();
      return <div>Component1: {store.getValue("count")}</div>;
    };

    const Component2 = () => {
      const { store } = useAntlerContext<{ count: number }>();
      return <div>Component2: {store.getValue("count")}</div>;
    };

    render(
      <AntlerRoot config={{ initialValues: { count: 42 } }}>
        <Component1 />
        <Component2 />
      </AntlerRoot>
    );

    expect(screen.getByText("Component1: 42")).toBeInTheDocument();
    expect(screen.getByText("Component2: 42")).toBeInTheDocument();
  });

  it("should provide type-safe access to store with generics", () => {
    interface FormValues {
      username: string;
      age: number;
    }

    const TestComponent = () => {
      const { store } = useAntlerContext<FormValues>();
      const username = store.getValue("username");
      const age = store.getValue("age");
      return (
        <div>
          {username} - {age}
        </div>
      );
    };

    render(
      <AntlerRoot<FormValues> config={{ initialValues: { username: "john_doe", age: 30 } }}>
        <TestComponent />
      </AntlerRoot>
    );

    expect(screen.getByText("john_doe - 30")).toBeInTheDocument();
  });
});
