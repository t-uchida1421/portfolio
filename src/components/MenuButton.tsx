"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Emblem } from "@/components/Emblem";
import { menu, pages, site } from "@/lib/site";

/**
 * The only site navigation: a round button floating top-right over the hero
 * image, opening a full-screen dark menu. Escape closes it and focus returns
 * to the button.
 */
export function MenuButton() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      button?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? "メニューを閉じる" : "メニューを開く"}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((o) => !o)}
        className="fixed top-3.5 right-3.5 z-50 flex size-12 flex-col items-center justify-center gap-[5px] rounded-full bg-surface text-ink shadow-[0_6px_18px_rgb(13_13_16/0.18)] transition-transform hover:scale-105 md:top-6 md:right-6 md:size-14"
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <>
            <span className="h-0.5 w-5 bg-ink" />
            <span className="h-0.5 w-5 bg-ink" />
            <span className="ml-2 h-0.5 w-3 bg-ink" />
          </>
        )}
      </button>

      {open && (
        <div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="メニュー"
          className="menu-in grid-ink fixed inset-0 z-40 overflow-y-auto text-bg"
        >
          <div className="mx-auto grid min-h-full max-w-6xl gap-10 px-5 pt-24 pb-10 md:grid-cols-[1fr_auto] md:items-center md:gap-16 md:px-10 md:py-24">
            <nav aria-label="メニュー">
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/50">MENU</p>
              <ul className="mt-4 flex flex-col">
                {menu.map((m, i) => {
                  const current = m.href === "/" ? pathname === "/" : pathname.startsWith(m.href);
                  return (
                    <li
                      key={m.href}
                      className="anim-rise border-t border-white/15"
                      style={{ animationDelay: `${80 + i * 60}ms` }}
                    >
                      <Link
                        ref={i === 0 ? firstLinkRef : undefined}
                        href={m.href}
                        onClick={close}
                        aria-current={current ? "page" : undefined}
                        className="group grid grid-cols-[1fr_auto] items-center gap-x-4 py-4 md:py-5"
                      >
                        <span className="flex flex-col gap-1">
                          <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-white/50 md:text-[11px]">
                            {current && <span className="size-1.5 rounded-full bg-[#9aa4ff]" />}
                            {m.en}
                          </span>
                          <span className="font-display text-3xl leading-tight font-black transition-colors group-hover:text-[#9aa4ff] md:text-5xl">
                            {m.label}
                          </span>
                          <span className="text-[13px] text-white/60">{m.desc}</span>
                        </span>
                        <span
                          aria-hidden
                          className="text-2xl text-white/40 transition-transform group-hover:translate-x-1 group-hover:text-white md:text-3xl"
                        >
                          →
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                href={pages.contact.path}
                onClick={close}
                className="anim-rise mt-8 flex items-center justify-between gap-4 bg-accent px-5 py-5 text-accent-ink hover:brightness-110 md:px-7 md:py-6"
                style={{ animationDelay: `${80 + menu.length * 60}ms` }}
              >
                <span className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-white/70 md:text-[11px]">CONTACT</span>
                  <span className="font-display text-2xl font-black md:text-3xl">相談する</span>
                  <span className="text-[13px] text-white/80">
                    やりたいことを一言で。作業と金額を整理してお返しします
                  </span>
                </span>
                <span aria-hidden className="text-3xl">
                  →
                </span>
              </Link>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50">
                <Link href={pages.privacy.path} onClick={close} className="hover:text-white">
                  {pages.privacy.name}
                </Link>
                <span>© {site.name}</span>
              </div>
            </nav>

            <div aria-hidden className="hidden flex-col items-center gap-6 md:flex">
              <Emblem className="relative size-56" />
              <p className="tate font-display text-xl font-black tracking-[0.1em] text-white/80">
                作って終わりにしない
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
