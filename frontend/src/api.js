const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${response.status}`);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}

export function fetchLists() {
  return request("/lists");
}

export function createList(name) {
  return request("/lists", { method: "POST", body: JSON.stringify({ name }) });
}

export function renameList(id, name) {
  return request(`/lists/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
}

export function deleteList(id) {
  return request(`/lists/${id}`, { method: "DELETE" });
}

export function fetchTasks(listId) {
  const query = listId ? `?list_id=${listId}` : "";
  return request(`/tasks${query}`);
}

export function createTask(payload) {
  return request("/tasks", { method: "POST", body: JSON.stringify(payload) });
}

export function updateTask(id, payload) {
  return request(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(payload) });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, { method: "DELETE" });
}

export function fetchTags() {
  return request("/tags");
}

export function createTag(name) {
  return request("/tags", { method: "POST", body: JSON.stringify({ name }) });
}

export function deleteTag(id) {
  return request(`/tags/${id}`, { method: "DELETE" });
}
