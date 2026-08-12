import { site } from "@/content/site";

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.8 14.09c-.24.68-1.42 1.32-1.95 1.36-.5.05-1.13.24-3.7-.77-3.11-1.23-5.09-4.42-5.24-4.62-.15-.2-1.25-1.66-1.25-3.17 0-1.51.79-2.25 1.07-2.56.28-.31.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.24.6.83 2.06.9 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.63 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.65-.07.18-.2.75-.87.95-1.17.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.22.57.35.07.12.07.72-.17 1.4Z" />
    </svg>
  );
}

type Props = {
  variant?: "solid" | "outline";
  size?: "md" | "lg";
  className?: string;
  children?: React.ReactNode;
};

export function WhatsAppButton({ variant = "solid", size = "md", className = "", children }: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-[transform,background-color,box-shadow] duration-200 hover:scale-[1.03] active:scale-95 focus-visible:outline-2";
  const sizes = size === "lg" ? "px-7 py-3.5 text-base" : "px-5 py-2.5 text-sm";
  const variants =
    variant === "solid"
      ? "bg-accent text-[#0b140b] hover:shadow-glow"
      : "border border-line text-text hover:border-accent hover:text-accent";

  return (
    <a
      href={site.contact.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${sizes} ${variants} ${className}`}
    >
      <WhatsAppIcon className="h-[1.1em] w-[1.1em]" />
      {children ?? site.contact.whatsappLabel}
    </a>
  );
}
