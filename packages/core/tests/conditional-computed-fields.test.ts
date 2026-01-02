import { beforeEach, describe, expect, it } from "vitest";
import { FormStore } from "../src/store/form-store";
import { ComputedFieldConfig, ConditionalFieldConfig } from "../src/store/types";

interface TestFormValues {
  userType: "individual" | "business";
  useShippingAddress: boolean;
  firstName: string;
  lastName: string;
  fullName: string;
  companyName: string;
  shippingAddress: string;
  billingAddress: string;
  quantity: number;
  price: number;
  total: number;
}

describe("Conditional Fields", () => {
  let store: FormStore<TestFormValues>;
  const initialValues: TestFormValues = {
    userType: "individual",
    useShippingAddress: false,
    firstName: "John",
    lastName: "Doe",
    fullName: "",
    companyName: "",
    shippingAddress: "",
    billingAddress: "123 Main St",
    quantity: 1,
    price: 100,
    total: 0,
  };

  beforeEach(() => {
    store = new FormStore({
      initialValues,
    });
  });

  describe("Field Visibility", () => {
    it("should show field by default when no condition is set", () => {
      expect(store.isFieldVisible("firstName")).toBe(true);
    });

    it("should hide field when visibleWhen returns false", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.useShippingAddress === true,
      };
      store.setConditionalField("shippingAddress", config);

      expect(store.isFieldVisible("shippingAddress")).toBe(false);
    });

    it("should show field when visibleWhen returns true", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.useShippingAddress === true,
      };
      store.setConditionalField("shippingAddress", config);

      store.setValue("useShippingAddress", true);

      expect(store.isFieldVisible("shippingAddress")).toBe(true);
    });

    it("should dynamically update visibility when dependency changes", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.userType === "business",
      };
      store.setConditionalField("companyName", config);

      expect(store.isFieldVisible("companyName")).toBe(false);

      store.setValue("userType", "business");
      expect(store.isFieldVisible("companyName")).toBe(true);

      store.setValue("userType", "individual");
      expect(store.isFieldVisible("companyName")).toBe(false);
    });

    it("should remove conditional field config when removeConditionalField is called", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.useShippingAddress === true,
      };
      store.setConditionalField("shippingAddress", config);
      store.removeConditionalField("shippingAddress");

      expect(store.isFieldVisible("shippingAddress")).toBe(true);
    });
  });

  describe("Field Requirements", () => {
    it("should not be required by default", () => {
      expect(store.isFieldRequired("companyName")).toBe(false);
    });

    it("should be required when requiredWhen returns true", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        requiredWhen: (values) => values.userType === "business",
      };
      store.setConditionalField("companyName", config);

      expect(store.isFieldRequired("companyName")).toBe(false);

      store.setValue("userType", "business");
      expect(store.isFieldRequired("companyName")).toBe(true);
    });

    it("should support both visibility and required conditions", () => {
      const config: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.useShippingAddress === true,
        requiredWhen: (values) => values.useShippingAddress === true,
      };
      store.setConditionalField("shippingAddress", config);

      expect(store.isFieldVisible("shippingAddress")).toBe(false);
      expect(store.isFieldRequired("shippingAddress")).toBe(false);

      store.setValue("useShippingAddress", true);

      expect(store.isFieldVisible("shippingAddress")).toBe(true);
      expect(store.isFieldRequired("shippingAddress")).toBe(true);
    });
  });

  describe("Multiple Conditional Fields", () => {
    it("should manage multiple conditional fields independently", () => {
      const shippingConfig: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.useShippingAddress === true,
      };
      const companyConfig: ConditionalFieldConfig<TestFormValues> = {
        visibleWhen: (values) => values.userType === "business",
      };

      store.setConditionalField("shippingAddress", shippingConfig);
      store.setConditionalField("companyName", companyConfig);

      expect(store.isFieldVisible("shippingAddress")).toBe(false);
      expect(store.isFieldVisible("companyName")).toBe(false);

      store.setValue("useShippingAddress", true);
      expect(store.isFieldVisible("shippingAddress")).toBe(true);
      expect(store.isFieldVisible("companyName")).toBe(false);

      store.setValue("userType", "business");
      expect(store.isFieldVisible("shippingAddress")).toBe(true);
      expect(store.isFieldVisible("companyName")).toBe(true);
    });
  });
});

