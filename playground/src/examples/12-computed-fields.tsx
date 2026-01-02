import { useForm, useComputedField } from "@antler/react";

interface LineItem {
  description: string;
  quantity: number;
  price: number;
  total: number;
}

interface InvoiceForm {
  clientName: string;
  invoiceNumber: string;
  items: LineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
}

export function ComputedFieldsExample() {
  const form = useForm<InvoiceForm>();

  // Compute line item totals
  useComputedField<InvoiceForm>("items.0.total", {
    compute: (values) => {
      const item = values.items[0];
      return (item?.quantity || 0) * (item?.price || 0);
    },
    dependencies: ["items.0.quantity", "items.0.price"],
  });

  useComputedField<InvoiceForm>("items.1.total", {
    compute: (values) => {
      const item = values.items[1];
      return (item?.quantity || 0) * (item?.price || 0);
    },
    dependencies: ["items.1.quantity", "items.1.price"],
  });

  // Compute subtotal
  useComputedField<InvoiceForm>("subtotal", {
    compute: (values) => values.items.reduce((sum, item) => sum + (item.total || 0), 0),
    dependencies: ["items.0.total", "items.1.total"],
  });

  // Compute tax amount
  useComputedField<InvoiceForm>("taxAmount", {
    compute: (values) => values.subtotal * values.taxRate,
    dependencies: ["subtotal", "taxRate"],
  });

  // Compute total
  useComputedField<InvoiceForm>("total", {
    compute: (values) => values.subtotal + values.taxAmount,
    dependencies: ["subtotal", "taxAmount"],
  });

  const state = form.store.getState();

  const handleAddItem = () => {
    form.store.arrayPush("items", { description: "", quantity: 0, price: 0, total: 0 });
  };

  const handleRemoveItem = (index: number) => {
    form.store.arrayRemove("items", index);
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h2>Computed Fields Example - Invoice Calculator</h2>
      <p>
        This example demonstrates computed fields that automatically calculate line item totals,
        subtotal, tax amount, and final total.
      </p>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await form.store.submit();
        }}
      >
        {/* Header Section */}
        <div
          style={{ marginBottom: "30px", borderBottom: "2px solid #333", paddingBottom: "20px" }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <div>
              <label htmlFor="clientName">Client Name:</label>
              <input
                id="clientName"
                type="text"
                value={state.values.clientName}
                onChange={(e) => form.store.setValue("clientName", e.target.value)}
                style={{
                  display: "block",
                  marginTop: "5px",
                  padding: "8px",
                  width: "100%",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div>
              <label htmlFor="invoiceNumber">Invoice Number:</label>
              <input
                id="invoiceNumber"
                type="text"
                value={state.values.invoiceNumber}
                onChange={(e) => form.store.setValue("invoiceNumber", e.target.value)}
                style={{
                  display: "block",
                  marginTop: "5px",
                  padding: "8px",
                  width: "100%",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div style={{ marginBottom: "30px" }}>
          <h3>Line Items</h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "10px",
              border: "1px solid #ddd",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f0f0f0" }}>
                <th style={{ padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" }}>
                  Description
                </th>
                <th
                  style={{
                    padding: "10px",
                    textAlign: "center",
                    borderBottom: "1px solid #ddd",
                    width: "80px",
                  }}
                >
                  Qty
                </th>
                <th
                  style={{
                    padding: "10px",
                    textAlign: "right",
                    borderBottom: "1px solid #ddd",
                    width: "100px",
                  }}
                >
                  Price
                </th>
                <th
                  style={{
                    padding: "10px",
                    textAlign: "right",
                    borderBottom: "1px solid #ddd",
                    width: "100px",
                  }}
                >
                  Total
                </th>
                <th
                  style={{
                    padding: "10px",
                    textAlign: "center",
                    borderBottom: "1px solid #ddd",
                    width: "60px",
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {state.values.items.map((item, index) => (
                <tr key={index}>
                  <td style={{ padding: "10px", borderBottom: "1px solid #ddd" }}>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        form.store.setValue(`items.${index}.description`, e.target.value)
                      }
                      style={{
                        padding: "6px",
                        width: "100%",
                        boxSizing: "border-box",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                      placeholder="Item description"
                    />
                  </td>
                  <td
                    style={{ padding: "10px", borderBottom: "1px solid #ddd", textAlign: "center" }}
                  >
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        form.store.setValue(
                          `items.${index}.quantity`,
                          parseFloat(e.target.value) || 0
                        )
                      }
                      style={{
                        padding: "6px",
                        width: "100%",
                        boxSizing: "border-box",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                      min="0"
                      step="1"
                    />
                  </td>
                  <td
                    style={{ padding: "10px", borderBottom: "1px solid #ddd", textAlign: "right" }}
                  >
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        form.store.setValue(`items.${index}.price`, parseFloat(e.target.value) || 0)
                      }
                      style={{
                        padding: "6px",
                        width: "100%",
                        boxSizing: "border-box",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                      }}
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td
                    style={{
                      padding: "10px",
                      borderBottom: "1px solid #ddd",
                      textAlign: "right",
                      fontWeight: "bold",
                      backgroundColor: "#f9f9f9",
                    }}
                  >
                    ${item.total.toFixed(2)}
                  </td>
                  <td
                    style={{ padding: "10px", borderBottom: "1px solid #ddd", textAlign: "center" }}
                  >
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      style={{
                        padding: "5px 10px",
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px",
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            type="button"
            onClick={handleAddItem}
            style={{
              padding: "8px 16px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            + Add Item
          </button>
        </div>

        {/* Tax Section */}
        <div
          style={{
            marginBottom: "30px",
            padding: "15px",
            backgroundColor: "#f0f0f0",
            borderRadius: "4px",
          }}
        >
          <div style={{ marginBottom: "15px" }}>
            <label htmlFor="taxRate">Tax Rate (%):</label>
            <input
              id="taxRate"
              type="number"
              value={state.values.taxRate * 100}
              onChange={(e) =>
                form.store.setValue("taxRate", parseFloat(e.target.value) / 100 || 0)
              }
              style={{
                display: "block",
                marginTop: "5px",
                padding: "8px",
                width: "200px",
                boxSizing: "border-box",
              }}
              min="0"
              max="100"
              step="0.1"
            />
          </div>
        </div>

        {/* Summary Section */}
        <div
          style={{
            marginBottom: "30px",
            padding: "20px",
            backgroundColor: "#f9f9f9",
            border: "1px solid #ddd",
            borderRadius: "4px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
              fontSize: "16px",
            }}
          >
            <span>Subtotal:</span>
            <span style={{ fontWeight: "bold" }}>${state.values.subtotal.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
              fontSize: "16px",
            }}
          >
            <span>Tax ({(state.values.taxRate * 100).toFixed(1)}%):</span>
            <span style={{ fontWeight: "bold" }}>${state.values.taxAmount.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "20px",
              fontWeight: "bold",
              paddingTop: "10px",
              borderTop: "2px solid #333",
              color: "#007bff",
            }}
          >
            <span>Total:</span>
            <span>${state.values.total.toFixed(2)}</span>
          </div>
        </div>

        {/* Form Actions */}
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
          Submit Invoice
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

      {/* Information Box */}
      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          backgroundColor: "#e8f4f8",
          borderRadius: "4px",
        }}
      >
        <h3>How Computed Fields Work Here:</h3>
        <ul style={{ margin: "0", paddingLeft: "20px" }}>
          <li>
            <strong>Line Item Totals:</strong> Automatically calculated as quantity × price
          </li>
          <li>
            <strong>Subtotal:</strong> Automatically calculated as sum of all line item totals
          </li>
          <li>
            <strong>Tax Amount:</strong> Automatically calculated as subtotal × tax rate
          </li>
          <li>
            <strong>Total:</strong> Automatically calculated as subtotal + tax amount
          </li>
          <li>All values update instantly as you change quantities, prices, or tax rate</li>
        </ul>
      </div>

      {/* Raw State Display */}
      <details style={{ marginTop: "20px" }}>
        <summary style={{ cursor: "pointer", fontWeight: "bold" }}>View Form State</summary>
        <pre style={{ fontSize: "12px", overflow: "auto", marginTop: "10px" }}>
          {JSON.stringify(
            {
              values: state.values,
              isValid: Object.keys(state.errors).length === 0,
            },
            null,
            2
          )}
        </pre>
      </details>
    </div>
  );
}
