import type { Metadata } from "next";
import { Figtree, Marcellus } from "next/font/google";
import type { CSSProperties } from "react";
import { getContent, siteUrl } from "@/lib/content";
import { themeScript } from "@/lib/theme";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400" });

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getContent();
  return {
    metadataBase: new URL(siteUrl),
    title: seo.title,
    description: seo.description,
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { brand, contact } = await getContent();
  const { colours } = brand;
  const theme = {
    "--brand-action": colours.action,
    "--brand-ink": colours.ink,
    "--brand-tint": colours.tint,
    "--brand-accent": colours.accent,
  } as CSSProperties;

  return (
    <html lang="en" style={theme} className={`${figtree.variable} ${marcellus.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        {contact.whatsapp && <WhatsAppButton number={contact.whatsapp} />}
      </body>
    </html>
  );
}
