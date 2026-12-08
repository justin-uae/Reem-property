"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

export const ENQUIRY_EVENT = "enquiry:open";

/** A building or off-plan project added to the enquiry. */
export type Pick = { name: string; kind: "Building" | "Project" };

/** Every repeat call to action. Sends the visitor to the form on the page, with a building or project if given. */
export function EnquiryLink(props: {
  building?: string;
  kind?: Pick["kind"];
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href="#enquiry"
      className={props.className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent<Pick | null>(ENQUIRY_EVENT, {
            detail: props.building ? { name: props.building, kind: props.kind ?? "Building" } : null,
          }));
      }}
    >
      {props.children}
    </a>
  );
}

export function PhoneLink({ number, className }: { number: string; className?: string }) {
  return (
    <a href={`tel:${number.replace(/\s/g, "")}`} className={className} onClick={() => track("phone_click", {})}>
      Call {number}
    </a>
  );
}

export function WhatsAppLink({ number, className }: { number: string; className?: string }) {
  return (
    <a href={`https://wa.me/${number.replace(/\D/g, "")}`} className={className} rel="noopener" onClick={() => track("whatsapp_click", {})}>
      WhatsApp {number}
    </a>
  );
}
