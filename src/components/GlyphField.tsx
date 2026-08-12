import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Campo generativo de glyphs (marcas orientadas + binário) que flui como um
 * vector-field — o "wow" no estilo motion.dev, mas na identidade da Arachno:
 * tons de verde, teia binária, textura de circuito. Canvas 2D, leve.
 */
type Props = {
  className?: string;
  /** densidade: tamanho da célula em px (menor = mais denso) */
  cell?: number;
  /** intensidade geral do brilho (0–1) */
  intensity?: number;
};

const GLYPHS_LINE = ["/", "—", "\\", "|"];
const GLYPHS_BIN = ["0", "1"];

export function GlyphField({ className = "", cell = 22, intensity = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);

    const parent = canvas.parentElement!;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cell) + 1;
      rows = Math.ceil(h / cell) + 1;
      ctx.font = `${Math.round(cell * 0.62)}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    };

    // campo suave (soma de senos) — sem dependência de noise
    const field = (x: number, y: number, t: number) => {
      const a =
        Math.sin(x * 0.28 + t) +
        Math.sin(y * 0.32 - t * 0.8) +
        Math.sin((x + y) * 0.18 + t * 0.6) +
        Math.sin(Math.hypot(x - cols * 0.5, y - rows * 0.5) * 0.16 - t * 0.9);
      return a / 4; // ~ -1..1
    };

    const cx = () => cols * 0.5;
    const cy = () => rows * 0.5;

    const draw = (time: number) => {
      const t = time * 0.00035;
      ctx.clearRect(0, 0, w, h);

      const maxR = Math.hypot(cx(), cy());
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const v = field(gx, gy, t); // orientação
          const b = (field(gx * 0.7 + 10, gy * 0.7 - 5, t * 1.2) + 1) / 2; // brilho 0..1

          // vignette radial: apaga nas bordas p/ fundir no fundo
          const dr = Math.hypot(gx - cx(), gy - cy()) / maxR;
          const edge = Math.max(0, 1 - dr * 0.8);
          // piso de opacidade + gamma baixo = campo bem visível, não "lavado"
          let alpha = (0.3 + 0.7 * Math.pow(b, 1.15)) * edge * intensity;
          if (alpha < 0.04) continue;

          // glyph: maioria marcas orientadas; picos viram binário aceso
          let glyph: string;
          if (b > 0.86 && Math.random() < 0.5) {
            glyph = GLYPHS_BIN[(gx + gy) & 1];
          } else {
            const idx = Math.min(
              GLYPHS_LINE.length - 1,
              Math.floor(((v + 1) / 2) * GLYPHS_LINE.length)
            );
            glyph = GLYPHS_LINE[idx];
          }

          // cor: verde médio -> accent-dim -> accent -> branco-verde nos picos
          let r: number, g: number, bl: number;
          if (b < 0.45) {
            r = 86; g = 148; bl = 92;
          } else if (b < 0.7) {
            r = 114; g = 171; bl = 83; // accent-dim
          } else if (b < 0.9) {
            r = 168; g = 251; bl = 117; // accent
          } else {
            r = 224; g = 255; bl = 198; // pico luminoso
          }
          // glow real nos pontos mais acesos
          if (b > 0.88) {
            ctx.shadowColor = "rgba(168,251,117,0.9)";
            ctx.shadowBlur = 10;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fillStyle = `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
          ctx.fillText(glyph, gx * cell, gy * cell + 1);
          ctx.shadowBlur = 0;
        }
      }
    };

    let running = true;
    let last = 0;
    const loop = (ts: number) => {
      if (!running) return;
      // ~30fps
      if (ts - last > 33) {
        draw(ts);
        last = ts;
      }
      raf = requestAnimationFrame(loop);
    };

    resize();
    // primeiro frame síncrono: garante conteúdo mesmo se rAF estiver pausado
    draw(performance.now());
    if (!reduce) {
      raf = requestAnimationFrame(loop);
    }

    // Rede de segurança: se o canvas nasceu sem largura (layout ainda não
    // resolvido, container oculto, fonte carregando), o ResizeObserver pode
    // não disparar. Re-mede por timer algumas vezes até obter largura real.
    const retries: number[] = [];
    if (w <= 1) {
      [60, 200, 600, 1200].forEach((ms) => {
        retries.push(
          window.setTimeout(() => {
            const rect = parent.getBoundingClientRect();
            if (rect.width > 1 && Math.abs(rect.width - w) > 1) {
              resize();
              draw(performance.now());
            }
          }, ms)
        );
      });
    }

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(parent);

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduce) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      retries.forEach(clearTimeout);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [cell, intensity, reduce]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
