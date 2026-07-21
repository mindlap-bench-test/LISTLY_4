import { useState } from "react";

const PRIORITIES = ["low", "medium", "high"];

function toFormState(task) {
  return {
    title: task.title,
    description: task.description || "",
    due_date: task.due_date || "",
    priority: task.priority,
    list_id: task.list_id,
  };
}

export default function TaskItem({ task, lists, onEditTask, onToggleDone, onDeleteTask }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => toFormState(task));

  function startEdit() {
    setForm(toFormState(task));
    setEditing(true);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return;
    onEditTask(task.id, {
      title,
      description: form.description || null,
      due_date: form.due_date || null,
      priority: form.priority,
      list_id: Number(form.list_id),
    }).then(() => setEditing(false));
  }

  if (editing) {
    return (
      <li className="task-item editing">
        <form onSubmit={handleSubmit}>
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <input
            type="date"
            value={form.due_date}
            onChange={(event) => setForm({ ...form, due_date: event.target.value })}
          />
          <select
            value={form.priority}
            onChange={(event) => setForm({ ...form, priority: event.target.value })}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          <select
            value={form.list_id}
            onChange={(event) => setForm({ ...form, list_id: event.target.value })}
          >
            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.name}
              </option>
            ))}
          </select>
          <button type="submit">Save</button>
          <button type="button" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-item${task.done ? " done" : ""}`}>
      <input type="checkbox" checked={task.done} onChange={() => onToggleDone(task)} />
      <span className="task-title">{task.title}</span>
      {task.due_date && <span className="task-due">{task.due_date}</span>}
      <span className={`task-priority priority-${task.priority}`}>{task.priority}</span>
      <button type="button" onClick={startEdit}>
        Edit
      </button>
      <button type="button" onClick={() => onDeleteTask(task.id)}>
        Delete
      </button>
    </li>
  );
}
