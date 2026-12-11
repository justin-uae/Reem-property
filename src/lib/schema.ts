import { z } from "zod";

/** The shape of content/<site>.json. The build stops if the file does not match. */

const text = z.string().trim().min(1, "Required").max(4000);
const optionalText = z.string().trim().max(4000);
const webUrl = z.string().regex(/^https:\/\/\S+$/, "Use a full https:// link");
const colour = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex colour such as #0b3fd1");

const link = z.object({ label: text, url: webUrl });

const image = z.object({
  src: z.string().regex(/^\/images\/[\w.-]+$/, "Use a file in public/images, e.g. /images/hero.avif"),
  alt: text,
});

const building = z.object({
  name: z.string().trim().min(1, "Required").max(100),
  image,
  district: z.string().trim().min(1).max(40),
  location: text,
  homes: optionalText.optional(),
  facilities: z.array(z.string().trim().min(1).max(40)).optional(),
  parking: optionalText.optional(),
  nearby: optionalText.optional(),
});

const guideItem = z.object({
  name: text,
  meta: optionalText,
  detail: text,
  links: z.array(link),
});

const guideSection = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, "Lower-case letters, numbers and hyphens only"),
  navLabel: text,
  title: text,
  intro: text,
  image: image.nullable(),
  items: z.array(guideItem).min(1),
});

const phone = z.string().regex(/^(\+[0-9 ]{7,20})?$/, "Use international format, e.g. +971 2 000 0000, or leave empty");

export const contentSchema = z
  .object({
    area: z.object({ name: z.string().trim().min(1).max(80), emirate: text }),
    brand: z.object({
      name: text,
      logo: image.nullable(),
      companyName: optionalText,
      /** Trade licence or broker permit, shown on the About page and in the footer once filled in. */
      licence: optionalText.default(""),
      /** Office address, shown once filled in. */
      address: optionalText.default(""),
      colours: z.object({ action: colour, ink: colour, tint: colour, accent: colour }),
    }),
    contact: z.object({ phone, whatsapp: phone, email: z.union([z.email(), z.literal("")]) }),
    analytics: z.object({ ga4Id: z.string().regex(/^(G-[A-Z0-9]+)?$/, "A GA4 ID looks like G-XXXXXXX") }),
    seo: z.object({ title: text, description: text, privacyTitle: text, privacyDescription: text }),
    hero: z.object({
      heading: text,
      intro: text,
      image,
      teasers: z.array(
        z.object({ title: text, text, href: z.string().regex(/^\/[a-z-]*\/?$/,"Use a page on this site, e.g. /towers/"), image: image.extend({ alt: z.literal("") }) }),
      ),
    }),
    form: z.object({
      bedrooms: z.array(z.string().trim().min(1).max(60)).min(1),
      rentBudgets: z.array(z.string().trim().min(1).max(60)).min(1),
      buyBudgets: z.array(z.string().trim().min(1).max(60)).min(1),
      commercialTypes: z.array(z.string().trim().min(1).max(60)).min(1),
      commercialRentBudgets: z.array(z.string().trim().min(1).max(60)).min(1),
      commercialBuyBudgets: z.array(z.string().trim().min(1).max(60)).min(1),
    }),
    buildings: z.object({ title: text, intro: text, items: z.array(building).min(1) }),
    offPlan: z.object({ title: text, intro: text }),
    contactPage: z.object({ seoTitle: text, description: text, title: text, intro: text }),
    landlords: z.object({
      seoTitle: z.string().trim().min(1).max(60, "Keep page titles to 60 characters"),
      description: z.string().trim().min(70).max(160, "Keep descriptions to 160 characters"),
      title: text,
      intro: text,
      points: z.array(text),
      services: z.array(z.object({ id: guideSection.shape.id, title: text, intro: text, items: z.array(text).min(1) })).min(1),
      stepsTitle: text,
      steps: z.array(z.tuple([text, text])).min(1),
      documentsTitle: text,
      documentsIntro: text,
      documents: z.array(text).min(1),
      whyTitle: text,
      why: z.array(z.tuple([text, text])),
      faqs: z.array(z.object({ q: text, a: text })),
      formTitle: text,
    }),
    guide: z.object({ title: text, intro: text, sections: z.array(guideSection).min(1) }),
    transport: z.object({
      title: text,
      intro: text,
      items: z.array(guideItem).min(1),
      journeysTitle: text,
      journeysNote: text,
      journeys: z.array(
        z.object({
          from: text,
          to: text,
          mode: text,
          time: text,
          fromPoint: z.tuple([z.number(), z.number()]),
          toPoint: z.tuple([z.number(), z.number()]),
          map: z.string().startsWith("/images/maps/"),
        }),
      ),
    }),
    finalCta: z.object({ title: text, body: text, button: text }),
    privacy: z.object({
      updatedOn: text,
      intro: text,
      sections: z.array(z.object({ title: text, body: text })).min(1),
    }),
  })
  .refine((c) => new Set(c.buildings.items.map((b) => b.name)).size === c.buildings.items.length, {
    path: ["buildings", "items"],
    message: "Building names must be unique",
  })
  .refine((c) => new Set(c.guide.sections.map((s) => s.id)).size === c.guide.sections.length, {
    path: ["guide", "sections"],
    message: "Section ids must be unique",
  });

export type Content = z.infer<typeof contentSchema>;
export type SiteImage = z.infer<typeof image>;
export type GuideItem = z.infer<typeof guideItem>;
