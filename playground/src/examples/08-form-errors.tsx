import "@/styles/form.css";
import type { FormError, ValidatorResult } from "@antler/core";
import { AntlerRoot, useField, useForm, useFormErrors } from "@antler/react";
import { toast } from "sonner";

function RegistrationFormWithFormErrors() {
  const { submit, store, touchAll } = useForm();
  const { hasFormErrors, getErrorsByType } = useFormErrors();
  const password = useField("password");
  const confirmPassword = useField("confirmPassword");
  const email = useField("email");
  const username = useField("username");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      toast.success("Registration successful!");
    } catch {
      touchAll();
      toast.error("Please fix all errors and try again");
    }
  };

  const serverErrors = getErrorsByType("server");
  const validationErrors = getErrorsByType("validation");

  return (
    <form onSubmit={handleSubmit}>
      <div className="info-box">
        <p>
          <strong>This example shows:</strong>
        </p>
        <ul className="info-list">
          <li>Cross-field validation (password matching)</li>
          <li>Form-level error display</li>
          <li>Error categorization by type</li>
          <li>Server error simulation</li>
        </ul>
      </div>

      {hasFormErrors && (
        <div className="form-errors-container">
          <h3>Form Errors</h3>
          {serverErrors.length > 0 && (
            <div className="form-errors-section">
              <strong>Server Errors:</strong>
              <ul className="form-errors-list">
                {serverErrors.map((error) => (
                  <li key={error.id}>{error.message}</li>
                ))}
              </ul>
            </div>
          )}
          {validationErrors.length > 0 && (
            <div className="form-errors-section">
              <strong>Validation Errors:</strong>
              <ul className="form-errors-list">
                {validationErrors.map((error) => (
                  <li key={error.id}>
                    {error.message}
                    {error.fields && error.fields.length > 0 && (
                      <span className="form-error-fields">
                        {" "}
                        (affects: {error.fields.join(", ")})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username.field.value || ""}
          onChange={(e) => username.helpers.setValue(e.target.value)}
          onBlur={() => username.helpers.setTouched(true)}
          className={username.field.error && username.field.touched ? "error" : ""}
        />
        {username.field.error && username.field.touched && (
          <span className="error-message">{username.field.error}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email.field.value || ""}
          onChange={(e) => email.helpers.setValue(e.target.value)}
          onBlur={() => email.helpers.setTouched(true)}
          className={email.field.error && email.field.touched ? "error" : ""}
        />
        {email.field.error && email.field.touched && (
          <span className="error-message">{email.field.error}</span>
        )}
      </div>

      <div className="field-row">
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password.field.value || ""}
            onChange={(e) => password.helpers.setValue(e.target.value)}
            onBlur={() => password.helpers.setTouched(true)}
            className={password.field.error && password.field.touched ? "error" : ""}
          />
          {password.field.error && password.field.touched && (
            <span className="error-message">{password.field.error}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword.field.value || ""}
            onChange={(e) => confirmPassword.helpers.setValue(e.target.value)}
            onBlur={() => confirmPassword.helpers.setTouched(true)}
            className={confirmPassword.field.error && confirmPassword.field.touched ? "error" : ""}
          />
          {confirmPassword.field.error && confirmPassword.field.touched && (
            <span className="error-message">{confirmPassword.field.error}</span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" disabled={hasFormErrors}>
          Register
        </button>
        <button type="button" className="btn-secondary" onClick={() => store.clearFormErrors()}>
          Clear Form Errors
        </button>
      </div>
    </form>
  );
}

export default function FormErrorsExample() {
  return (
    <div className="example">
      <h2>Form-Level Errors</h2>
      <p>
        Advanced form with cross-field validation and form-level error management. Demonstrates
        error categorization and server error simulation.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            username: "",
            email: "",
            password: "",
            confirmPassword: "",
          },
          validate: (values): ValidatorResult => {
            const fieldErrors: Record<string, string> = {};
            const formErrors: FormError[] = [];

            // Field validation
            if (!values.username) {
              fieldErrors.username = "Username is required";
            } else if (values.username.length < 3) {
              fieldErrors.username = "Username must be at least 3 characters";
            }

            if (!values.email) {
              fieldErrors.email = "Email is required";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
              fieldErrors.email = "Invalid email format";
            }

            if (!values.password) {
              fieldErrors.password = "Password is required";
            } else if (values.password.length < 8) {
              fieldErrors.password = "Password must be at least 8 characters";
            }

            if (!values.confirmPassword) {
              fieldErrors.confirmPassword = "Please confirm your password";
            }

            // Cross-field validation (form-level error)
            if (
              values.password &&
              values.confirmPassword &&
              values.password !== values.confirmPassword
            ) {
              formErrors.push({
                id: "password_mismatch",
                message: "Passwords do not match",
                type: "validation",
                fields: ["password", "confirmPassword"],
              });
            }

            // Simulate server error (e.g., email already taken)
            if (values.email.toLowerCase() === "admin@example.com") {
              formErrors.push({
                id: "email_taken",
                message: "This email is already registered",
                type: "server",
                fields: ["email"],
              });
            }

            return {
              fieldErrors,
              formErrors,
            };
          },
          onSubmit: async (values) => {
            console.log("Registration submitted:", values);
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <RegistrationFormWithFormErrors />
      </AntlerRoot>
    </div>
  );
}
