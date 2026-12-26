/**
 * Purpose: Top application bar (56px high) above the main scrolling content area.
 *
 * Contains:
 * - Mobile menu button (hidden at 1024px and above) to open the slide-in sidebar drawer
 * - Visual search input (max width 448px; search filtering is out of scope for this assignment)
 * - Dark primary "Add task" button on the right that opens the inline Add Task form
 */

/** Outline hamburger menu SVG used on screens narrower than 1024px. */
function MenuIcon({ className = "w-5 h-5" }) {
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
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

/** Outline magnifying-glass SVG positioned inside the search input. */
function SearchIcon({ className = "w-4 h-4" }) {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

/** Outline plus SVG inside the primary Add task button. */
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
 * @param {() => void} props.onOpenMenu - Opens the mobile sidebar drawer.
 * @param {() => void} props.onOpenAddTask - Opens the inline Add Task form and focuses its title field.
 */
export default function Topbar({ onOpenMenu, onOpenAddTask }) {
  return (
    <header className="h-14 shrink-0 bg-white border-b border-zinc-200 px-4 lg:px-6 flex items-center gap-3">
      {/* Mobile-only menu button (hidden at lg / 1024px+) */}
      <button
        type="button"
        onClick={onOpenMenu}
        className="lg:hidden p-2 -ml-2 rounded-md text-zinc-700 hover:bg-zinc-100 cursor-pointer"
        aria-label="Open menu"
      >
        <MenuIcon className="w-5 h-5" />
      </button>

      {/* Search box (max width 448px; visual only per assignment scope) */}
      <div className="relative flex-1 max-w-[448px]">
        <SearchIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          placeholder="Search tasks"
          aria-label="Search tasks"
          className="w-full h-9 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-500 bg-zinc-50 border border-zinc-200 rounded-md focus:bg-white focus:border-zinc-400 focus:outline-none transition-colors"
        />
      </div>

      {/* Primary Add task button (ink #18181b background, white text) */}
      <button
        type="button"
        onClick={onOpenAddTask}
        className="ml-auto shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium transition-colors cursor-pointer"
      >
        <PlusIcon className="w-4 h-4" />
        <span>Add task</span>
      </button>
    </header>
  );
}
