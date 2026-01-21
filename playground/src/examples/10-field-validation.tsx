import "@/styles/form.css";
import { AntlerRoot, useField, useFieldValidators, useForm } from "@antler/react";
import { useState } from "react";

interface FormData {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
}

function FieldValidationForm() {
  const { store, submit } = useForm<FormData>();
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Set up field-level validators with validateOnChange and validateOnBlur
  useFieldValidators({
    email: {
      validate: (value: string) => {
        if (!value) return "Email is required";
        if (!value.includes("@")) return "Must be a valid email";
        return undefined;
      },
      validateOnChange: true,
      validateOnBlur: true,
      debounceMs: 300,
    },
    password: {
      validate: (value: string) => {
        if (!value) return "Password is required";
        if (value.length < 8) return "Must be at least 8 characters";
        if (!/[A-Z]/.test(value)) return "Must include an uppercase letter";
        if (!/[0-9]/.test(value)) return "Must include a number";
        return undefined;
      },
      validateOnChange: true,
      debounceMs: 500,
    },
    confirmPassword: {
      validate: (value: string) => {
        if (!value) return "Please confirm your password";
        const password = store.getValue("password");
        if (value !== password) return "Passwords do not match";
        return undefined;
      },
      validateOnChange: true,
      validateOnBlur: true,
      debounceMs: 200,
    },
    username: {
      validate: async (value: string) => {
        if (!value) return "Username is required";
        if (value.length < 3) return "Username must be at least 3 characters";
        if (!/^[a-zA-Z0-9_-]+$/.test(value))
          return "Username can only contain letters, numbers, hyphens, and underscores";

        // Simulate async validation (checking if username is taken)
        await new Promise((resolve) => setTimeout(resolve, 500));
        const takenUsernames = ["admin", "root", "test", "demo"];
        if (takenUsernames.includes(value.toLowerCase())) {
          return "This username is already taken";
        }
        return undefined;
      },
      validateOnChange: true,
      validateOnBlur: true,
      debounceMs: 600,
    },
  });

  const emailField = useField<string>("email");
  const passwordField = useField<string>("password");
  const confirmPasswordField = useField<string>("confirmPassword");
  const usernameField = useField<string>("username");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
    } catch {
      // Form validation failed
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="info-box">
        <p>
          <strong>Field-Level Validation:</strong> Each field validates independently with
          <code>validateOnChange</code> and <code>validateOnBlur</code> triggers. Debouncing
          prevents excessive validation calls.
        </p>
      </div>

      {isSubmitted && (
        <div className="info-box" style={{ backgroundColor: "#d4edda", color: "#155724" }}>
          <strong>✓ Form submitted successfully!</strong>
        </div>
      )}

      {/* Email Field */}
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          placeholder="user@example.com"
          value={emailField.field.value || ""}
          onChange={(e) => emailField.helpers.setValue(e.target.value)}
          onBlur={() => emailField.helpers.setTouched(true)}
          style={{
            borderColor:
              emailField.field.touched && emailField.field.error
                ? "#dc3545"
                : emailField.field.touched
                  ? "#28a745"
                  : "#ced4da",
          }}
        />
        {emailField.field.error && emailField.field.touched && (
          <span className="error-message">{emailField.field.error}</span>
        )}
        {!emailField.field.error && emailField.field.touched && (
          <span style={{ color: "#28a745", fontSize: "0.875rem" }}>✓ Looks good</span>
        )}
      </div>

      {/* Username Field */}
      <div className="form-group">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          placeholder="john_doe"
          value={usernameField.field.value || ""}
          onChange={(e) => usernameField.helpers.setValue(e.target.value)}
          onBlur={() => usernameField.helpers.setTouched(true)}
          style={{
            borderColor:
              usernameField.field.touched && usernameField.field.error
                ? "#dc3545"
                : usernameField.field.touched
                  ? "#28a745"
                  : "#ced4da",
          }}
        />
        {usernameField.field.error && usernameField.field.touched && (
          <span className="error-message">{usernameField.field.error}</span>
        )}
        {!usernameField.field.error && usernameField.field.touched && (
          <span style={{ color: "#28a745", fontSize: "0.875rem" }}>✓ Available</span>
        )}
      </div>

      {/* Password Field */}
      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          placeholder="At least 8 characters with uppercase and number"
          value={passwordField.field.value || ""}
          onChange={(e) => passwordField.helpers.setValue(e.target.value)}
          onBlur={() => passwordField.helpers.setTouched(true)}
          style={{
            borderColor:
              passwordField.field.touched && passwordField.field.error
                ? "#dc3545"
                : passwordField.field.touched
                  ? "#28a745"
                  : "#ced4da",
          }}
        />
        {passwordField.field.error && passwordField.field.touched && (
          <span className="error-message">{passwordField.field.error}</span>
        )}
      </div>

      {/* Confirm Password Field */}
      <div className="form-group">
        <label htmlFor="confirmPassword">Confirm Password</label>
        <input
          id="confirmPassword"
          type="password"
          placeholder="Re-enter your password"
          value={confirmPasswordField.field.value || ""}
          onChange={(e) => confirmPasswordField.helpers.setValue(e.target.value)}
          onBlur={() => confirmPasswordField.helpers.setTouched(true)}
          style={{
            borderColor:
              confirmPasswordField.field.touched && confirmPasswordField.field.error
                ? "#dc3545"
                : confirmPasswordField.field.touched
                  ? "#28a745"
                  : "#ced4da",
          }}
        />
        {confirmPasswordField.field.error && confirmPasswordField.field.touched && (
          <span className="error-message">{confirmPasswordField.field.error}</span>
        )}
        {!confirmPasswordField.field.error && confirmPasswordField.field.touched && (
          <span style={{ color: "#28a745", fontSize: "0.875rem" }}>✓ Passwords match</span>
        )}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          disabled={
            !emailField.field.value ||
            !passwordField.field.value ||
            !confirmPasswordField.field.value ||
            !usernameField.field.value ||
            !!emailField.field.error ||
            !!passwordField.field.error ||
            !!confirmPasswordField.field.error ||
            !!usernameField.field.error
          }
        >
          Sign Up
        </button>
      </div>

      <div className="state-inspector">
        <h3>Form State</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div>
            <h4>Values</h4>
            <pre>
              {JSON.stringify(
                {
                  email: store.getValue("email"),
                  username: store.getValue("username"),
                  password: "***",
                  confirmPassword: "***",
                },
                null,
                2
              )}
            </pre>
          </div>
          <div>
            <h4>Errors</h4>
            <pre>
              {JSON.stringify(
                {
                  email: store.getError("email"),
                  username: store.getError("username"),
                  password: store.getError("password"),
                  confirmPassword: store.getError("confirmPassword"),
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </div>
    </form>
  );
}

export default function FieldValidationExample() {
  return (
    <div className="example">
      <h2>Field-Level Validation</h2>
      <p>
        Demonstrates <code>useFieldValidators</code> hook for validating individual fields with
        <code>validateOnChange</code>, <code>validateOnBlur</code>, and debouncing. Each field
        validates independently without running form-wide validation.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            email: "",
            password: "",
            confirmPassword: "",
            username: "",
          },
          onSubmit: async (values) => {
            console.log("Form submitted with values:", values);
          },
        }}
      >
        <FieldValidationForm />
      </AntlerRoot>
    </div>
  );
}
