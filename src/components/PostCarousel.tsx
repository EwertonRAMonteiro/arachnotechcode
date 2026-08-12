import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { postsContent } from "@/content/posts";

/**
 * Carrossel 3D "coverflow": o card central fica em destaque e os laterais
 * giram/afastam conforme a distância do centro. Suporta arraste, teclado,
 * scroll nativo (touch/trackpad), setas, dots e avanço automático.
 * Os transforms são aplicados direto no DOM dentro de rAF — sem re-render.
 */
export function PostCarousel() {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  /** alvo do scroll-snap — NUNCA recebe transform (senão o snap se desloca) */
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  /** wrapper interno — recebe os transforms 3D */
  const innerRef = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const rafRef = useRef(0);

  const items = postsContent.items;

  /** Recalcula transforms conforme a posição de cada card no trilho. */
  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const center = trackRect.left + trackRect.width / 2;

    let best = 0;
    let bestDist = Infinity;

    cardsRef.current.forEach((el, i) => {
      if (!el) return;
      // posição de LAYOUT (imune aos transforms aplicados no wrapper interno)
      const cardCenter =
        trackRect.left - track.scrollLeft + el.offsetLeft + el.offsetWidth / 2;
      const dist = cardCenter - center;
      const norm = Math.max(-2, Math.min(2, dist / (el.offsetWidth + 20)));
      const abs = Math.abs(norm);

      if (abs < bestDist) {
        bestDist = abs;
        best = i;
      }

      const inner = innerRef.current[i];
      if (reduce || !inner) return;
      const scale = 1 - Math.min(abs * 0.11, 0.24);
      const rotate = -norm * 9;
      const translateZ = -abs * 60;
      const opacity = 1 - Math.min(abs * 0.42, 0.68);
      const blur = Math.min(abs * 1.6, 3.2);

      inner.style.transform = `translateZ(${translateZ}px) rotateY(${rotate}deg) scale(${scale})`;
      inner.style.opacity = String(opacity);
      inner.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
      el.style.zIndex = String(100 - Math.round(abs * 10));
    });

    setActive((prev) => (prev === best ? prev : best));
  }, [reduce]);

  const onScroll = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(update);
  }, [update]);

  useEffect(() => {
    update();
    const onResize = () => update();
    window.addEventListener("resize", onResize);
    // reposiciona depois que as imagens carregam (mudam a largura)
    const t = window.setTimeout(update, 400);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
      cancelAnimationFrame(rafRef.current);
    };
  }, [update]);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    const el = cardsRef.current[i];
    if (!track || !el) return;
    // Usa métricas de LAYOUT (offsetLeft/offsetWidth): getBoundingClientRect
    // devolveria o tamanho já com scale() aplicado, descentralizando o card.
    // O trilho é position:relative, então offsetLeft é relativo a ele.
    const left = el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2;
    track.scrollTo({ left, behavior: "smooth" });
  }, []);

  const move = useCallback(
    (dir: 1 | -1) => {
      const next = (active + dir + items.length) % items.length;
      goTo(next);
    },
    [active, goTo, items.length]
  );

  // avanço automático
  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => move(1), 4200);
    return () => window.clearInterval(id);
  }, [reduce, paused, move]);

  // arraste com o mouse
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let down = false;
    let startX = 0;
    let startLeft = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      down = true;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.style.cursor = "grabbing";
      setPaused(true);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) track.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
      track.style.cursor = "";
    };

    track.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      track.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* trilho */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Publicações recentes"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            move(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            move(-1);
          }
        }}
        className="no-scrollbar relative flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-[calc(50%-8.5rem)] py-10 sm:px-[calc(50%-10.5rem)]"
        style={{ perspective: "1400px" }}
      >
        {items.map((post, i) => (
          <article
            key={post.src}
            ref={(el) => (cardsRef.current[i] = el)}
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${items.length}: ${post.title}`}
            className="group relative w-[17rem] shrink-0 snap-center sm:w-[21rem]"
          >
            <div
              ref={(el) => (innerRef.current[i] = el)}
              style={{
                transformStyle: "preserve-3d",
                transition: reduce ? undefined : "filter .25s linear",
                willChange: "transform, opacity",
              }}
              className={`relative overflow-hidden rounded-card border bg-surface/60 transition-[border-color,box-shadow] duration-500 ${
                i === active
                  ? "border-accent/70 shadow-glow"
                  : "border-line shadow-none"
              }`}
            >
              <img
                src={post.src}
                alt={post.title}
                width={860}
                height={1152}
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="block aspect-[3/4] w-full select-none object-cover"
              />
              {/* gradiente + legenda */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
                style={{
                  background:
                    "linear-gradient(to top, rgba(15,26,15,0.96) 8%, rgba(15,26,15,0.72) 42%, transparent 100%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span className="inline-flex rounded-full border border-accent/40 bg-bg/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-accent backdrop-blur-sm">
                  {post.tag}
                </span>
                <h3 className="mt-3 text-base font-extrabold leading-tight text-text sm:text-lg">
                  {post.title}
                </h3>
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted sm:text-sm">
                  {post.text}
                </p>
              </div>
              {/* varredura de brilho no card ativo */}
              {i === active && !reduce && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 40%, rgba(168,251,117,0.10) 50%, transparent 60%)",
                  }}
                />
              )}
            </div>
          </article>
        ))}
      </div>

      {/* setas */}
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="Post anterior"
        className="absolute left-1 top-1/2 z-[200] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/80 text-text backdrop-blur-md transition-colors hover:border-accent hover:text-accent md:flex"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="Próximo post"
        className="absolute right-1 top-1/2 z-[200] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg/80 text-text backdrop-blur-md transition-colors hover:border-accent hover:text-accent md:flex"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>

      {/* indicadores */}
      <div className="mt-2 flex items-center justify-center gap-2">
        {items.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Ir para o post ${i + 1}`}
            aria-current={i === active}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === active ? "w-7 bg-accent shadow-glow-sm" : "w-1.5 bg-muted/40 hover:bg-muted"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
