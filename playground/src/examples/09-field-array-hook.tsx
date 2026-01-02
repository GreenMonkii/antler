import "@/styles/form.css";
import { AntlerRoot, useField, useForm, useFieldArray } from "@antler/react";

interface Item {
  id: number;
  name: string;
  quantity: number;
}

function ItemList() {
  const { store } = useForm();
  const items = useFieldArray("items");
  const itemValues = (store.getValue("items") as Item[]) || [];

  const addItem = () => {
    const maxId = itemValues.length > 0 ? Math.max(...itemValues.map((i) => i.id)) : 0;
    items.push({ id: maxId + 1, name: "", quantity: 1 });
  };

  const moveItemUp = (index: number) => {
    if (index > 0) {
      items.swap(index - 1, index);
    }
  };

  const moveItemDown = (index: number) => {
    if (index < items.length - 1) {
      items.swap(index, index + 1);
    }
  };

  return (
    <>
      <div className="info-box">
        <p>
          <strong>New:</strong> Use <code>useFieldArray</code> for cleaner array field management.
          No need to manually track or update arrays!
        </p>
      </div>

      {itemValues.map((item, index) => (
        <ItemRow
          key={item.id}
          index={index}
          totalItems={items.length}
          onRemove={() => items.remove(index)}
          onMoveUp={() => moveItemUp(index)}
          onMoveDown={() => moveItemDown(index)}
        />
      ))}

      <div className="form-actions">
        <button type="button" onClick={addItem}>
          + Add Item
        </button>
        {items.length > 0 && (
          <button type="button" onClick={() => items.clear()} className="btn-danger">
            Clear All
          </button>
        )}
      </div>

      <div className="state-inspector">
        <h3>Array Length: {items.length}</h3>
        <h3>Items</h3>
        <pre>{JSON.stringify(itemValues, null, 2)}</pre>
      </div>
    </>
  );
}

function ItemRow({
  index,
  totalItems,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  index: number;
  totalItems: number;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const name = useField(`items[${index}].name`);
  const quantity = useField(`items[${index}].quantity`);

  return (
    <div className="form-group" style={{ display: "flex", gap: "0.5rem", alignItems: "start" }}>
      <div style={{ display: "flex", gap: "0.25rem", flexDirection: "column" }}>
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          title="Move up"
          style={{
            padding: "0.4rem 0.6rem",
            fontSize: "0.9rem",
            cursor: index === 0 ? "not-allowed" : "pointer",
            opacity: index === 0 ? 0.5 : 1,
          }}
        >
          ↑
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === totalItems - 1}
          title="Move down"
          style={{
            padding: "0.4rem 0.6rem",
            fontSize: "0.9rem",
            cursor: index === totalItems - 1 ? "not-allowed" : "pointer",
            opacity: index === totalItems - 1 ? 0.5 : 1,
          }}
        >
          ↓
        </button>
      </div>
      <div style={{ flex: 1, display: "flex", gap: "0.5rem" }}>
        <input
          type="text"
          placeholder="Item name..."
          value={name.field.value || ""}
          onChange={(e) => name.helpers.setValue(e.target.value)}
          style={{ flex: 2 }}
        />
        <input
          type="number"
          min="1"
          placeholder="Qty"
          value={quantity.field.value || 1}
          onChange={(e) => quantity.helpers.setValue(parseInt(e.target.value) || 1)}
          style={{ flex: 1 }}
        />
        <button type="button" className="btn-danger" onClick={onRemove}>
          Remove
        </button>
      </div>
    </div>
  );
}

export default function FieldArrayHookExample() {
  return (
    <div className="example">
      <h2>Field Array Hook</h2>
      <p>
        Demonstrates the new <code>useFieldArray</code> hook for managing dynamic arrays. Features
        include push, remove, insert, move, swap, set, and clear operations. Array length is
        automatically tracked and updates trigger re-renders.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            items: [
              { id: 1, name: "Apples", quantity: 5 },
              { id: 2, name: "Oranges", quantity: 3 },
            ],
          },
          onSubmit: async (values) => {
            console.log("Items submitted:", values);
          },
        }}
      >
        <ItemList />
      </AntlerRoot>
    </div>
  );
}