describe("Computed Fields", () => {
  let store: FormStore<TestFormValues>;
  const initialValues: TestFormValues = {
    userType: "individual",
    useShippingAddress: false,
    firstName: "John",
    lastName: "Doe",
    fullName: "",
    companyName: "",
    shippingAddress: "",
    billingAddress: "123 Main St",
    quantity: 1,
    price: 100,
    total: 0,
  };

  beforeEach(() => {
    store = new FormStore({
      initialValues,
    });
  });

  describe("Basic Computation", () => {
    it("should compute field value from dependency changes", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        dependencies: ["firstName", "lastName"],
      };

      store.setComputedField("fullName", config);

      expect(store.getValue("fullName")).toBe("John Doe");
    });

    it("should update computed value when dependency changes", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        dependencies: ["firstName", "lastName"],
      };

      store.setComputedField("fullName", config);

      store.setValue("firstName", "Jane");
      expect(store.getValue("fullName")).toBe("Jane Doe");

      store.setValue("lastName", "Smith");
      expect(store.getValue("fullName")).toBe("Jane Smith");
    });

    it("should recompute on any change when no dependencies are specified", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
      };

      store.setComputedField("fullName", config);

      store.setValue("firstName", "Alice");
      expect(store.getValue("fullName")).toBe("Alice Doe");
    });

    it("should not update if dependencies do not match changed path", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        dependencies: ["firstName", "lastName"],
      };

      store.setComputedField("fullName", config);
      const initialValue = store.getValue("fullName");

      store.setValue("companyName", "ACME Corp");
      expect(store.getValue("fullName")).toBe(initialValue);
    });
  });

  describe("Arithmetic Computation", () => {
    it("should compute arithmetic values", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => values.quantity * values.price,
        dependencies: ["quantity", "price"],
      };

      store.setComputedField("total", config);

      expect(store.getValue("total")).toBe(100);

      store.setValue("quantity", 5);
      expect(store.getValue("total")).toBe(500);

      store.setValue("price", 50);
      expect(store.getValue("total")).toBe(250);
    });
  });

  describe("Conditional Computation", () => {
    it("should support conditional logic in compute function", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) =>
          values.useShippingAddress ? values.shippingAddress : values.billingAddress,
        dependencies: ["useShippingAddress", "shippingAddress", "billingAddress"],
      };

      store.setComputedField("fullName", config);

      expect(store.getValue("fullName")).toBe("123 Main St");

      store.setValue("useShippingAddress", true);
      expect(store.getValue("fullName")).toBe("");

      store.setValue("shippingAddress", "456 Oak Ave");
      expect(store.getValue("fullName")).toBe("456 Oak Ave");
    });
  });

  describe("Computed Field Lifecycle", () => {
    it("should initialize computed field with autoUpdate=true", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        autoUpdate: true,
      };

      store.setComputedField("fullName", config);

      expect(store.getValue("fullName")).toBe("John Doe");
    });

    it("should not initialize computed field with autoUpdate=false", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        autoUpdate: false,
      };

      store.setComputedField("fullName", config);

      // Should remain at initial value (empty string)
      expect(store.getValue("fullName")).toBe("");
    });

    it("should remove computed field when removeComputedField is called", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        dependencies: ["firstName", "lastName"],
      };

      store.setComputedField("fullName", config);
      store.removeComputedField("fullName");

      store.setValue("firstName", "Alice");

      // Value should not be updated anymore
      expect(store.getValue("fullName")).toBe("John Doe");
    });
  });

  describe("Multiple Computed Fields", () => {
    it("should manage multiple computed fields independently", () => {
      const fullNameConfig: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
        dependencies: ["firstName", "lastName"],
      };

      const totalConfig: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => values.quantity * values.price,
        dependencies: ["quantity", "price"],
      };

      store.setComputedField("fullName", fullNameConfig);
      store.setComputedField("total", totalConfig);

      expect(store.getValue("fullName")).toBe("John Doe");
      expect(store.getValue("total")).toBe(100);

      store.setValue("firstName", "Jane");
      expect(store.getValue("fullName")).toBe("Jane Doe");
      expect(store.getValue("total")).toBe(100);

      store.setValue("quantity", 5);
      expect(store.getValue("fullName")).toBe("Jane Doe");
      expect(store.getValue("total")).toBe(500);
    });
  });

  describe("Error Handling", () => {
    it("should silently handle errors in compute function", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: () => {
          // This will throw an error
          throw new Error("Computation failed");
        },
      };

      store.setComputedField("fullName", config);

      // Should not throw, should keep initial value
      expect(store.getValue("fullName")).toBe("");
    });

    it("should handle errors gracefully on dependency changes", () => {
      const config: ComputedFieldConfig<TestFormValues> = {
        compute: (values) => {
          if (values.firstName === "Error") {
            throw new Error("Invalid name");
          }
          return `${values.firstName} ${values.lastName}`.trim();
        },
        dependencies: ["firstName"],
      };

      store.setComputedField("fullName", config);

      expect(store.getValue("fullName")).toBe("John Doe");

      store.setValue("firstName", "Error");

      // Should keep previous valid value when error occurs
      expect(store.getValue("fullName")).toBe("John Doe");
    });
  });

  describe("Initialization with Config", () => {
    it("should initialize computed fields from config", () => {
      const store = new FormStore({
        initialValues,
        computedFields: {
          fullName: {
            compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
            dependencies: ["firstName", "lastName"],
          },
          total: {
            compute: (values) => values.quantity * values.price,
            dependencies: ["quantity", "price"],
          },
        },
      });

      expect(store.getValue("fullName")).toBe("John Doe");
      expect(store.getValue("total")).toBe(100);

      store.setValue("firstName", "Alice");
      expect(store.getValue("fullName")).toBe("Alice Doe");
    });

    it("should initialize conditional fields from config", () => {
      const store = new FormStore({
        initialValues,
        conditionalFields: {
          companyName: {
            visibleWhen: (values) => values.userType === "business",
            requiredWhen: (values) => values.userType === "business",
          },
        },
      });

      expect(store.isFieldVisible("companyName")).toBe(false);
      expect(store.isFieldRequired("companyName")).toBe(false);

      store.setValue("userType", "business");

      expect(store.isFieldVisible("companyName")).toBe(true);
      expect(store.isFieldRequired("companyName")).toBe(true);
    });
  });

  describe("Subscriptions with Computed Fields", () => {
    it("should notify subscribers when computed field updates", () => {
      return new Promise<void>((resolve) => {
        const config: ComputedFieldConfig<TestFormValues> = {
          compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
          dependencies: ["firstName", "lastName"],
        };

        store.setComputedField("fullName", config);

        store.subscribe((state) => {
          if (state.values.firstName === "Alice") {
            expect(state.values.fullName).toBe("Alice Doe");
            resolve();
          }
        });

        store.setValue("firstName", "Alice");
      });
    });

    it("should notify path-specific subscribers for computed field changes", () => {
      return new Promise<void>((resolve) => {
        const config: ComputedFieldConfig<TestFormValues> = {
          compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
          dependencies: ["firstName"],
        };

        store.setComputedField("fullName", config);

        store.subscribe("fullName", (state) => {
          expect(state.values.fullName).toBe("Jane Doe");
          resolve();
        });

        store.setValue("firstName", "Jane");
      });
    });
  });
});

