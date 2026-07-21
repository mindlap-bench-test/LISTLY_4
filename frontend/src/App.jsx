import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import TaskView from "./components/TaskView.jsx";
import {
  fetchLists,
  createList,
  renameList,
  deleteList,
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  fetchTags,
  createTag,
  deleteTag,
} from "./api.js";
import "./App.css";

export default function App() {
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedListId, setSelectedListId] = useState(null);
  const [error, setError] = useState(false);

  function refreshLists() {
    return fetchLists().then(setLists).catch(() => setError(true));
  }

  function refreshTasks(listId) {
    return fetchTasks(listId).then(setTasks).catch(() => setError(true));
  }

  function refreshTags() {
    return fetchTags().then(setTags).catch(() => setError(true));
  }

  useEffect(() => {
    refreshLists();
    refreshTags();
  }, []);

  useEffect(() => {
    refreshTasks(selectedListId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedListId]);

  function handleCreateList(name) {
    return createList(name).then(refreshLists);
  }

  function handleRenameList(id, name) {
    return renameList(id, name).then(refreshLists);
  }

  function handleDeleteList(id) {
    return deleteList(id).then(() => {
      refreshLists();
      refreshTasks(selectedListId === id ? null : selectedListId);
      if (selectedListId === id) setSelectedListId(null);
    });
  }

  function handleCreateTask(payload) {
    return createTask(payload).then(() => {
      refreshLists();
      refreshTasks(selectedListId);
    });
  }

  function handleEditTask(id, payload) {
    return updateTask(id, payload).then(() => {
      refreshLists();
      refreshTasks(selectedListId);
    });
  }

  function handleToggleDone(task) {
    return updateTask(task.id, { done: !task.done }).then(() => {
      refreshLists();
      refreshTasks(selectedListId);
    });
  }

  function handleDeleteTask(id) {
    return deleteTask(id).then(() => {
      refreshLists();
      refreshTasks(selectedListId);
    });
  }

  function handleCreateTag(name) {
    return createTag(name).then(refreshTags);
  }

  function handleDeleteTag(id) {
    return deleteTag(id).then(() => {
      refreshTags();
      refreshTasks(selectedListId);
    });
  }

  return (
    <div className="app">
      <Sidebar
        lists={lists}
        error={error}
        selectedListId={selectedListId}
        onSelectList={setSelectedListId}
        onCreateList={handleCreateList}
        onRenameList={handleRenameList}
        onDeleteList={handleDeleteList}
      />
      <TaskView
        tasks={tasks}
        lists={lists}
        tags={tags}
        selectedListId={selectedListId}
        onCreateTask={handleCreateTask}
        onEditTask={handleEditTask}
        onToggleDone={handleToggleDone}
        onDeleteTask={handleDeleteTask}
        onCreateTag={handleCreateTag}
        onDeleteTag={handleDeleteTag}
      />
    </div>
  );
}
