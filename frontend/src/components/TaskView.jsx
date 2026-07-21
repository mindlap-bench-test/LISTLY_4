import { useEffect, useState } from "react";
import TaskItem from "./TaskItem.jsx";
import TagManager from "./TagManager.jsx";

const PRIORITIES = ["low", "medium", "high"];

function emptyForm(listId) {
  return { title: "", description: "", due_date: "", priority: "medium", list_id: listId ?? "" };
}

export default function TaskView({
  tasks,
  lists,
  tags,
  selectedListId,
  onCreateTask,
  onEditTask,
  onToggleDone,
  onDeleteTask,
  onCreateTag,
  onDeleteTag,
}) {
  const [form, setForm] = useState(() => emptyForm(selectedListId));

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      list_id: selectedListId || prev.list_id || lists[0]?.id || "",
    }));
  }, [selectedListId, lists]);

  function handleSubmit(event) {
    event.preventDefault();
    const title = form.title.trim();
    if (!title || !form.list_id) return;
    onCreateTask({
      title,
      description: form.description || null,
      due_date: form.due_date || null,
      priority: form.priority,
      list_id: Number(form.list_id),
    }).then(() => setForm(emptyForm(selectedListId ?? form.list_id)));
  }

  const heading = selectedListId
    ? lists.find((list) => list.id === selectedListId)?.name ?? "Tasks"
    : "All Tasks";

  return (
    <main className="task-view">
      <h2>{heading}</h2>
      <TagManager tags={tags} onCreateTag={onCreateTag} onDeleteTag={onDeleteTag} />
      {lists.length === 0 ? (
        <p>Create a list to start adding tasks.</p>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="new-task-form">
            <input
              placeholder="Task title"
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
            <button type="submit">Add task</button>
          </form>
          {tasks.length === 0 ? (
            <p>No tasks yet.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  lists={lists}
                  allTags={tags}
                  onEditTask={onEditTask}
                  onToggleDone={onToggleDone}
                  onDeleteTask={onDeleteTask}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
