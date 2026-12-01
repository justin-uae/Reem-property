"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  ["Buildings", "#buildings"],
  ["Area Guide", "#area-guide"],
  ["Contact", "#contact"],
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const href = `#${e.target.id}`;
          setCurrent((now) => (e.isIntersecting ? href : now === href ? "" : now));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const [, href] of links) {
      const section = document.querySelector(href);
      if (section) watcher.observe(section);
    }
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <nav ref={nav} aria-label="Main">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="main-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="-mr-2.5 grid size-12 place-items-center rounded-lg text-ink md:hidden"
      >
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={open ? "M5 5l14 14M19 5 5 19" : "M3 6.500h18M3 12h18M3 17.500h18"} />
        </svg>
      </button>
      <ul
        id="main-menu"
        className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full border-y border-line bg-white px-[clamp(1.25rem,4.5vw,4rem)] py-2 shadow-card md:static md:flex md:gap-10 md:border-0 md:p-0 md:shadow-none lg:gap-12`}
      >
        {links.map(([label, href]) => (
          <li key={href} className="border-b border-line last:border-0 md:border-0">
            <a
              href={href}
              aria-current={current === href ? "true" : undefined}
              onClick={() => setOpen(false)}
              className="flex min-h-14 items-center text-lg font-medium text-ink transition-colors hover:text-action aria-current:text-action md:min-h-20 md:border-b-2 md:border-transparent md:pt-0.5 md:text-base md:aria-current:border-action"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
