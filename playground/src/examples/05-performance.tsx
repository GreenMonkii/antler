import { RenderCounter } from "@/components/render-counter";
import "@/styles/form.css";
import { AntlerRoot, useField } from "@antler/react";

function EmailField() {
  const email = useField("email");

  return (
    <div className="form-group">
      <label htmlFor="email">
        Email
        <RenderCounter name="Email" />
      </label>
      <input
        id="email"
        type="email"
        value={email.field.value || ""}
        onChange={(e) => email.helpers.setValue(e.target.value)}
      />
    </div>
  );
}

function PasswordField() {
  const password = useField("password");

  return (
    <div className="form-group">
      <label htmlFor="password">
        Password
        <RenderCounter name="Password" />
      </label>
      <input
        id="password"
        type="password"
        value={password.field.value || ""}
        onChange={(e) => password.helpers.setValue(e.target.value)}
      />
    </div>
  );
}

function UsernameField() {
  const username = useField("username");

  return (
    <div className="form-group">
      <label htmlFor="username">
        Username
        <RenderCounter name="Username" />
      </label>
      <input
        id="username"
        type="text"
        value={username.field.value || ""}
        onChange={(e) => username.helpers.setValue(e.target.value)}
      />
    </div>
  );
}

function PerformanceForm() {
  return (
    <>
      <div className="info-box">
        <p>
          <strong>Watch the render counters!</strong> When you type in one field, only that field's
          component re-renders. Other fields remain unchanged.
        </p>
      </div>

      <EmailField />
      <PasswordField />
      <UsernameField />

      <div
        className="info-box"
        style={{
          marginTop: "2rem",
          background: "#f0fdf4",
          borderColor: "#bbf7d0",
        }}
      >
        <p style={{ color: "#15803d" }}>
          ✓ Performance Win: With fine-grained subscriptions, forms with hundreds of fields remain
          fast because only changed fields re-render.
        </p>
      </div>
    </>
  );
}

export default function PerformanceExample() {
  return (
    <div className="example">
      <h2>Performance Demo</h2>
      <p>
        Demonstrates fine-grained reactivity. Each field component only re-renders when its specific
        value changes, not when other fields change.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            email: "",
            password: "",
            username: "",
          },
        }}
      >
        <PerformanceForm />
      </AntlerRoot>
    </div>
  );
}
