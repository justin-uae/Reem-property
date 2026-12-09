/**
 * The only events this site sends. Parameters are limited to the fixed values below,
 * so names, phone numbers, emails and free text cannot reach analytics.
 */
type Events = {
  form_start: { intent: "rent" | "buy" };
  form_step_complete: { step: 1 | 2; intent: "rent" | "buy" };
  enquiry_submitted: { intent: "rent" | "buy" };
  landlord_form_start: { listing: "rent" | "sell" };
  landlord_submitted: { listing: "rent" | "sell" };
  phone_click: Record<string, never>;
  whatsapp_click: Record<string, never>;
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track<E extends keyof Events>(event: E, params: Events[E]) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", event, params);
  else (window.dataLayer ??= []).push({ event, ...params });
}
