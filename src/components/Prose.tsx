import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/lib/guides";

/** **bold** and [links](/path/). Internal links use Link; anything else opens normally. */
export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = m.index;
    if (m[1]) out.push(<strong key={key} className="font-semibold text-ink"><Inline text={m[1]} /></strong>);
    else if (m[3].startsWith("/"))
      out.push(<Link key={key} href={m[3]} className="text-link"><Inline text={m[2]} /></Link>);
    else out.push(<a key={key} href={m[3]} rel="noopener" className="text-link"><Inline text={m[2]} /></a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[1.0625rem] leading-[1.75]">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h2":
            return <h2 key={i} id={b.id} className="mt-12 scroll-mt-28 text-[1.75rem] leading-tight first:mt-0 sm:text-[2rem]">{b.text}</h2>;
          case "h3":
            return <h3 key={i} id={b.id} className="mt-8 scroll-mt-28 font-sans text-xl font-semibold text-ink">{b.text}</h3>;
          case "p":
            return <p key={i} className="mt-4"><Inline text={b.text} /></p>;
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={i} className={`mt-4 space-y-2 pl-6 ${b.type === "ul" ? "list-disc marker:text-action" : "list-decimal marker:font-semibold marker:text-action"}`}>
                {b.items.map((item, j) => <li key={j} className="pl-1.5"><Inline text={item} /></li>)}
              </List>
            );
          }
          case "table":
            return (
              <div key={i} className="mt-6 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[34rem] border-collapse text-left text-[0.9375rem] leading-snug">
                  <thead className="bg-tint text-ink">
                    <tr>{b.head.map((h, j) => <th key={j} scope="col" className="px-4 py-3 font-semibold">{h ? <Inline text={h} /> : <span className="sr-only">Topic</span>}</th>)}</tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} className="border-t border-line">
                        {row.map((c, k) => k === 0
                          ? <th key={k} scope="row" className="px-4 py-3 font-semibold text-ink"><Inline text={c} /></th>
                          : <td key={k} className="px-4 py-3"><Inline text={c} /></td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
