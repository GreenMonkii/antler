import "@/styles/form.css";
import { AntlerRoot, useField, useForm } from "@antler/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// Simulate API call to check username availability
const checkUsernameAvailability = async (username: string): Promise<boolean> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const takenUsernames = ["admin", "user", "test", "demo"];
  return !takenUsernames.includes(username.toLowerCase());
};

function SignupForm() {
  const { submit } = useForm();
  const username = useField("username");
  const email = useField("email");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    const checkUsername = async () => {
      const value = username.field.value;
      if (!value || value.length < 3) {
        setUsernameAvailable(null);
        return;
      }

      setIsCheckingUsername(true);
      try {
        const available = await checkUsernameAvailability(value);
        setUsernameAvailable(available);
        if (!available) {
          username.helpers.setError("Username is already taken");
        } else {
          username.helpers.setError(undefined);
        }
      } finally {
        setIsCheckingUsername(false);
      }
    };

    const timer = setTimeout(checkUsername, 500);
    return () => clearTimeout(timer);
  }, [username.field.value, username.helpers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameAvailable) {
      return;
    }
    try {
      await submit();
      toast.success("Account created!");
    } catch {
      // Mark all fields as touched to show validation errors
      username.helpers.setTouched(true);
      email.helpers.setTouched(true);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="info-box">
        <p>
          <strong>Try these usernames:</strong> "admin", "user", "test", "demo" are taken. Others
          are available.
        </p>
      </div>

      <div className="form-group">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username.field.value || ""}
          onChange={(e) => username.helpers.setValue(e.target.value)}
          onBlur={() => username.helpers.setTouched(true)}
          className={
            username.field.error && username.field.touched
              ? "error"
              : !isCheckingUsername && usernameAvailable === true
                ? "success"
                : ""
          }
        />
        {isCheckingUsername ? (
          <span className="info-message">Checking...</span>
        ) : usernameAvailable === true ? (
          <span className="success-message">Username is available</span>
        ) : username.field.error && username.field.touched ? (
          <span className="error-message">{username.field.error}</span>
        ) : null}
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

      <div className="form-actions">
        <button type="submit" disabled={isCheckingUsername || usernameAvailable === false}>
          Create Account
        </button>
      </div>
    </form>
  );
}

export default function AsyncValidationExample() {
  return (
    <div className="example">
      <h2>Async Validation</h2>
      <p>
        Sign up form with async username availability check. The validation is debounced and shows
        loading/success/error states.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            username: "",
            email: "",
          },
          validate: (values) => {
            const errors: Record<string, string> = {};

            if (!values.username) {
              errors.username = "Username is required";
            } else if (values.username.length < 3) {
              errors.username = "Username must be at least 3 characters";
            }

            if (!values.email) {
              errors.email = "Email is required";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
              errors.email = "Invalid email format";
            }

            return errors;
          },
          onSubmit: async (values) => {
            console.log("Signup submitted:", values);
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <SignupForm />
      </AntlerRoot>
    </div>
  );
}
