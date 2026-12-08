import type { Content } from "@/lib/schema";
import { Directions } from "./Directions";
import { Entries } from "./Guide";

export function Transport({ content }: { content: Content }) {
  const t = content.transport;
  return (
    <section id="transport" aria-labelledby="transport-title" className="band scroll-mt-20">
      <div className="wrap">
        <h2 id="transport-title" className="title-lg">{t.title}</h2>
        <p className="lead mt-4 max-w-2xl text-balance">{t.intro}</p>
        <Entries items={t.items} heading="h3" columns="sm:grid-cols-2" />
        {t.journeys.length > 0 && (
          <div className="mt-14 lg:mt-20">
            <h3 className="title-md">{t.journeysTitle}</h3>
            <p className="mt-3 text-[1.0625rem]">{t.journeysNote}</p>
            <Directions journeys={t.journeys} />
          </div>
        )}
      </div>
    </section>
  );
}
