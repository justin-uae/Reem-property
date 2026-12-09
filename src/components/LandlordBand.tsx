import Link from "next/link";
import type { Content } from "@/lib/schema";
import { Arrow } from "./Photo";

/** Homepage link to the landlords page, for owners who want to rent out or sell. */
export function LandlordBand({ content }: { content: Content }) {
  const { area } = content;
  return (
    <section aria-labelledby="landlords-band" className="border-t border-line">
      <div className="wrap flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-action">For landlords and sellers</p>
          <h2 id="landlords-band" className="title-lg mt-2">
            Own a property on {area.name}?
          </h2>
          <p className="lead mt-3">
            We help owners rent out and sell apartments, offices and shops, from the valuation and marketing to the final contract.
          </p>
        </div>
        <Link href="/landlords/" className="btn btn-primary group min-h-13 shrink-0 gap-3 px-8 text-lg">
          Rent out or sell your property <Arrow />
        </Link>
      </div>
    </section>
  );
}
