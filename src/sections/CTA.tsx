import { site } from "@/content/site";
import { Reveal } from "@/components/Reveal";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { GlyphField } from "@/components/GlyphField";

export function CTA() {
  const { cta, contact } = site;
  return (
    <section id="contato" className="relative border-t border-line py-24 sm:py-28">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-card border border-accent/40 bg-surface p-8 shadow-glow sm:p-14">
            <GlyphField cell={20} intensity={0.5} />
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(100% 100% at 50% 50%, rgba(32,51,32,0.55) 0%, rgba(32,51,32,0.9) 75%)",
              }}
            />
            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
              <span className="eyebrow">{cta.eyebrow}</span>
              <h2 className="mt-4 text-3xl font-black tracking-tightest text-text sm:text-5xl">
                {cta.title}
              </h2>
              <p className="mt-5 text-base text-muted sm:text-lg">{cta.subtitle}</p>

              <div className="mt-9">
                <WhatsAppButton size="lg" />
              </div>

              <a
                href={`mailto:${contact.email}`}
                className="mt-6 font-mono text-sm text-accent-dim transition-colors hover:text-accent"
              >
                {contact.email}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
