import { useState } from "react";

export default function Sidebar({
  lists,
  error,
  selectedListId,
  onSelectList,
  onCreateList,
  onRenameList,
  onDeleteList,
}) {
  const [newListName, setNewListName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  function handleCreateSubmit(event) {
    event.preventDefault();
    const name = newListName.trim();
    if (!name) return;
    onCreateList(name).then(() => setNewListName(""));
  }

  function startRename(list) {
    setEditingId(list.id);
    setEditingName(list.name);
  }

  function submitRename(event, listId) {
    event.preventDefault();
    const name = editingName.trim();
    if (!name) return;
    onRenameList(listId, name).then(() => setEditingId(null));
  }

  function handleDelete(list) {
    if (window.confirm(`Delete "${list.name}" and all of its tasks?`)) {
      onDeleteList(list.id);
    }
  }

  return (
    <aside className="sidebar">
      <h2>Lists</h2>
      {error && <p className="sidebar-error">Couldn't reach the backend.</p>}
      <ul>
        <li
          className={`list-row${selectedListId === null ? " active" : ""}`}
          onClick={() => onSelectList(null)}
        >
          All Tasks
        </li>
        {lists.map((list) => (
          <li key={list.id} className={`list-row${selectedListId === list.id ? " active" : ""}`}>
            {editingId === list.id ? (
              <form onSubmit={(event) => submitRename(event, list.id)}>
                <input
                  autoFocus
                  value={editingName}
                  onChange={(event) => setEditingName(event.target.value)}
                  onBlur={() => setEditingId(null)}
                />
              </form>
            ) : (
              <>
                <span className="list-name" onClick={() => onSelectList(list.id)}>
                  {list.name} ({list.open_task_count})
                </span>
                {!list.is_default && (
                  <span className="list-actions">
                    <button type="button" onClick={() => startRename(list)}>
                      Rename
                    </button>
                    <button type="button" onClick={() => handleDelete(list)}>
                      Delete
                    </button>
                  </span>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={handleCreateSubmit} className="new-list-form">
        <input
          placeholder="New list name"
          value={newListName}
          onChange={(event) => setNewListName(event.target.value)}
        />
        <button type="submit">Add list</button>
      </form>
    </aside>
  );
}
