"use client";

import { useEffect, useState } from "react";

/**
 * Types out rule-based findings one after another (案1). The first finding is
 * rendered in full on the server, so the frame is complete before any script
 * runs; with reduced motion it simply stays.
 */
export function InsightTicker({ items }: { items: string[] }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(items[0]?.length ?? 0);

  useEffect(() => {
    if (items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idx = 0;
    let chars = items[0].length;
    let timer: number;
    const tick = () => {
      if (chars < items[idx].length) {
        chars += 1;
        setShown(chars);
        timer = window.setTimeout(tick, 55);
      } else {
        timer = window.setTimeout(() => {
          idx = (idx + 1) % items.length;
          chars = 0;
          setIndex(idx);
          setShown(0);
          tick();
        }, 3400);
      }
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [items]);

  return (
    <div className="hero-card absolute top-12 border border-white/20 bg-ink/80 p-3 backdrop-blur-sm md:top-16 md:p-4">
      <p className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-white/60 md:text-[11px]">
        <span className="size-1.5 rounded-full bg-[#9aa4ff]" />
        所見（自動生成）
      </p>
      <p className="mt-2 min-h-[6.8em] text-[12px] leading-[1.7] text-white md:text-[14px]">
        {items[index]?.slice(0, shown)}
        <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-white/80" />
      </p>
    </div>
  );
}
