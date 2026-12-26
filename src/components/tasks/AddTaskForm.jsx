/**
 * Purpose: Inline Add Task form powered by React Hook Form and Zod validation.
 *
 * Behaviour (per assignment spec):
 * - Lives at the top of the All tasks page.
 * - Closed by default, showing a "+ Add task" trigger row.
 * - Opening via the trigger row or the Topbar button reveals the form and focuses "title".
 * - Uses NO useState for form field values; React Hook Form owns values, errors, and isSubmitting.
 * - Pressing Cancel or Escape clears all fields and closes the form.
 * - After a successful save, clears title and notes, preserves dueDate and priority,
 *   keeps the form open, and re-focuses title for rapid multi-task entry.
 */
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PRIORITIES, taskDefaults, taskSchema } from "../../schemas/task.js";

/** Visual metadata (label + priority dot colour token) for the 3 priority radio buttons. */
const PRIORITY_META = {
  high: { label: "High", dotClass: "bg-red-500" },
  medium: { label: "Medium", dotClass: "bg-amber-500" },
  low: { label: "Low", dotClass: "bg-zinc-400" },
};

/** Outline SVG plus icon shown in the collapsed "+ Add task" row. */
function PlusIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/**
 * @param {object} props
 * @param {boolean} props.isOpen - Whether the inline form card is currently expanded.
 * @param {() => void} props.onOpen - Opens the form (called by the "+ Add task" row).
 * @param {() => void} props.onClose - Closes the form (called by Cancel or Escape).
 * @param {(data: object) => Promise<void>} props.onAdd - Async handler that persists via todoService.
 */
export default function AddTaskForm({ isOpen, onOpen, onClose, onAdd }) {
  // React Hook Form manages field state, validation errors (via zodResolver), and submission status.
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: taskDefaults,
  });

  // Focus the Task name input whenever the form transitions to open.
  // setFocus is used instead of a custom ref so register()'s internal ref stays intact.
  useEffect(() => {
    if (isOpen) {
      setFocus("title");
    }
  }, [isOpen, setFocus]);

  /** Clears the form back to defaults and closes the inline panel. */
  const handleCancel = () => {
    reset(taskDefaults);
    onClose();
  };

  // Allow closing and clearing the form with the Escape key while it is open.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        reset(taskDefaults);
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, reset, onClose]);

  /**
   * Runs only after Zod validation succeeds.
   * `data` is already trimmed and normalised (empty dueDate transformed to null).
   */
  const onValid = async (data) => {
    await onAdd(data);
    // Reset title & notes while keeping the chosen dueDate (converted back to "" if null)
    // and priority so multiple similar tasks can be entered in a row.
    reset({
      ...taskDefaults,
      dueDate: data.dueDate ?? "",
      priority: data.priority,
    });
    setFocus("title");
  };

  // Collapsed state: render the compact "+ Add task" row at the top of All tasks.
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="w-full mb-4 px-4 py-2.5 flex items-center gap-2 rounded-lg border border-dashed border-zinc-200 bg-white text-sm text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 hover:bg-zinc-50 transition-colors cursor-pointer"
      >
        <PlusIcon className="w-4 h-4 text-orange-700" />
        <span>Add task</span>
      </button>
    );
  }

  // Expanded state: inline form card validated with Zod via noValidate + handleSubmit.
  return (
    <form
      onSubmit={handleSubmit(onValid)}
      noValidate
      className="mb-5 rounded-lg border border-zinc-200 bg-white overflow-hidden"
    >
      <div className="p-4 space-y-3">
        {/* Task name field (required, 1–150 chars trimmed) */}
        <div>
          <label htmlFor="task-title" className="sr-only">
            Task name
          </label>
          <input
            id="task-title"
            type="text"
            placeholder="Task name"
            {...register("title")}
            aria-invalid={errors.title ? "true" : "false"}
            className={`w-full px-3 py-2 text-sm font-medium text-zinc-900 placeholder:text-zinc-500 border rounded-md focus:outline-none transition-colors ${
              errors.title
                ? "border-red-500 focus:border-red-500"
                : "border-zinc-200 focus:border-zinc-900"
            }`}
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-600" role="alert">
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Notes field (optional text input, up to 500 chars trimmed) */}
        <div>
          <label htmlFor="task-notes" className="sr-only">
            Notes
          </label>
          <input
            id="task-notes"
            type="text"
            placeholder="Notes (optional)"
            {...register("notes")}
            aria-invalid={errors.notes ? "true" : "false"}
            className={`w-full px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500 border rounded-md focus:outline-none transition-colors ${
              errors.notes
                ? "border-red-500 focus:border-red-500"
                : "border-zinc-200 focus:border-zinc-900"
            }`}
          />
          {errors.notes && (
            <p className="mt-1 text-xs text-red-600" role="alert">
              {errors.notes.message}
            </p>
          )}
        </div>

        {/* Due date and Priority controls side by side on wider screens */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 pt-1">
          {/* Due date field ("YYYY-MM-DD" or "", saved as null when empty) */}
          <div className="sm:w-44 shrink-0">
            <label
              htmlFor="task-due-date"
              className="block text-xs font-medium text-zinc-500 mb-1"
            >
              Due date
            </label>
            <input
              id="task-due-date"
              type="date"
              {...register("dueDate")}
              aria-invalid={errors.dueDate ? "true" : "false"}
              className={`w-full h-9 px-2.5 text-sm text-zinc-900 bg-white border rounded-md focus:outline-none transition-colors ${
                errors.dueDate
                  ? "border-red-500 focus:border-red-500"
                  : "border-zinc-200 focus:border-zinc-900"
              }`}
            />
            {errors.dueDate && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.dueDate.message}
              </p>
            )}
          </div>

          {/* Priority selector: 3 radio inputs styled as buttons using Tailwind peer utilities */}
          <fieldset className="flex-1 min-w-0">
            <legend className="block text-xs font-medium text-zinc-500 mb-1">
              Priority
            </legend>
            <div className="flex flex-wrap items-center gap-2">
              {PRIORITIES.map((priority) => {
                const meta = PRIORITY_META[priority];
                return (
                  <label key={priority} className="cursor-pointer">
                    {/* Each radio needs its own explicit value so RHF does not submit "on". */}
                    <input
                      type="radio"
                      value={priority}
                      {...register("priority")}
                      className="peer sr-only"
                    />
                    <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-200 bg-white text-sm text-zinc-700 hover:bg-zinc-50 peer-checked:bg-zinc-900 peer-checked:border-zinc-900 peer-checked:text-white peer-checked:font-medium peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400 peer-focus-visible:ring-offset-1 transition-colors">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${meta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{meta.label}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.priority && (
              <p className="mt-1 text-xs text-red-600" role="alert">
                {errors.priority.message}
              </p>
            )}
          </fieldset>
        </div>
      </div>

      {/* Form action footer: Cancel on the left of the orange-700 Add task submit button */}
      <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleCancel}
          className="h-9 px-3.5 rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-sm font-medium text-zinc-700 transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-9 px-4 rounded-md bg-orange-700 hover:bg-orange-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors cursor-pointer"
        >
          {isSubmitting ? "Adding…" : "Add task"}
        </button>
      </div>
    </form>
  );
}
