import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
};

export function SectionHeader({ eyebrow, title, subtitle, align = "left" }: Props) {
  const alignCls = align === "center" ? "items-center text-center mx-auto" : "items-start";
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-3 ${alignCls}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="text-3xl font-extrabold tracking-tightest text-text sm:text-4xl md:text-[2.75rem] md:leading-[1.05]">
        {title}
      </h2>
      {subtitle && <p className="text-base text-muted sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}
