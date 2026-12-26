/**
 * Purpose: Root layout shell and "All tasks" page for TaskFlow.
 *
 * Responsibilities:
 * - Renders the full-height row layout: Sidebar (240px) on the left and a column on the
 *   right containing Topbar (56px) above the scrolling content area (max width 768px).
 * - Coordinates UI visibility state (mobile sidebar drawer and inline Add Task form).
 * - Loads initial todos and saves new todos through the mock `todoService`, inserting
 *   each newly created task at the top of the list.
 * - Sidebar counts are deferred until the database integration is wired up.
 */
import { useEffect, useState } from "react";
import Sidebar from "./components/layout/Sidebar.jsx";
import Topbar from "./components/layout/Topbar.jsx";
import AddTaskForm from "./components/tasks/AddTaskForm.jsx";
import { todoService } from "./services/todoService.js";

/** Maps priority values to Tailwind ring/dot/label styling matching design tokens. */
const PRIORITY_STYLES = {
  high: {
    label: "High",
    dotClass: "bg-red-500",
    ringClass: "border-red-500 hover:bg-red-50",
    checkedClass: "bg-red-500 border-red-500",
  },
  medium: {
    label: "Medium",
    dotClass: "bg-amber-500",
    ringClass: "border-amber-500 hover:bg-amber-50",
    checkedClass: "bg-amber-500 border-amber-500",
  },
  low: {
    label: "Low",
    dotClass: "bg-zinc-400",
    ringClass: "border-zinc-400 hover:bg-zinc-100",
    checkedClass: "bg-zinc-400 border-zinc-400",
  },
};

/** Maps list names to their coloured sidebar dot classes. */
const LIST_DOT_CLASSES = {
  Work: "bg-blue-500",
  Personal: "bg-emerald-500",
  Errands: "bg-amber-500",
  "Reading list": "bg-violet-500",
};

/** Returns today's local date as "YYYY-MM-DD" for comparing due dates. */
function getTodayString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Formats a stored dueDate ("YYYY-MM-DD" or null) into a concise display label. */
function formatDueDate(dateStr, todayStr) {
  if (!dateStr) return null;
  if (dateStr === todayStr) return { label: "Today", tone: "today" };
  const [year, month, day] = dateStr.split("-").map(Number);
  const formatted = new Date(year, month - 1, day).toLocaleDateString(
    undefined,
    { month: "short", day: "numeric" }
  );
  if (dateStr < todayStr) return { label: formatted, tone: "overdue" };
  return { label: formatted, tone: "upcoming" };
}

/** Outline check SVG shown inside a completed task's checkbox circle. */
function CheckIcon({ className = "w-2.5 h-2.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Outline calendar SVG displayed next to a task's due date. */
function CalendarSmallIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

export default function App() {
  // Task list hydrated once from the mock localStorage-backed todoService
  const [todos, setTodos] = useState(() => todoService.getTodos());
  // Mobile slide-in sidebar drawer state (only relevant below 1024px)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Inline Add Task form visibility (closed by default per assignment spec)
  const [isFormOpen, setIsFormOpen] = useState(false);

  const todayStr = getTodayString();

  // Close the mobile sidebar drawer with Escape if the Add Task form is not open
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isSidebarOpen && !isFormOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen, isFormOpen]);

  /**
   * Persists a validated task through todoService and prepends it to the list
   * so the newly created task immediately appears at the top.
   */
  const handleAddTask = async (data) => {
    const created = await todoService.createTodo(data);
    setTodos((prev) => [created, ...prev]);
  };

  /** Toggles a task's completed state via the mock service and updates UI state. */
  const handleToggleTodo = (id) => {
    const updated = todoService.toggleTodo(id);
    setTodos(updated);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white text-zinc-900">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        <Topbar
          onOpenMenu={() => setIsSidebarOpen(true)}
          onOpenAddTask={() => setIsFormOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-8">
          <div className="max-w-[768px] mx-auto">
            {/* Page heading for the active "All tasks" view */}
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
                All tasks
              </h1>
              <span className="text-xs text-zinc-500 tabular-nums">
                {todos.length} {todos.length === 1 ? "task" : "tasks"}
              </span>
            </div>

            {/* Collapsible inline Add Task form at the top of the All tasks page */}
            <AddTaskForm
              isOpen={isFormOpen}
              onOpen={() => setIsFormOpen(true)}
              onClose={() => setIsFormOpen(false)}
              onAdd={handleAddTask}
            />

            {/* Task list rows with priority-coloured checkbox rings and metadata */}
            {todos.length === 0 ? (
              <div className="border border-dashed border-zinc-200 rounded-lg py-12 px-6 text-center">
                <p className="text-sm font-medium text-zinc-900">
                  No tasks yet
                </p>
                <p className="text-sm text-zinc-500 mt-1">
                  Click &ldquo;Add task&rdquo; above to create your first task.
                </p>
              </div>
            ) : (
              <ul className="border border-zinc-200 rounded-lg divide-y divide-zinc-200 bg-white">
                {todos.map((todo) => {
                  const priorityMeta =
                    PRIORITY_STYLES[todo.priority] || PRIORITY_STYLES.medium;
                  const listDotClass =
                    LIST_DOT_CLASSES[todo.list] || "bg-zinc-400";
                  const dueMeta = formatDueDate(todo.dueDate, todayStr);

                  return (
                    <li
                      key={todo.id}
                      className="px-4 py-3.5 flex items-start gap-3 hover:bg-zinc-50/70 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTodo(todo.id)}
                        aria-label={
                          todo.completed
                            ? `Mark "${todo.title}" as incomplete`
                            : `Mark "${todo.title}" as complete`
                        }
                        aria-pressed={todo.completed}
                        className={`mt-0.5 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          todo.completed
                            ? `${priorityMeta.checkedClass} text-white`
                            : `${priorityMeta.ringClass} bg-white`
                        }`}
                      >
                        {todo.completed && <CheckIcon className="w-2.5 h-2.5" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium leading-snug break-words ${
                            todo.completed
                              ? "line-through text-zinc-500"
                              : "text-zinc-900"
                          }`}
                        >
                          {todo.title}
                        </p>

                        {todo.notes && (
                          <p className="mt-1 text-xs text-zinc-500 leading-relaxed break-words">
                            {todo.notes}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                          {dueMeta && (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                todo.completed
                                  ? "text-zinc-500"
                                  : dueMeta.tone === "overdue"
                                  ? "text-red-600 font-medium"
                                  : dueMeta.tone === "today"
                                  ? "text-orange-700 font-medium"
                                  : "text-zinc-500"
                              }`}
                            >
                              <CalendarSmallIcon className="w-3.5 h-3.5" />
                              <span>{dueMeta.label}</span>
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${listDotClass}`}
                              aria-hidden="true"
                            />
                            <span>{todo.list}</span>
                          </span>

                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${priorityMeta.dotClass}`}
                              aria-hidden="true"
                            />
                            <span>{priorityMeta.label}</span>
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
