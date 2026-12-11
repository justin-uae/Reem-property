"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  ["Home", "/"],
  ["Rent", "/apartments-for-rent/"],
  ["Buy", "/apartments-for-sale/"],
  ["Off-plan", "/off-plan/"],
  ["Towers", "/towers/"],
  ["Commercial", "/commercial-property/"],
  ["Guides", "/guides/"],
  ["Landlords", "/landlords/"],
  ["Contact", "/contact/"],
];

/** The site's main pages. `current` marks the section the page belongs to. */
export function Nav({ current = "" }: { home?: boolean; current?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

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
        className="-mr-2.5 grid size-12 place-items-center rounded-lg text-ink lg:hidden"
      >
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={open ? "M5 5l14 14M19 5 5 19" : "M3 6.500h18M3 12h18M3 17.500h18"} />
        </svg>
      </button>
      <ul
        id="main-menu"
        className={`${open ? "block" : "hidden"} absolute inset-x-0 top-full border-y border-line bg-surface px-[clamp(1.25rem,4.5vw,4rem)] py-2 shadow-card lg:static lg:flex lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-8`}
      >
        {links.map(([label, href]) => (
          <li key={href} className="border-b border-line last:border-0 lg:border-0">
            <a
              href={href}
              aria-current={current === href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="flex min-h-14 items-center text-lg font-medium text-ink transition-colors hover:text-action aria-current:text-action lg:min-h-20 lg:border-b-2 lg:border-transparent lg:pt-0.5 lg:text-base lg:aria-current:border-action"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
