import BasicForm from "@/examples/01-basic-form";
import ValidationZod from "@/examples/02-validation-zod";
import NestedFields from "@/examples/03-nested-fields";
import ArrayFields from "@/examples/04-array-fields";
import Performance from "@/examples/05-performance";
import FieldComponent from "@/examples/06-field-component";
import AsyncValidation from "@/examples/07-async-validation";
import FormErrors from "@/examples/08-form-errors";
import FieldArrayHook from "@/examples/09-field-array-hook";
import FieldValidation from "@/examples/10-field-validation";
import { ConditionalFieldsExample } from "@/examples/11-conditional-fields";
import { ComputedFieldsExample } from "@/examples/12-computed-fields";
import "@/styles/app.css";
import { useState } from "react";
import { Toaster } from "sonner";

type ExampleKey =
  | "basic"
  | "zod"
  | "nested"
  | "array"
  | "performance"
  | "field"
  | "async"
  | "fieldarray"
  | "fieldvalidation"
  | "conditional"
  | "computed";

const examples = {
  basic: { title: "01. Basic Form", component: BasicForm },
  zod: { title: "02. Zod Validation", component: ValidationZod },
  nested: { title: "03. Nested Fields", component: NestedFields },
  array: { title: "04. Array Fields", component: ArrayFields },
  performance: { title: "05. Performance Demo", component: Performance },
  field: { title: "06. Field Component", component: FieldComponent },
  async: { title: "07. Async Validation", component: AsyncValidation },
  errors: { title: "08. Form Errors", component: FormErrors },
  fieldarray: { title: "09. Field Array Hook", component: FieldArrayHook },
  fieldvalidation: { title: "10. Field Validation", component: FieldValidation },
  conditional: { title: "11. Conditional Fields", component: ConditionalFieldsExample },
  computed: { title: "12. Computed Fields", component: ComputedFieldsExample },
};

function App() {
  const [activeExample, setActiveExample] = useState<ExampleKey>("basic");

  const ActiveComponent = examples[activeExample].component;

  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          unstyled: true,
          classNames: { toast: "sonner-toast" },
        }}
      />
      <header className="header">
        <h1>Antler Playground</h1>
        <p>Headless, framework-agnostic form engine</p>
      </header>

      <div className="container">
        <nav className="sidebar">
          <h2>Examples</h2>
          <ul>
            {Object.entries(examples).map(([key, { title }]) => (
              <li key={key}>
                <button
                  className={activeExample === key ? "active" : ""}
                  onClick={() => setActiveExample(key as ExampleKey)}
                >
                  {title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="main">
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}

export default App;
