import { useEffect, useRef } from "react";

type Props = { analyserRef: React.RefObject<AnalyserNode | null>; active: boolean };

const BARS = 48;

export function Waveform({ analyserRef, active }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bars = Array.from(el.children) as HTMLElement[];
    if (!active) {
      bars.forEach((b) => (b.style.transform = "scaleY(0.08)"));
      return;
    }
    let raf = 0;
    const data = new Uint8Array(256);
    const levels = new Array(BARS).fill(0.08);
    const tick = () => {
      const a = analyserRef.current;
      if (a) {
        a.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = ((data[i] ?? 128) - 128) / 128;
          sum += v * v;
        }
        const rms = Math.min(1, Math.sqrt(sum / data.length) * 4.5);
        levels.shift();
        levels.push(Math.max(0.08, rms));
        bars.forEach((b, i) => (b.style.transform = `scaleY(${levels[i]})`));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, analyserRef]);

  return (
    <div ref={ref} aria-hidden className="flex h-12 w-full max-w-sm items-center justify-between gap-[3px]">
      {Array.from({ length: BARS }).map((_, i) => (
        <span
          key={i}
          className={`h-full w-[3px] origin-center rounded-full transition-transform duration-75 ${active ? "bg-signal" : "bg-border"}`}
          style={{ transform: "scaleY(0.08)" }}
        />
      ))}
    </div>
  );
}
