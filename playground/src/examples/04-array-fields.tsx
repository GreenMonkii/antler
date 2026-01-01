import "@/styles/form.css";
import { AntlerRoot, useField, useForm } from "@antler/react";
import { useRef } from "react";

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

function TodoList() {
  const { store } = useForm();
  const todos = (store.getValue("todos") as Todo[]) || [];
  const nextIdRef = useRef(1000);

  const addTodo = () => {
    const newTodos = [...todos, { id: nextIdRef.current++, title: "", completed: false }];
    store.setValue("todos", newTodos);
  };

  const removeTodo = (index: number) => {
    const newTodos = todos.filter((_, i) => i !== index);
    store.setValue("todos", newTodos);
  };

  return (
    <>
      <div className="info-box">
        <p>
          <strong>Tip:</strong> Each todo item is independently subscribed. Changes to one item
          won't re-render others.
        </p>
      </div>

      {todos.map((todo, index) => (
        <TodoItem key={todo.id} index={index} onRemove={() => removeTodo(index)} />
      ))}

      <div className="form-actions">
        <button type="button" onClick={addTodo}>
          + Add Todo
        </button>
      </div>

      <div className="state-inspector">
        <h3>Current Todos</h3>
        <pre>{JSON.stringify(todos, null, 2)}</pre>
      </div>
    </>
  );
}

function TodoItem({ index, onRemove }: { index: number; onRemove: () => void }) {
  const title = useField(`todos[${index}].title`);
  const completed = useField(`todos[${index}].completed`);

  return (
    <div className="form-group" style={{ display: "flex", gap: "1rem", alignItems: "start" }}>
      <input
        type="checkbox"
        checked={completed.field.value || false}
        onChange={(e) => completed.helpers.setValue(e.target.checked)}
        style={{ marginTop: "0.85rem", width: "auto" }}
      />
      <input
        type="text"
        placeholder="Todo title..."
        value={title.field.value || ""}
        onChange={(e) => title.helpers.setValue(e.target.value)}
        style={{ flex: 1 }}
      />
      <button
        type="button"
        className="btn-danger"
        onClick={onRemove}
        style={{ marginTop: "0.1rem" }}
      >
        Remove
      </button>
    </div>
  );
}

export default function ArrayFieldsExample() {
  return (
    <div className="example">
      <h2>Array Fields</h2>
      <p>
        Todo list demonstrating array field management. Add, remove, and edit items. Each item
        subscribes independently using <code>todos[0].title</code> notation.
      </p>

      <AntlerRoot
        config={{
          initialValues: {
            todos: [
              { id: 1, title: "Learn Antler", completed: false },
              { id: 2, title: "Build forms", completed: false },
            ],
          },
          onSubmit: async (values) => {
            console.log("Todos submitted:", values);
          },
        }}
      >
        <TodoList />
      </AntlerRoot>
    </div>
  );
}
