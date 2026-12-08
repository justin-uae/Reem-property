"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { countries, popular } from "@/lib/countries";

const index = new Map(countries.map(([iso], i) => [iso, i]));
export const dialFor = (iso: string) => countries[index.get(iso) ?? 0][2];
export const isCountry = (iso: string) => index.has(iso);

export function Flag({ iso, className = "" }: { iso: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-4 w-6 shrink-0 rounded-[3px] bg-line bg-no-repeat shadow-[0_0_0_1px_rgb(0_0_0/0.08)] ${className}`}
      style={{ backgroundImage: "url(/flags.webp)", backgroundSize: "24px auto", backgroundPosition: `0 -${(index.get(iso) ?? 0) * 16}px` }}
    />
  );
}

/** The country dialling code in front of the phone number: a button that opens a searchable list. */
export function CountryCode({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (iso: string) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, "");
    if (!q) {
      const top = popular.map((iso) => countries[index.get(iso)!]);
      return [...top, ...countries.filter(([iso]) => !popular.includes(iso))];
    }
    return countries.filter(([iso, name, dial]) => name.toLowerCase().includes(q) || dial.startsWith(q) || iso.toLowerCase() === q);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    search.current?.focus();
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  function show() {
    setQuery("");
    const current = popular.includes(value) ? popular.indexOf(value) : popular.length + countries.filter(([iso]) => !popular.includes(iso)).findIndex(([iso]) => iso === value);
    setActive(Math.max(0, current));
    setOpen(true);
  }

  function choose(iso: string) {
    onChange(iso);
    setOpen(false);
    button.current?.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, options.length - 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(options.length - 1);
    else if (e.key === "Enter") {
      if (options[active]) choose(options[active][0]);
    } else if (e.key === "Escape") {
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  }

  const name = countries[index.get(value) ?? 0][1];

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${name} +${dialFor(value)}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className={`flex h-full min-h-[3.125rem] items-center gap-2 rounded-l-[0.625rem] border border-r-0 bg-card pl-3 pr-2.5 text-ink transition-colors hover:bg-tint ${
          invalid ? "border-danger" : "border-field"
        }`}
      >
        <Flag iso={value} />
        <span className="tabular-nums font-medium">+{dialFor(value)}</span>
        <svg aria-hidden width="12" height="8" viewBox="0 0 12 8" fill="none" className={`text-field transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-3rem))] overflow-hidden rounded-2xl border border-line bg-card shadow-card">
          <div className="border-b border-line p-2">
            <input
              ref={search}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={options[active] ? `${id}-${options[active][0]}` : undefined}
              aria-label="Search countries"
              placeholder="Search country or code"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onKey}
              className="control min-h-11 py-2"
            />
          </div>
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Country code" className="max-h-72 overflow-y-auto overscroll-contain py-1">
            {options.map(([iso, country, dial], i) => (
              <li
                key={iso}
                id={`${id}-${iso}`}
                role="option"
                aria-selected={iso === value}
                data-index={i}
                onPointerMove={() => setActive(i)}
                onClick={() => choose(iso)}
                className={`flex min-h-11 cursor-pointer items-center gap-3 px-3.5 text-[0.9375rem] ${i === active ? "bg-tint" : ""} ${
                  !query && i === popular.length - 1 ? "border-b border-line" : ""
                }`}
              >
                <Flag iso={iso} />
                <span className="flex-1 truncate text-ink">{country}</span>
                <span className="tabular-nums text-body">+{dial}</span>
                {iso === value && (
                  <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="text-action">
                    <path d="m2 7.5 3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            ))}
            {!options.length && <li className="px-3.5 py-3 text-[0.9375rem]">No country matches “{query}”.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The visitor's country from their IP address, falling back to the browser's language setting. */
export async function detectCountry(): Promise<string | null> {
  try {
    const saved = sessionStorage.getItem("country");
    if (saved && isCountry(saved)) return saved;
  } catch {}
  let found: string | null = null;
  try {
    const r = await fetch("https://api.country.is/", { signal: AbortSignal.timeout(4000) });
    const country = ((await r.json()) as { country?: string }).country?.toUpperCase();
    if (country && isCountry(country)) found = country;
  } catch {}
  if (!found) {
    for (const lang of navigator.languages ?? []) {
      const region = lang.split("-")[1]?.toUpperCase();
      if (region && isCountry(region)) {
        found = region;
        break;
      }
    }
  }
  if (found)
    try {
      sessionStorage.setItem("country", found);
    } catch {}
  return found;
}
