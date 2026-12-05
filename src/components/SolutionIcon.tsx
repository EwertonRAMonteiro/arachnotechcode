import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  system: (
    <>
      <rect x="4" y="5" width="16" height="12" rx="2" />
      <path d="M4 9h16M8 21h8M12 17v4" />
    </>
  ),
  integration: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 10.8 15.8 7.2M8.2 13.2l7.6 3.6" />
    </>
  ),
  automation: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </>
  ),
  dashboard: (
    <>
      <path d="M4 19V5M4 19h16" />
      <path d="M8 19v-6M12 19v-9M16 19v-4M20 19V8" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
      <path d="M9.5 12l1.8 1.8 3.4-3.6" />
    </>
  ),
  ai: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="3" />
      <path d="M9.5 9.5h.01M14.5 9.5h.01M9 14c1 1 5 1 6 0" />
      <path d="M12 3v3M4 12H2M22 12h-2M12 21v-3" />
    </>
  ),
};

export function SolutionIcon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.system}
    </svg>
  );
}
