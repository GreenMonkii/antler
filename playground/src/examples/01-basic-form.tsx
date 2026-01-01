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
      // Mark all fields as touched to show validation errors
      email.helpers.setTouched(true);
      password.helpers.setTouched(true);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
