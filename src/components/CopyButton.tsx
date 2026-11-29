"use client";

import { useState } from "react";

export function CopyButton({ text, label = "コードをコピー" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
      className="rounded-lg border border-line px-3 py-1.5 text-sm font-bold hover:border-accent hover:text-accent"
    >
      <span aria-live="polite">{done ? "コピーしました" : label}</span>
    </button>
  );
}
