import type { Content } from "@/lib/schema";
import { EnquiryLink, PhoneLink, WhatsAppLink } from "./links";
import { Photo } from "./Photo";

export function Contact({ content }: { content: Content }) {
  const { finalCta, contact, area, hero } = content;
  const link = "inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <section id="contact" className="relative overflow-hidden bg-deep text-white [&_:focus-visible]:outline-white">
      <div className="relative h-64 overflow-hidden sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2 lg:[clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]">
        <Photo image={{ src: hero.image.src, alt: "" }} sizes="(min-width: 1024px) 60vw, 100vw" className="object-[82%_50%]" />
      </div>
      <div className="wrap relative py-14 lg:py-28">
        <div className="max-w-xl lg:w-[45%]">
          <h2 className="title-lg text-white">{finalCta.title}</h2>
          <p className="lead mt-4 text-white/90">{finalCta.body}</p>
          <EnquiryLink className="btn mt-8 min-h-14 bg-white px-9 text-lg text-deep hover:bg-accent">{finalCta.button}</EnquiryLink>
          <h3 className="mt-12 text-2xl text-white">Contact information</h3>
          <ul className="mt-2 text-white/90">
            <li className="py-1">
              Area covered: {area.name}, {area.emirate}
            </li>
            {contact.phone && (
              <li>
                <PhoneLink number={contact.phone} className={link} />
              </li>
            )}
            {contact.whatsapp && (
              <li>
                <WhatsAppLink number={contact.whatsapp} className={link} />
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className={link}>
                  {contact.email}
                </a>
              </li>
            )}
            {!contact.phone && !contact.whatsapp && !contact.email && (
              <li className="py-1">Send the enquiry form and an agent will reply by phone, WhatsApp or email.</li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
