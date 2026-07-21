export default function Sidebar({ lists, error }) {
  return (
    <aside className="sidebar">
      <h2>Lists</h2>
      {error && <p className="sidebar-error">Couldn't reach the backend.</p>}
      <ul>
        {lists.map((list) => (
          <li key={list.id}>{list.name}</li>
        ))}
      </ul>
    </aside>
  );
}
