"use client";

import { useSyncExternalStore } from "react";

const read = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function subscribe(onChange: () => void) {
  const watcher = new MutationObserver(onChange);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // Follow the system setting while the visitor has not chosen.
  const system = matchMedia("(prefers-color-scheme: dark)");
  const follow = (e: MediaQueryListEvent) => {
    if (!localStorage.getItem("theme")) document.documentElement.dataset.theme = e.matches ? "dark" : "light";
  };
  system.addEventListener("change", follow);
  return () => {
    watcher.disconnect();
    system.removeEventListener("change", follow);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => "light");
  const dark = theme === "dark";
  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => {
        const next = dark ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch {}
      }}
      className="grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-tint"
    >
      <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" />
          </>
        ) : (
          <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
        )}
      </svg>
    </button>
  );
}
