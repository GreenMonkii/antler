import "@/styles/form.css";
import { AntlerRoot, useField, useForm } from "@antler/react";
import { toast } from "sonner";

function LoginForm() {
  const { submit } = useForm();
  const email = useField("email");
  const password = useField("password");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      toast.success("Form submitted successfully!");
    } catch {
      // Validation errors are automatically displayed via auto-touched fields
      toast.error("Please fix validation errors");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...email.inputProps}
          className={email.field.error && email.field.touched ? "error" : ""}
        />
        {email.field.error && email.field.touched && (
          <span className="error-message">{email.field.error}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          {...password.inputProps}
          className={password.field.error && password.field.touched ? "error" : ""}
        />
        {password.field.error && password.field.touched && (
          <span className="error-message">{password.field.error}</span>
        )}
      </div>

      <div className="form-actions">
        <button type="submit">Login</button>
      </div>
    </form>
  );
}

export default function BasicFormExample() {
  return (
    <div className="example">
      <h2>Basic Form</h2>
      <p>
        A simple login form demonstrating basic usage of Antler with email and password fields,
        validation, and submit handling.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            email: "",
            password: "",
          },
          validate: (values) => {
            const errors: Record<string, string> = {};

            if (!values.email) {
              errors.email = "Email is required";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
              errors.email = "Invalid email format";
            }

            if (!values.password) {
              errors.password = "Password is required";
            } else if (values.password.length < 6) {
              errors.password = "Password must be at least 6 characters";
            }

            return errors;
          },
          clearErrorsOnSubmit: true,
          fieldValidators: {
            email: {
              validate: (value) => {
                if (!value) return "Email is required";
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Invalid email format";
                return undefined;
              },
              validateOnChange: true,
              clearErrorOnChange: true,
            },
            password: {
              validate: (value) => {
                if (!value) return "Password is required";
                if (value.length < 6) return "Password must be at least 6 characters";
                return undefined;
              },
              validateOnChange: true,
              clearErrorOnChange: true,
            },
          },
          onSubmit: async (values) => {
            console.log("Login submitted:", values);
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <LoginForm />
      </AntlerRoot>
    </div>
  );
}
