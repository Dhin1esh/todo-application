/**
 * Purpose: Persistent left navigation sidebar (240px wide on desktop).
 *
 * Sections:
 * - Brand row: orange-700 square check icon + "TaskFlow"
 * - Navigation: Today, Upcoming, All tasks (active), Completed
 * - Lists: Work, Personal, Errands, Reading list — with coloured dots
 * - Workspace footer: "Me" avatar, "My workspace", "Saved in this browser"
 *
 * Item counts are intentionally omitted until the database integration is added.
 *
 * Responsive behaviour:
 * - Below 1024px (Tailwind `lg` breakpoint) it is hidden off-canvas and slides in
 *   from the left when the Topbar menu button is pressed, backed by a dimmed scrim
 *   that closes it on click.
 *
 * Per assignment scope, sidebar links outside All tasks are static UI items.
 */

/** Outline check SVG inside the orange TaskFlow brand mark. */
function CheckIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Outline calendar-day SVG for the Today navigation item. */
function CalendarDayIcon({ className = "w-4 h-4" }) {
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
      <circle cx="12" cy="15" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Outline calendar-grid SVG for the Upcoming navigation item. */
function CalendarUpcomingIcon({ className = "w-4 h-4" }) {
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
      <path d="M16 2v4M8 2v4M3 10h18M8 14h2M14 14h2M8 18h2" />
    </svg>
  );
}

/** Outline inbox SVG for the All tasks navigation item. */
function InboxIcon({ className = "w-4 h-4" }) {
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
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  );
}

/** Outline check-circle SVG for the Completed navigation item. */
function CheckCircleIcon({ className = "w-4 h-4" }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

/** Outline close SVG for dismissing the mobile sidebar drawer. */
function CloseIcon({ className = "w-4 h-4" }) {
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
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** Primary sidebar navigation items; "All tasks" is rendered as the active page. */
const NAV_ITEMS = [
  { id: "today", label: "Today", Icon: CalendarDayIcon },
  { id: "upcoming", label: "Upcoming", Icon: CalendarUpcomingIcon },
  { id: "all", label: "All tasks", Icon: InboxIcon },
  { id: "completed", label: "Completed", Icon: CheckCircleIcon },
];

/** Sidebar list definitions with their indicator dot colours. */
const LIST_ITEMS = [
  { name: "Work", dotClass: "bg-blue-500" },
  { name: "Personal", dotClass: "bg-emerald-500" },
  { name: "Errands", dotClass: "bg-amber-500" },
  { name: "Reading list", dotClass: "bg-violet-500" },
];

/**
 * @param {object} props
 * @param {boolean} props.isOpen - Controls mobile drawer visibility below 1024px.
 * @param {() => void} props.onClose - Closes the mobile drawer (backdrop or close button).
 */
export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Dimmed backdrop shown only when the mobile drawer is open below 1024px */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-zinc-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[240px] shrink-0 bg-zinc-50 border-r border-zinc-200 flex flex-col transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Sidebar navigation"
      >
        {/* Brand row: orange-700 square with check icon and TaskFlow wordmark */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200/70">
          <div className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-orange-700 text-white flex items-center justify-center shrink-0">
              <CheckIcon className="w-3.5 h-3.5" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-zinc-900">
              TaskFlow
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 -mr-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/70 cursor-pointer"
            aria-label="Close menu"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation links and Lists section */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <ul className="space-y-0.5" aria-label="Views">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              // All tasks is the active page for this assignment
              const isActive = id === "all";
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-current={isActive ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors cursor-pointer ${
                      isActive
                        ? "bg-zinc-200/80 text-zinc-900 font-semibold"
                        : "text-zinc-700 hover:bg-zinc-200/50 font-normal"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-zinc-900" : "text-zinc-500"
                      }`}
                    />
                    <span className="flex-1 text-left truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Lists section with coloured dots (counts deferred until DB integration) */}
          <div>
            <h2 className="px-2.5 mb-1.5 text-xs font-medium text-zinc-500">
              Lists
            </h2>
            <ul className="space-y-0.5" aria-label="Lists">
              {LIST_ITEMS.map((list) => (
                <li key={list.name}>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-zinc-700 hover:bg-zinc-200/50 transition-colors cursor-pointer"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ml-1 mr-1 ${list.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-left truncate">
                      {list.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Workspace footer */}
        <div className="px-4 py-3 border-t border-zinc-200 flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full bg-zinc-200 text-zinc-800 text-xs font-semibold flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            Me
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-900 leading-tight truncate">
              My workspace
            </p>
            <p className="text-xs text-zinc-500 leading-tight truncate mt-0.5">
              Saved in this browser
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
