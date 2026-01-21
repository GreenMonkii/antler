import { AntlerRoot, useField, useForm } from "@antler/react";
import "@/styles/form.css";
import { toast } from "sonner";

function ProfileForm() {
  const { submit, store } = useForm();
  const firstName = useField("user.profile.firstName");
  const lastName = useField("user.profile.lastName");
  const bio = useField("user.profile.bio");
  const street = useField("user.address.street");
  const city = useField("user.address.city");
  const zipCode = useField("user.address.zipCode");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit();
      toast.success("Profile saved!");
    } catch {
      // Errors are automatically displayed - all fields touched on failed validation
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <h3>Personal Information</h3>
        <div className="field-row">
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input id="firstName" type="text" {...firstName.inputProps} />
            {firstName.field.error && firstName.field.touched && (
              <span className="error-message">{firstName.field.error}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="lastName">Last Name</label>
            <input id="lastName" type="text" {...lastName.inputProps} />
            {lastName.field.error && lastName.field.touched && (
              <span className="error-message">{lastName.field.error}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="bio">Bio</label>
          <textarea id="bio" rows={4} {...bio.inputProps} />
          {bio.field.error && bio.field.touched && (
            <span className="error-message">{bio.field.error}</span>
          )}
        </div>

        <h3>Address</h3>
        <div className="form-group">
          <label htmlFor="street">Street Address</label>
          <input id="street" type="text" {...street.inputProps} />
          {street.field.error && street.field.touched && (
            <span className="error-message">{street.field.error}</span>
          )}
        </div>

        <div className="field-row">
          <div className="form-group">
            <label htmlFor="city">City</label>
            <input id="city" type="text" {...city.inputProps} />
            {city.field.error && city.field.touched && (
              <span className="error-message">{city.field.error}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="zipCode">ZIP Code</label>
            <input id="zipCode" type="text" {...zipCode.inputProps} />
            {zipCode.field.error && zipCode.field.touched && (
              <span className="error-message">{zipCode.field.error}</span>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit">Save Profile</button>
        </div>
      </form>

      <div className="state-inspector">
        <h3>Current State</h3>
        <pre>{JSON.stringify(store.getState().values, null, 2)}</pre>
      </div>
    </>
  );
}

export default function NestedFieldsExample() {
  return (
    <div className="example">
      <h2>Nested Fields</h2>
      <p>
        User profile form with nested data structure. Uses dot notation like
        <code> user.profile.firstName</code> and <code>user.address.city</code>.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            user: {
              profile: {
                firstName: "",
                lastName: "",
                bio: "",
              },
              address: {
                street: "",
                city: "",
                zipCode: "",
              },
            },
          },
          validate: (values) => {
            const errors: Record<string, string> = {};

            if (!values.user?.profile?.firstName) {
              errors["user.profile.firstName"] = "Required";
            }
            if (!values.user?.profile?.lastName) {
              errors["user.profile.lastName"] = "Required";
            }
            if (!values.user?.address?.city) {
              errors["user.address.city"] = "Required";
            }

            return errors;
          },
          onSubmit: async (values) => {
            console.log("Profile submitted:", values);
            await new Promise((resolve) => setTimeout(resolve, 500));
          },
        }}
      >
        <ProfileForm />
      </AntlerRoot>
    </div>
  );
}