describe("Integration: Conditional + Computed Fields", () => {
  interface ComplexFormValues {
    userType: string;
    firstName: string;
    lastName: string;
    fullName: string;
    companyName: string;
    displayName: string;
  }

  let store: FormStore<ComplexFormValues>;

  beforeEach(() => {
    store = new FormStore({
      initialValues: {
        userType: "individual",
        firstName: "John",
        lastName: "Doe",
        fullName: "",
        companyName: "",
        displayName: "",
      } as ComplexFormValues,
      conditionalFields: {
        companyName: {
          visibleWhen: (values) => (values.userType as string) === "business",
          requiredWhen: (values) => (values.userType as string) === "business",
        },
      },
      computedFields: {
        fullName: {
          compute: (values) => `${values.firstName} ${values.lastName}`.trim(),
          dependencies: ["firstName", "lastName"],
        },
        displayName: {
          compute: (values) =>
            (values.userType as string) === "business" ? values.companyName : values.fullName,
          dependencies: ["userType", "companyName", "fullName"],
        },
      },
    });
  });

  it("should handle both conditional and computed fields together", () => {
    expect(store.isFieldVisible("companyName")).toBe(false);
    expect(store.getValue("fullName")).toBe("John Doe");
    expect(store.getValue("displayName")).toBe("John Doe");

    store.setValue("userType", "business");

    expect(store.isFieldVisible("companyName")).toBe(true);
    expect(store.isFieldRequired("companyName")).toBe(true);
    expect(store.getValue("displayName")).toBe(""); // companyName is empty

    store.setValue("companyName", "ACME Corp");

    expect(store.getValue("displayName")).toBe("ACME Corp");
  });

  it("should switch display name based on user type", () => {
    store.setValue("firstName", "Jane");
    store.setValue("lastName", "Smith");

    expect(store.getValue("displayName")).toBe("Jane Smith");

    store.setValue("userType", "business");
    store.setValue("companyName", "Tech Startup");

    expect(store.getValue("displayName")).toBe("Tech Startup");

    store.setValue("userType", "individual");

    expect(store.getValue("displayName")).toBe("Jane Smith");
  });
});
