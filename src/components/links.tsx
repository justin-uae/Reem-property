"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

export const ENQUIRY_EVENT = "enquiry:open";

/** Every repeat call to action. Sends the visitor to the one form, with a building if given. */
export function EnquiryLink(props: {
  building?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href="#enquiry"
      className={props.className}
      onClick={() => {
        window.dispatchEvent(new CustomEvent(ENQUIRY_EVENT, { detail: props.building ?? null }));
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
