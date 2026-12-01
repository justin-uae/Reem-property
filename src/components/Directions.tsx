"use client";

import Image from "next/image";
import { useState } from "react";
import type { Content } from "@/lib/schema";

type Journey = Content["transport"]["journeys"][number];

/** A directions panel in the style of a maps app. Maps are drawn ahead of time by scripts/make-maps.mjs. */
export function Directions({ journeys }: { journeys: Journey[] }) {
  const [selected, setSelected] = useState(0);
  // A map is only downloaded once its journey has been chosen.
  const [seen, setSeen] = useState([0]);
  const current = journeys[selected];

  function choose(i: number) {
    setSelected(i);
    if (!seen.includes(i)) setSeen([...seen, i]);
  }

  return (
    <div className="mt-7 grid overflow-hidden rounded-3xl border border-line bg-white text-[#202124] shadow-card lg:grid-cols-[25rem_1fr]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#9bdcf0] sm:aspect-[16/9] lg:order-last lg:aspect-auto lg:min-h-[36rem]">
        {journeys.map((j, i) =>
          seen.includes(i) ? (
            <Image
              key={j.map}
              src={j.map}
              alt={`Map of the drive from ${j.from} to ${j.to}`}
              aria-hidden={i !== selected}
              fill
              unoptimized
              className={`object-cover transition-opacity duration-300 ${i === selected ? "" : "opacity-0"}`}
            />
          ) : null,
        )}
        <p className="absolute left-3 top-3 flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 font-semibold shadow-[0_2px_8px_rgb(60_64_67/0.35)] sm:left-4 sm:top-4">
          <Car />
          <span aria-live="polite">
            {current.time} <span className="font-normal text-[#5f6368]">by {current.mode.toLowerCase()}</span>
          </span>
        </p>
        <p className="absolute bottom-0 right-0 bg-white/85 px-2 py-0.5 text-xs text-[#3c4043]">
          © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://openmaptiles.org/">OpenMapTiles</a>
        </p>
      </div>

      <div className="flex flex-col">
        <div className="bg-[#1967d2] p-5 text-white sm:p-6">
          <dl className="grid grid-cols-[1.25rem_1fr] items-center gap-x-3 gap-y-2.5">
            <dt>
              <span className="sr-only">From</span>
              <span aria-hidden className="mx-auto block size-3.5 rounded-full border-[3px] border-white" />
            </dt>
            <dd className="truncate rounded-lg bg-[#1558b8] px-3.5 py-2.5 font-medium leading-tight">{current.from}</dd>
            <dt>
              <span className="sr-only">To</span>
              <Pin className="mx-auto fill-white" />
            </dt>
            <dd className="truncate rounded-lg bg-[#1558b8] px-3.5 py-2.5 font-medium leading-tight">{current.to}</dd>
          </dl>
        </div>
        <ul className="flex flex-1 flex-col">
          {journeys.map((j, i) => (
            <li key={j.map} className="flex flex-1 border-b border-[#e8eaed] last:border-0">
              <button
                type="button"
                aria-pressed={i === selected}
                onClick={() => choose(i)}
                className={`relative flex w-full items-center gap-4 px-5 py-4 text-left transition-colors sm:px-6 ${i === selected ? "bg-[#e8f0fe]" : "hover:bg-[#f6f8fb]"}`}
              >
                {i === selected && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-[#1a73e8]" />}
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${i === selected ? "bg-[#1a73e8] text-white" : "bg-[#f1f3f4] text-[#5f6368]"}`}>
                  <Car />
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block font-semibold">{j.to}</span>
                  <span className="block text-[0.9375rem] text-[#5f6368]">from {j.from}</span>
                </span>
                <span className="shrink-0 font-semibold text-[#137333]">{j.time.replace(/^About /, "~")}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Car() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M18.900 6a1.500 1.500 0 0 0-1.400-1h-11a1.500 1.500 0 0 0-1.400 1L3 12v8c0 .6.400 1 1 1h1c.6 0 1-.400 1-1v-1h12v1c0 .6.400 1 1 1h1c.6 0 1-.400 1-1v-8l-2.100-6ZM6.500 16a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3Zm11 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3ZM5 11l1.500-4.500h11L19 11H5Z" />
    </svg>
  );
}

function Pin({ className }: { className?: string }) {
  return (
    <svg aria-hidden width="16" height="20" viewBox="0 0 16 20" className={className}>
      <path fillRule="evenodd" d="M8 20s7-6.800 7-12A7 7 0 1 0 1 8c0 5.200 7 12 7 12Zm0-9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z" />
    </svg>
  );
}
