import { SpiderLogo } from "./SpiderLogo";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="ArachnoTechCode — início"
    >
      <SpiderLogo className="h-9 w-auto text-accent transition-transform duration-300 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tightest text-text">
          Arachno<span className="text-accent">TechCode</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
          Soluções em Software
        </span>
      </span>
    </a>
  );
}
