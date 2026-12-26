/**
 * Purpose: Defines the single source of truth for Add Task validation and defaults.
 *
 * Used by:
 * - AddTaskForm.jsx (via zodResolver(taskSchema) and defaultValues: taskDefaults)
 * - Sidebar / App / AddTaskForm priority options (via PRIORITIES)
 */
import { z } from "zod";

/** Allowed task priority levels, ordered from highest to lowest urgency. */
export const PRIORITIES = ["high", "medium", "low"];

/**
 * Zod schema that validates and normalises Add Task form input before saving:
 * - title: trimmed string, 1–150 characters (required)
 * - notes: trimmed string, up to 500 characters (optional)
 * - dueDate: valid ISO date string ("YYYY-MM-DD") or "", transformed so "" becomes null
 * - priority: strictly one of "high", "medium", or "low"
 */
export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Please enter a task")
    .max(150, "Keep it under 150 characters"),
  notes: z.string().trim(),
  // <input type="date"> produces "YYYY-MM-DD", or "" when empty; empty is stored as null
  dueDate: z.union([z.iso.date(), z.literal("")]).transform((v) => v || null),
  priority: z.enum(PRIORITIES),
});

/**
 * Default values fed to React Hook Form on mount and when clearing the form.
 * dueDate MUST be "" (not null) because both the HTML date input and the schema expect a string.
 */
export const taskDefaults = {
  title: "",
  notes: "",
  dueDate: "",
  priority: "medium",
};
