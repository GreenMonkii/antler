import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../src/components/field";
import { AntlerRoot } from "../src/context/antler-context";
import { useForm } from "../src/hooks/use-form";

describe("Integration Tests", () => {
  it("should work with a complete form using Field components", () => {
    const handleSubmit = vi.fn();

    const TestForm = () => {
      const { submit, isValid } = useForm();

      return (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await submit();
          }}
        >
          <Field name="username">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="username" {...inputProps} />
                {field.error && <span data-testid="username-error">{field.error}</span>}
              </div>
            )}
          </Field>

          <Field name="email">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="email" {...inputProps} />
                {field.error && <span data-testid="email-error">{field.error}</span>}
              </div>
            )}
          </Field>

          <button type="submit" data-testid="submit">
            Submit
          </button>
          <div data-testid="valid">{isValid() ? "valid" : "invalid"}</div>
        </form>
      );
    };

    render(
      <AntlerRoot
        config={{
          initialValues: { username: "", email: "" },
          onSubmit: handleSubmit,
        }}
      >
        <TestForm />
      </AntlerRoot>
    );

    fireEvent.change(screen.getByTestId("username"), {
      target: { value: "john_doe" },
    });

    fireEvent.change(screen.getByTestId("email"), {
      target: { value: "john@example.com" },
    });

    fireEvent.click(screen.getByTestId("submit"));

    waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith({
        username: "john_doe",
        email: "john@example.com",
      });
    });
  });

  it("should handle validation across multiple fields", async () => {
    const validate = vi.fn((values: { email: string; password: string }) => {
      const errors: Record<string, string> = {};
      if (!values.email) {
        errors.email = "Email is required";
      }
      if (!values.password) {
        errors.password = "Password is required";
      }
      if (values.password && values.password.length < 8) {
        errors.password = "Password must be at least 8 characters";
      }
      return errors;
    });

    const TestForm = () => {
      const { submit, isValid } = useForm();

      const handleSubmit = async () => {
        try {
          await submit();
        } catch (error) {
          // Expected to fail validation
        }
      };

      return (
        <div>
          <Field name="email">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="email" {...inputProps} />
                {field.touched && field.error && (
                  <span data-testid="email-error">{field.error}</span>
                )}
              </div>
            )}
          </Field>

          <Field name="password">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="password" type="password" {...inputProps} />
                {field.touched && field.error && (
                  <span data-testid="password-error">{field.error}</span>
                )}
              </div>
            )}
          </Field>

          <button onClick={handleSubmit} data-testid="submit">
            Submit
          </button>
          <div data-testid="valid">{isValid() ? "valid" : "invalid"}</div>
        </div>
      );
    };

    render(
      <AntlerRoot
        config={{
          initialValues: { email: "", password: "" },
          validate,
        }}
      >
        <TestForm />
      </AntlerRoot>
    );

    expect(screen.getByTestId("valid")).toHaveTextContent("valid");

    // Blur fields to mark them as touched
    fireEvent.blur(screen.getByTestId("email"));
    fireEvent.blur(screen.getByTestId("password"));

    // Try to submit - this will fail validation
    fireEvent.click(screen.getByTestId("submit"));

    // Wait for validation to complete and errors to be set
    await waitFor(() => {
      expect(validate).toHaveBeenCalled();
      expect(screen.getByTestId("email-error")).toBeInTheDocument();
      expect(screen.getByTestId("password-error")).toBeInTheDocument();
    });
  });

  it("should update Field component value when changed", () => {
    const TestForm = () => {
      return (
        <div>
          <Field name="status">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="status-input" {...inputProps} />
                <div data-testid="field-value">{field.value}</div>
              </div>
            )}
          </Field>
          <Field name="description">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="description-input" {...inputProps} />
                <div data-testid="description-value">{field.value}</div>
              </div>
            )}
          </Field>
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { status: "pending", description: "test" } }}>
        <TestForm />
      </AntlerRoot>
    );

    expect(screen.getByTestId("field-value")).toHaveTextContent("pending");
    expect(screen.getByTestId("description-value")).toHaveTextContent("test");

    fireEvent.change(screen.getByTestId("status-input"), {
      target: { value: "completed" },
    });

    // Only the changed field should update
    expect(screen.getByTestId("field-value")).toHaveTextContent("completed");
    expect(screen.getByTestId("description-value")).toHaveTextContent("test");
  });

  it("should handle form reset with multiple fields", () => {
    const TestForm = () => {
      const { reset } = useForm();

      return (
        <div>
          <Field name="firstName">
            {({ inputProps }) => <input data-testid="firstName" {...inputProps} />}
          </Field>

          <Field name="lastName">
            {({ inputProps }) => <input data-testid="lastName" {...inputProps} />}
          </Field>

          <button onClick={reset} data-testid="reset">
            Reset
          </button>
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { firstName: "John", lastName: "Doe" } }}>
        <TestForm />
      </AntlerRoot>
    );

    const firstNameInput = screen.getByTestId("firstName") as HTMLInputElement;
    const lastNameInput = screen.getByTestId("lastName") as HTMLInputElement;

    expect(firstNameInput.value).toBe("John");
    expect(lastNameInput.value).toBe("Doe");

    fireEvent.change(firstNameInput, { target: { value: "Jane" } });
    fireEvent.change(lastNameInput, { target: { value: "Smith" } });

    expect(firstNameInput.value).toBe("Jane");
    expect(lastNameInput.value).toBe("Smith");

    fireEvent.click(screen.getByTestId("reset"));

    expect(firstNameInput.value).toBe("John");
    expect(lastNameInput.value).toBe("Doe");
  });

  it("should handle dirty state tracking across form", () => {
    const TestForm = () => {
      const { store } = useForm();

      return (
        <div>
          <Field name="title">
            {({ inputProps }) => <input data-testid="title" {...inputProps} />}
          </Field>

          <Field name="description">
            {({ inputProps }) => <textarea data-testid="description" {...inputProps} />}
          </Field>

          <button
            onClick={() => {
              const dirty = store.isDirty();
              const elem = document.getElementById("dirty-result");
              if (elem) elem.textContent = dirty ? "dirty" : "clean";
            }}
            data-testid="check-dirty"
          >
            Check Dirty
          </button>
          <div id="dirty-result" data-testid="dirty"></div>
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { title: "Hello", description: "World" } }}>
        <TestForm />
      </AntlerRoot>
    );

    fireEvent.click(screen.getByTestId("check-dirty"));
    expect(screen.getByTestId("dirty")).toHaveTextContent("clean");

    fireEvent.change(screen.getByTestId("title"), {
      target: { value: "Modified" },
    });

    fireEvent.click(screen.getByTestId("check-dirty"));
    expect(screen.getByTestId("dirty")).toHaveTextContent("dirty");

    fireEvent.change(screen.getByTestId("title"), {
      target: { value: "Hello" },
    });

    fireEvent.click(screen.getByTestId("check-dirty"));
    expect(screen.getByTestId("dirty")).toHaveTextContent("clean");
  });

  it("should handle complex nested forms", () => {
    interface FormValues {
      user: {
        personal: {
          firstName: string;
          lastName: string;
        };
        contact: {
          email: string;
          phone: string;
        };
      };
    }

    const onSubmit = vi.fn();

    const TestForm = () => {
      const { submit } = useForm<FormValues>();

      return (
        <div>
          <Field name="user.personal.firstName">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="firstName" {...inputProps} />
                <div data-testid="firstName-value">{field.value}</div>
              </div>
            )}
          </Field>

          <Field name="user.personal.lastName">
            {({ inputProps }) => <input data-testid="lastName" {...inputProps} />}
          </Field>

          <Field name="user.contact.email">
            {({ inputProps }) => <input data-testid="email" {...inputProps} />}
          </Field>

          <Field name="user.contact.phone">
            {({ inputProps }) => <input data-testid="phone" {...inputProps} />}
          </Field>

          <button onClick={submit} data-testid="submit">
            Submit
          </button>
        </div>
      );
    };

    render(
      <AntlerRoot<FormValues>
        config={{
          initialValues: {
            user: {
              personal: { firstName: "John", lastName: "Doe" },
              contact: { email: "john@example.com", phone: "555-1234" },
            },
          },
          onSubmit,
        }}
      >
        <TestForm />
      </AntlerRoot>
    );

    const firstNameInput = screen.getByTestId("firstName") as HTMLInputElement;
    const emailInput = screen.getByTestId("email") as HTMLInputElement;

    expect(firstNameInput.value).toBe("John");
    expect(emailInput.value).toBe("john@example.com");
    expect(screen.getByTestId("firstName-value")).toHaveTextContent("John");

    fireEvent.change(firstNameInput, { target: { value: "Jane" } });

    expect(firstNameInput.value).toBe("Jane");
    expect(screen.getByTestId("firstName-value")).toHaveTextContent("Jane");
  });

  it("should handle form submission with validation errors", async () => {
    const onSubmit = vi.fn();
    const validate = vi.fn((values: { email: string }) => {
      const errors: Record<string, string> = {};
      if (!values.email?.includes("@")) {
        errors.email = "Invalid email";
      }
      return errors;
    });

    const TestForm = () => {
      const { submit } = useForm();
      const [submitError, setSubmitError] = React.useState<string | null>(null);

      const handleSubmit = async () => {
        try {
          setSubmitError(null);
          await submit();
        } catch (error) {
          setSubmitError((error as Error).message);
        }
      };

      return (
        <div>
          <Field name="email">
            {({ field, inputProps }) => (
              <div>
                <input data-testid="email" {...inputProps} />
                {field.error && <span data-testid="error">{field.error}</span>}
              </div>
            )}
          </Field>

          <button onClick={handleSubmit} data-testid="submit">
            Submit
          </button>

          {submitError && <div data-testid="submit-error">{submitError}</div>}
        </div>
      );
    };

    render(
      <AntlerRoot
        config={{
          initialValues: { email: "invalid" },
          onSubmit,
          validate,
        }}
      >
        <TestForm />
      </AntlerRoot>
    );

    fireEvent.click(screen.getByTestId("submit"));

    await waitFor(() => {
      expect(validate).toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();
      expect(screen.getByTestId("error")).toHaveTextContent("Invalid email");
    });
  });

  it("should handle multiple field updates in a single render", () => {
    const TestForm = () => {
      const { store } = useForm();

      const handleBulkUpdate = () => {
        store.setValue("field1", "value1");
        store.setValue("field2", "value2");
        store.setValue("field3", "value3");
      };

      return (
        <div>
          <Field name="field1">
            {({ field }) => <div data-testid="field1">{field.value}</div>}
          </Field>

          <Field name="field2">
            {({ field }) => <div data-testid="field2">{field.value}</div>}
          </Field>

          <Field name="field3">
            {({ field }) => <div data-testid="field3">{field.value}</div>}
          </Field>

          <button onClick={handleBulkUpdate} data-testid="bulk-update">
            Bulk Update
          </button>
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { field1: "", field2: "", field3: "" } }}>
        <TestForm />
      </AntlerRoot>
    );

    expect(screen.getByTestId("field1")).toHaveTextContent("");
    expect(screen.getByTestId("field2")).toHaveTextContent("");
    expect(screen.getByTestId("field3")).toHaveTextContent("");

    fireEvent.click(screen.getByTestId("bulk-update"));

    expect(screen.getByTestId("field1")).toHaveTextContent("value1");
    expect(screen.getByTestId("field2")).toHaveTextContent("value2");
    expect(screen.getByTestId("field3")).toHaveTextContent("value3");
  });

  it("should handle conditional field rendering", () => {
    const TestForm = () => {
      const [showEmail, setShowEmail] = React.useState(false);

      return (
        <div>
          <input
            type="checkbox"
            data-testid="show-email"
            checked={showEmail}
            onChange={(e) => setShowEmail(e.target.checked)}
          />

          {showEmail && (
            <Field name="email">
              {({ inputProps }) => <input data-testid="email" {...inputProps} />}
            </Field>
          )}
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { email: "" } }}>
        <TestForm />
      </AntlerRoot>
    );

    expect(screen.queryByTestId("email")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("show-email"));

    expect(screen.getByTestId("email")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("show-email"));

    expect(screen.queryByTestId("email")).not.toBeInTheDocument();
  });

  it("should handle array of fields", () => {
    const TestForm = () => {
      const { store } = useForm<{ items: string[] }>();
      const items = store.getValue("items") || [];

      return (
        <div>
          {items.map((_item: string, index: number) => (
            <Field key={index} name={`items.${index}`}>
              {({ inputProps }) => <input data-testid={`item-${index}`} {...inputProps} />}
            </Field>
          ))}
          <div data-testid="count">{items.length}</div>
        </div>
      );
    };

    render(
      <AntlerRoot config={{ initialValues: { items: ["Item 1", "Item 2", "Item 3"] } }}>
        <TestForm />
      </AntlerRoot>
    );

    expect(screen.getByTestId("count")).toHaveTextContent("3");
    expect((screen.getByTestId("item-0") as HTMLInputElement).value).toBe("Item 1");
    expect((screen.getByTestId("item-1") as HTMLInputElement).value).toBe("Item 2");
    expect((screen.getByTestId("item-2") as HTMLInputElement).value).toBe("Item 3");

    fireEvent.change(screen.getByTestId("item-0"), {
      target: { value: "Updated Item 1" },
    });

    expect((screen.getByTestId("item-0") as HTMLInputElement).value).toBe("Updated Item 1");
  });
});
