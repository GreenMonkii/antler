import "@/styles/form.css";
import { AntlerRoot, Field, useForm } from "@antler/react";
import { toast } from "sonner";

function ContactForm() {
  const { submit, touchAll } = useForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      toast.success("Message sent!");
    } catch {
      touchAll();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Field name="name">
        {({ field, inputProps }) => (
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              {...inputProps}
              className={field.error && field.touched ? "error" : ""}
            />
            {field.error && field.touched && <span className="error-message">{field.error}</span>}
          </div>
        )}
      </Field>

      <Field name="email">
        {({ field, helpers }) => (
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={field.value || ""}
              onChange={(e) => helpers.setValue(e.target.value)}
              onBlur={() => helpers.setTouched(true)}
              className={field.error && field.touched ? "error" : ""}
            />
            {field.error && field.touched && <span className="error-message">{field.error}</span>}
          </div>
        )}
      </Field>

      <Field name="subject">
        {({ field, inputProps }) => (
          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <select
              id="subject"
              {...inputProps}
              className={field.error && field.touched ? "error" : ""}
            >
              <option value="">Select a subject</option>
              <option value="general">General Inquiry</option>
              <option value="support">Support</option>
              <option value="feedback">Feedback</option>
            </select>
            {field.error && field.touched && <span className="error-message">{field.error}</span>}
          </div>
        )}
      </Field>

      <Field name="message">
        {({ field, helpers }) => (
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              rows={5}
              value={field.value || ""}
              onChange={(e) => helpers.setValue(e.target.value)}
              onBlur={() => helpers.setTouched(true)}
              className={field.error && field.touched ? "error" : ""}
            />
            {field.error && field.touched && <span className="error-message">{field.error}</span>}
          </div>
        )}
      </Field>

      <Field name="subscribe">
        {({ field, helpers }) => (
          <div className="form-group">
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                checked={field.value || false}
                onChange={(e) => helpers.setValue(e.target.checked)}
                style={{ width: "auto" }}
              />
              Subscribe to newsletter
            </label>
          </div>
        )}
      </Field>

      <div className="form-actions">
        <button type="submit">Send Message</button>
      </div>
    </form>
  );
}

export default function FieldComponentExample() {
  return (
    <div className="example">
      <h2>Field Component</h2>
      <p>
        Using the <code>&lt;Field&gt;</code> render prop component for cleaner code. The{" "}
        <code>inputProps</code> shorthand provides value, onChange, and onBlur automatically.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            name: "",
            email: "",
            subject: "",
            message: "",
            subscribe: false,
          },
          validate: (values) => {
            const errors: Record<string, string> = {};

            if (!values.name) {
              errors.name = "Name is required";
            }
            if (!values.email) {
              errors.email = "Email is required";
            }
            if (!values.message) {
              errors.message = "Message is required";
            }

            return errors;
          },
          validateOnChange: true,
          validateOnBlur: true,
          onSubmit: async (values) => {
            console.log("Contact form submitted:", values);
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <ContactForm />
      </AntlerRoot>
    </div>
  );
}
