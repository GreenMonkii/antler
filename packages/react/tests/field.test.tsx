import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "../src/components/field";
import { AntlerRoot } from "../src/context/antler-context";

describe("Field", () => {
  it("should render with initial value", () => {
    render(
      <AntlerRoot config={{ initialValues: { name: "John" } }}>
        <Field name="name">{({ field }) => <div data-testid="value">{field.value}</div>}</Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("John");
  });

  it("should provide field state in render props", () => {
    render(
      <AntlerRoot config={{ initialValues: { email: "test@example.com" } }}>
        <Field name="email">
          {({ field }) => (
            <div>
              <div data-testid="value">{field.value}</div>
              <div data-testid="error">{field.error || "no error"}</div>
              <div data-testid="touched">{field.touched ? "yes" : "no"}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("test@example.com");
    expect(screen.getByTestId("error")).toHaveTextContent("no error");
    expect(screen.getByTestId("touched")).toHaveTextContent("no");
  });

  it("should provide helpers in render props", () => {
    render(
      <AntlerRoot config={{ initialValues: { username: "" } }}>
        <Field name="username">
          {({ field, helpers }) => (
            <div>
              <div data-testid="value">{field.value}</div>
              <button onClick={() => helpers.setValue("newuser")}>Set Value</button>
              <button onClick={() => helpers.setError("Invalid username")}>Set Error</button>
              <button onClick={() => helpers.setTouched(true)}>Set Touched</button>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("");

    act(() => {
      screen.getByText("Set Value").click();
    });

    expect(screen.getByTestId("value")).toHaveTextContent("newuser");
  });

  it("should provide inputProps for easy input binding", () => {
    render(
      <AntlerRoot config={{ initialValues: { message: "Hello" } }}>
        <Field name="message">
          {({ inputProps }) => <input data-testid="input" {...inputProps} />}
        </Field>
      </AntlerRoot>
    );

    const input = screen.getByTestId("input") as HTMLInputElement;
    expect(input.value).toBe("Hello");
  });

  it("should update value when input changes", () => {
    render(
      <AntlerRoot config={{ initialValues: { text: "" } }}>
        <Field name="text">
          {({ field, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    const input = screen.getByTestId("input");

    act(() => {
      fireEvent.change(input, { target: { value: "New text" } });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("New text");
  });

  it("should set touched when input is blurred", () => {
    render(
      <AntlerRoot config={{ initialValues: { field: "" } }}>
        <Field name="field">
          {({ field, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <div data-testid="touched">{field.touched ? "yes" : "no"}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("touched")).toHaveTextContent("no");

    act(() => {
      fireEvent.blur(screen.getByTestId("input"));
    });

    expect(screen.getByTestId("touched")).toHaveTextContent("yes");
  });

  it("should handle nested field paths", () => {
    render(
      <AntlerRoot
        config={{
          initialValues: { user: { profile: { name: "Alice" } } },
        }}
      >
        <Field name="user.profile.name">
          {({ field, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("Alice");

    act(() => {
      fireEvent.change(screen.getByTestId("input"), {
        target: { value: "Bob" },
      });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("Bob");
  });

  it("should provide ref callback for input elements", () => {
    const TestField = () => {
      return (
        <AntlerRoot config={{ initialValues: { name: "Test" } }}>
          <Field name="name">
            {({ ref, inputProps }) => <input data-testid="input" ref={ref} {...inputProps} />}
          </Field>
        </AntlerRoot>
      );
    };

    render(<TestField />);

    const input = screen.getByTestId("input") as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe("Test");
  });

  it("should sync input value with field value through ref", () => {
    render(
      <AntlerRoot config={{ initialValues: { count: "0" } }}>
        <Field name="count">
          {({ field, helpers, ref }) => (
            <div>
              <input data-testid="input" ref={ref} />
              <button onClick={() => helpers.setValue("42")}>Set to 42</button>
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    const input = screen.getByTestId("input") as HTMLInputElement;
    expect(input.value).toBe("0");

    act(() => {
      screen.getByText("Set to 42").click();
    });

    expect(screen.getByTestId("value")).toHaveTextContent("42");
    expect(input.value).toBe("42");
  });

  it("should display errors when present", () => {
    render(
      <AntlerRoot config={{ initialValues: { email: "" } }}>
        <Field name="email">
          {({ field, helpers }) => (
            <div>
              <input data-testid="input" />
              <button onClick={() => helpers.setError("Email is required")}>Set Error</button>
              {field.error && <div data-testid="error">{field.error}</div>}
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.queryByTestId("error")).not.toBeInTheDocument();

    act(() => {
      screen.getByText("Set Error").click();
    });

    expect(screen.getByTestId("error")).toHaveTextContent("Email is required");
  });

  it("should handle multiple fields independently", () => {
    render(
      <AntlerRoot config={{ initialValues: { firstName: "John", lastName: "Doe" } }}>
        <div>
          <Field name="firstName">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="first-input" {...inputProps} />
                <div data-testid="first-value">{field.value}</div>
              </div>
            )}
          </Field>
          <Field name="lastName">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="last-input" {...inputProps} />
                <div data-testid="last-value">{field.value}</div>
              </div>
            )}
          </Field>
        </div>
      </AntlerRoot>
    );

    expect(screen.getByTestId("first-value")).toHaveTextContent("John");
    expect(screen.getByTestId("last-value")).toHaveTextContent("Doe");

    act(() => {
      fireEvent.change(screen.getByTestId("first-input"), {
        target: { value: "Jane" },
      });
    });

    expect(screen.getByTestId("first-value")).toHaveTextContent("Jane");
    expect(screen.getByTestId("last-value")).toHaveTextContent("Doe");
  });

  it("should work with checkbox inputs", () => {
    render(
      <AntlerRoot config={{ initialValues: { agreed: false } }}>
        <Field name="agreed">
          {({ field, helpers }) => (
            <div>
              <input
                data-testid="checkbox"
                type="checkbox"
                checked={field.value}
                onChange={(e) => helpers.setValue(e.target.checked)}
              />
              <div data-testid="value">{field.value ? "true" : "false"}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("false");

    act(() => {
      fireEvent.click(screen.getByTestId("checkbox"));
    });

    expect(screen.getByTestId("value")).toHaveTextContent("true");
  });

  it("should work with select inputs", () => {
    render(
      <AntlerRoot config={{ initialValues: { country: "us" } }}>
        <Field name="country">
          {({ field, inputProps }) => (
            <div>
              <select data-testid="select" {...inputProps}>
                <option value="us">United States</option>
                <option value="ca">Canada</option>
                <option value="uk">United Kingdom</option>
              </select>
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("us");

    act(() => {
      fireEvent.change(screen.getByTestId("select"), {
        target: { value: "ca" },
      });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("ca");
  });

  it("should work with textarea inputs", () => {
    render(
      <AntlerRoot config={{ initialValues: { bio: "Hello world" } }}>
        <Field name="bio">
          {({ field, inputProps }) => (
            <div>
              <textarea data-testid="textarea" {...inputProps} />
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("Hello world");

    act(() => {
      fireEvent.change(screen.getByTestId("textarea"), {
        target: { value: "Updated bio" },
      });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("Updated bio");
  });

  it("should handle onChange with non-event values", () => {
    render(
      <AntlerRoot config={{ initialValues: { rating: 0 } }}>
        <Field name="rating">
          {({ field, inputProps }) => (
            <div>
              <button onClick={() => inputProps.onChange(5)}>Rate 5</button>
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("0");

    act(() => {
      screen.getByText("Rate 5").click();
    });

    expect(screen.getByTestId("value")).toHaveTextContent("5");
  });

  it("should show error only when touched", () => {
    render(
      <AntlerRoot config={{ initialValues: { password: "" } }}>
        <Field name="password">
          {({ field, helpers, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <button onClick={() => helpers.setError("Password is required")}>Set Error</button>
              {field.touched && field.error && <div data-testid="error">{field.error}</div>}
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    act(() => {
      screen.getByText("Set Error").click();
    });

    // Error is set but not shown because not touched
    expect(screen.queryByTestId("error")).not.toBeInTheDocument();

    act(() => {
      fireEvent.blur(screen.getByTestId("input"));
    });

    // Error is shown after blur (touched)
    expect(screen.getByTestId("error")).toHaveTextContent("Password is required");
  });

  it("should handle rapid value updates", () => {
    render(
      <AntlerRoot config={{ initialValues: { search: "" } }}>
        <Field name="search">
          {({ field, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    const input = screen.getByTestId("input");

    act(() => {
      fireEvent.change(input, { target: { value: "a" } });
      fireEvent.change(input, { target: { value: "ab" } });
      fireEvent.change(input, { target: { value: "abc" } });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("abc");
  });

  it("should work with array field paths", () => {
    render(
      <AntlerRoot
        config={{
          initialValues: {
            items: [{ name: "Item 1" }, { name: "Item 2" }],
          },
        }}
      >
        <Field name="items.0.name">
          {({ field, inputProps }) => (
            <div>
              <input data-testid="input" {...inputProps} />
              <div data-testid="value">{field.value}</div>
            </div>
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("value")).toHaveTextContent("Item 1");

    act(() => {
      fireEvent.change(screen.getByTestId("input"), {
        target: { value: "Updated Item 1" },
      });
    });

    expect(screen.getByTestId("value")).toHaveTextContent("Updated Item 1");
  });

  it("should support custom input components", () => {
    const CustomInput = ({
      value,
      onChange,
    }: {
      value: string;
      onChange: (value: string) => void;
    }) => (
      <div>
        <button data-testid="custom-button" onClick={() => onChange("clicked")}>
          Custom Control
        </button>
        <div data-testid="custom-value">{value}</div>
      </div>
    );

    render(
      <AntlerRoot config={{ initialValues: { custom: "initial" } }}>
        <Field name="custom">
          {({ inputProps }) => (
            <CustomInput value={inputProps.value} onChange={inputProps.onChange} />
          )}
        </Field>
      </AntlerRoot>
    );

    expect(screen.getByTestId("custom-value")).toHaveTextContent("initial");

    act(() => {
      screen.getByTestId("custom-button").click();
    });

    expect(screen.getByTestId("custom-value")).toHaveTextContent("clicked");
  });
});
