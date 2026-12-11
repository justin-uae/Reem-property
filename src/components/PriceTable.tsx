import { aed, bedLabel, getPrices, longDate, type PriceKind } from "@/lib/prices";

/** Asking prices by bedroom from content/prices.json, with the source and the date they were checked. */
export function PriceTable({ kind, beds, districts = false }: { kind: PriceKind; beds?: string; districts?: boolean }) {
  const prices = getPrices();
  const t = prices[kind];
  const rows = Object.entries(t.beds);
  const per = kind === "rent" ? " a year" : "";
  return (
    <div className="not-prose rounded-3xl bg-tint p-6 sm:p-7">
      <table className="w-full text-left text-[1.0625rem]">
        <caption className="mb-3 text-left font-semibold text-ink">
          {t.label} on Reem Island{per && " (AED a year)"}
        </caption>
        <thead>
          <tr className="border-b border-line text-sm">
            <th scope="col" className="py-2 font-semibold">Apartment</th>
            <th scope="col" className="py-2 font-semibold">{kind === "rent" ? "Average asking rent" : "Average asking price"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([b, v]) => (
            <tr key={b} className={`border-b border-line last:border-0 ${b === beds ? "font-semibold text-ink" : ""}`}>
              <th scope="row" className="py-2.5 font-normal">{bedLabel(b)}</th>
              <td className="py-2.5">{aed(v)}{per}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {districts && (
        <table className="mt-6 w-full text-left text-[1.0625rem]">
          <caption className="mb-3 text-left font-semibold text-ink">By district, all apartment sizes</caption>
          <tbody>
            {Object.entries(t.districts).map(([d, v]) => (
              <tr key={d} className="border-b border-line last:border-0">
                <th scope="row" className="py-2.5 font-normal">{d}</th>
                <td className="py-2.5">{aed(v)}{per}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-4 text-sm">
        Asking prices in listings, not agreed prices, rounded. Source:{" "}
        <a href={t.url} className="text-link" rel="noopener">{t.source}</a>, checked {longDate(prices.checkedOn)}. Prices change often, so ask an
        agent for current figures.
      </p>
    </div>
  );
}
