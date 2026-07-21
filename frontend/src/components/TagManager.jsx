import { useState } from "react";

export default function TagManager({ tags, onCreateTag, onDeleteTag }) {
  const [name, setName] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreateTag(trimmed).then(() => setName(""));
  }

  function handleDelete(tag) {
    if (window.confirm(`Delete tag "${tag.name}"? It will be removed from any task that has it.`)) {
      onDeleteTag(tag.id);
    }
  }

  return (
    <div className="tag-manager">
      <h3>Tags</h3>
      <ul className="tag-manager-list">
        {tags.map((tag) => (
          <li key={tag.id} className="tag-chip removable">
            {tag.name}
            <button
              type="button"
              onClick={() => handleDelete(tag)}
              aria-label={`Delete tag ${tag.name}`}
            >
              &times;
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="new-tag-form">
        <input
          placeholder="New tag name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit">Add tag</button>
      </form>
    </div>
  );
}
