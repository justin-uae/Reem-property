"use client";

import { track } from "@/lib/analytics";

/** Floating WhatsApp button, bottom right on every page. */
export function WhatsAppButton({ number }: { number: string }) {
  return (
    <a
      href={`https://wa.me/${number.replace(/\D/g, "")}`}
      rel="noopener"
      aria-label={`Chat with us on WhatsApp, ${number}`}
      onClick={() => track("whatsapp_click", {})}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex min-h-14 items-center gap-2 rounded-full bg-[#15803d] px-4 font-semibold text-white shadow-card transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803d] print:hidden sm:right-6 sm:bottom-6"
    >
      <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
        <path d="M9 8.3c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.6.7c.6 1.2 1.5 2.1 2.8 2.8l.7-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .4-.2.7-.5.8-.9.5-2 .5-3-.1-1.8-.9-3.3-2.4-4.3-4.3-.6-1-.6-2.1-.1-3z" fill="currentColor" stroke="none" />
      </svg>
      <span>WhatsApp</span>
    </a>
  );
}
