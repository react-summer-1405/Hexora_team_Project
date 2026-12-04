const iconPaths = {
  calendar: <><rect x="4" y="5" width="16" height="16" rx="3" /><path d="M8 3v4m8-4v4M4 11h16m-12 4h2m4 0h2" /></>,
  level: <><path d="M5 20v-6m7 6V9m7 11V4" /><path d="m16 6 3-3 3 3" /></>,
  status: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  students: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3" /></>,
  swap: <path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4" />,
  arrow: <path d="M20 12H4m6-6-6 6 6 6" />,
  book: <><path d="M12 6v15M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2Z" /><path d="m6 8 3 1m6 0 3-1" /></>,
};

export default function ComparisonIcon({ name, className = '' }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name] || iconPaths.status}
    </svg>
  );
}
