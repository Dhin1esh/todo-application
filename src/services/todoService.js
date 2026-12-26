/**
 * Purpose: Mock client-side persistence service for TaskFlow todos.
 *
 * Simulates an asynchronous API backed by browser localStorage so the UI can
 * exercise real loading/submitting states (e.g. React Hook Form's isSubmitting)
 * without needing a backend or database yet. Starts empty until tasks are added.
 */

const STORAGE_KEY = "taskflow.todos.v1";

/** Small async helper so form submission visibly enters the "Adding…" state. */
function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Reads todos from localStorage safely, returning an empty list when nothing is stored. */
function readTodos() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Writes the latest todo list to localStorage, ignoring storage quota/privacy errors. */
function writeTodos(todos) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export const todoService = {
  /** Loads the saved list of todos from browser storage. */
  getTodos() {
    return readTodos();
  },

  /**
   * Creates a new todo from validated Zod form data, persists it at the top of
   * the stored list, and returns the created record.
   *
   * @param {{ title: string, notes: string, dueDate: string | null, priority: "high" | "medium" | "low" }} data
   */
  async createTodo(data) {
    await delay(180);

    const newTodo = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `todo-${Date.now()}`,
      title: data.title,
      notes: data.notes,
      dueDate: data.dueDate, // null when empty, or "YYYY-MM-DD"
      priority: data.priority,
      list: "Work",
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const existing = readTodos();
    writeTodos([newTodo, ...existing]);
    return newTodo;
  },

  /** Toggles completion status of a todo by id and persists the updated list. */
  toggleTodo(id) {
    const existing = readTodos();
    const updated = existing.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    writeTodos(updated);
    return updated;
  },
};
