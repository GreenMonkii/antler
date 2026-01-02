import { useForm, useConditionalField, useFieldVisibility, useFieldRequired } from "@antler/react";

interface FormValues {
  userType: "individual" | "business";
  firstName: string;
  lastName: string;
  companyName: string;
  useShippingAddress: boolean;
  shippingAddress: string;
  billingAddress: string;
}

export function ConditionalFieldsExample() {
  const form = useForm<FormValues>();

  // Register conditional fields
  useConditionalField<FormValues>("companyName", {
    visibleWhen: (values) => values.userType === "business",
    requiredWhen: (values) => values.userType === "business",
  });

  useConditionalField<FormValues>("shippingAddress", {
    visibleWhen: (values) => values.useShippingAddress === true,
    requiredWhen: (values) => values.useShippingAddress === true,
  });

  // Use hooks to check visibility and required state
  const companyNameVisible = useFieldVisibility("companyName");
  const companyNameRequired = useFieldRequired("companyName");
  const shippingAddressVisible = useFieldVisibility("shippingAddress");
  const shippingAddressRequired = useFieldRequired("shippingAddress");

  const state = form.store.getState();

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "20px" }}>
      <h2>Conditional Fields Example</h2>
      <p>
        This example demonstrates how to show/hide fields and conditionally require them based on
        other field values.
      </p>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await form.store.submit();
        }}
      >
        {/* User Type Selection */}
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="userType">User Type:</label>
          <select
            id="userType"
            value={state.values.userType}
            onChange={(e) =>
              form.store.setValue("userType", e.target.value as "individual" | "business")
            }
            style={{
              display: "block",
              marginTop: "5px",
              padding: "8px",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <option value="individual">Individual</option>
            <option value="business">Business</option>
          </select>
        </div>

        {/* First Name */}
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="firstName">First Name:</label>
          <input
            id="firstName"
            type="text"
            value={state.values.firstName}
            onChange={(e) => form.store.setValue("firstName", e.target.value)}
            onBlur={() => form.store.setTouched("firstName", true)}
            style={{
              display: "block",
              marginTop: "5px",
              padding: "8px",
              width: "100%",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Last Name */}
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="lastName">Last Name:</label>
          <input
            id="lastName"
            type="text"
            value={state.values.lastName}
            onChange={(e) => form.store.setValue("lastName", e.target.value)}
            onBlur={() => form.store.setTouched("lastName", true)}
            style={{
              display: "block",
              marginTop: "5px",
              padding: "8px",
              width: "100%",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Company Name - Conditionally Shown */}
        {companyNameVisible && (
          <div
            style={{
              marginBottom: "20px",
              padding: "10px",
              backgroundColor: "#f0f0f0",
              borderRadius: "4px",
            }}
          >
            <label htmlFor="companyName">
              Company Name:
              {companyNameRequired && <span style={{ color: "red" }}> *</span>}
            </label>
            <input
              id="companyName"
              type="text"
              value={state.values.companyName}
              onChange={(e) => form.store.setValue("companyName", e.target.value)}
              onBlur={() => form.store.setTouched("companyName", true)}
              required={companyNameRequired}
              style={{
                display: "block",
                marginTop: "5px",
                padding: "8px",
                width: "100%",
                boxSizing: "border-box",
              }}
            />
            <small style={{ color: "#666", marginTop: "4px", display: "block" }}>
              This field appears only for business users and is required.
            </small>
          </div>
        )}

        {/* Use Shipping Address Toggle */}
        <div style={{ marginBottom: "20px" }}>
          <label>
            <input
              type="checkbox"
              checked={state.values.useShippingAddress}
              onChange={(e) => form.store.setValue("useShippingAddress", e.target.checked)}
            />
            Use different shipping address
          </label>
        </div>

        {/* Billing Address */}
        <div style={{ marginBottom: "20px" }}>
          <label htmlFor="billingAddress">Billing Address:</label>
          <input
            id="billingAddress"
            type="text"
            value={state.values.billingAddress}
            onChange={(e) => form.store.setValue("billingAddress", e.target.value)}
            onBlur={() => form.store.setTouched("billingAddress", true)}
            style={{
              display: "block",
              marginTop: "5px",
              padding: "8px",
              width: "100%",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Shipping Address - Conditionally Shown */}
        {shippingAddressVisible && (
          <div
            style={{
              marginBottom: "20px",
              padding: "10px",
              backgroundColor: "#f0f0f0",
              borderRadius: "4px",
            }}
          >
            <label htmlFor="shippingAddress">
              Shipping Address:
              {shippingAddressRequired && <span style={{ color: "red" }}> *</span>}
            </label>
            <input
              id="shippingAddress"
              type="text"
              value={state.values.shippingAddress}
              onChange={(e) => form.store.setValue("shippingAddress", e.target.value)}
              onBlur={() => form.store.setTouched("shippingAddress", true)}
              required={shippingAddressRequired}
              style={{
                display: "block",
                marginTop: "5px",
                padding: "8px",
                width: "100%",
                boxSizing: "border-box",
              }}
            />
            <small style={{ color: "#666", marginTop: "4px", display: "block" }}>
              This field appears only when "Use different shipping address" is checked and is
              required.
            </small>
          </div>
        )}

        <button
          type="submit"
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px",
          }}
        >
          Submit
        </button>
        <button
          type="button"
          onClick={() => form.store.reset()}
          style={{
            padding: "10px 20px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Reset
        </button>
      </form>

      {/* Form State Display */}
      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#f9f9f9",
          borderRadius: "4px",
        }}
      >
        <h3>Form State</h3>
        <pre style={{ fontSize: "12px", overflow: "auto" }}>
          {JSON.stringify(
            {
              values: state.values,
              touched: state.touched,
              errors: state.errors,
              formErrors: state.formErrors,
              isValid: Object.keys(state.errors).length === 0,
            },
            null,
            2
          )}
        </pre>
      </div>

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          backgroundColor: "#e8f4f8",
          borderRadius: "4px",
        }}
      >
        <h3>Conditional Field Info</h3>
        <ul style={{ margin: "0", paddingLeft: "20px" }}>
          <li>
            Company Name: <strong>{companyNameVisible ? "Visible" : "Hidden"}</strong>
            {companyNameVisible && `, Required: ${companyNameRequired ? "Yes" : "No"}`}
          </li>
          <li>
            Shipping Address: <strong>{shippingAddressVisible ? "Visible" : "Hidden"}</strong>
            {shippingAddressVisible && `, Required: ${shippingAddressRequired ? "Yes" : "No"}`}
          </li>
        </ul>
      </div>
    </div>
  );
}
