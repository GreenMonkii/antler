import { AntlerRoot, useField, useForm } from "@antler/react";
import { z } from "zod";
import "@/styles/form.css";
import { toast } from "sonner";

const registrationSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

function RegistrationForm() {
  const { submit } = useForm();
  const username = useField("username");
  const email = useField("email");
  const password = useField("password");
  const confirmPassword = useField("confirmPassword");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      toast.success("Registration successful!");
    } catch {
      // Mark all fields as touched to show validation errors
      username.helpers.setTouched(true);
      email.helpers.setTouched(true);
      password.helpers.setTouched(true);
      confirmPassword.helpers.setTouched(true);
    }
  };

  const fields = [
    { label: "Username", field: username, id: "username", type: "text" },
    { label: "Email", field: email, id: "email", type: "email" },
    { label: "Password", field: password, id: "password", type: "password" },
    { label: "Confirm Password", field: confirmPassword, id: "confirmPassword", type: "password" },
  ];

  return (
    <form onSubmit={handleSubmit}>
      {fields.map(({ label, field, id, type }) => (
        <div key={id} className="form-group">
          <label htmlFor={id}>{label}</label>
          <input
            id={id}
            type={type}
            value={field.field.value || ""}
            onChange={(e) => field.helpers.setValue(e.target.value)}
            onBlur={() => field.helpers.setTouched(true)}
            className={field.field.error && field.field.touched ? "error" : ""}
          />
          {field.field.error && field.field.touched && (
            <span className="error-message">{field.field.error}</span>
          )}
        </div>
      ))}

      <div className="form-actions">
        <button type="submit">Register</button>
      </div>
    </form>
  );
}

export default function ValidationZodExample() {
  return (
    <div className="example">
      <h2>Zod Validation</h2>
      <p>
        Registration form with Zod schema validation. Shows email format validation, password
        strength requirements, and password confirmation matching.
      </p>

      <div className="info-box">
        <p>
          <strong>Try it:</strong> Enter mismatched passwords or invalid email to see validation in
          action.
        </p>
      </div>

      <AntlerRoot
        config={{
          initialValues: {
            username: "",
            email: "",
            password: "",
            confirmPassword: "",
          },
          validate: (values) => {
            try {
              registrationSchema.parse(values);
              return {};
            } catch (error) {
              if (error instanceof z.ZodError) {
                const errors: Record<string, string> = {};
                error.issues.forEach((issue) => {
                  const path = issue.path.join(".");
                  errors[path] = issue.message;
                });
                return errors;
              }
              return {};
            }
          },
          onSubmit: async (values) => {
            console.log("Registration submitted:", values);
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <RegistrationForm />
      </AntlerRoot>
    </div>
  );
}
