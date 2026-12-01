import type { Content } from "@/lib/schema";
import { Nav } from "./Nav";
import { Wordmark } from "./Wordmark";

export function Header({ content }: { content: Content }) {
  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgb(12_26_75/0.08)]">
      <div className="wrap flex min-h-16 items-center justify-between gap-6 sm:min-h-20">
        <Wordmark brand={content.brand} />
        <Nav />
      </div>
    </header>
  );
}
