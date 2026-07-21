import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TaskView from "./components/TaskView.jsx";
import { fetchLists } from "./api.js";
import "./App.css";

export default function App() {
  const [lists, setLists] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchLists()
      .then(setLists)
      .catch(() => setError(true));
  }, []);

  return (
    <div className="app">
      <Sidebar lists={lists} error={error} />
      <TaskView />
    </div>
  );
}
