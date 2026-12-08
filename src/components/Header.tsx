import type { Content } from "@/lib/schema";
import { Nav } from "./Nav";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

export function Header({ content, home, current }: { content: Content; home?: boolean; current?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-surface shadow-[0_1px_0_var(--color-line)]">
      <div className="wrap flex min-h-16 items-center justify-between gap-4 sm:min-h-20">
        <Wordmark brand={content.brand} />
        <div className="flex items-center gap-1 lg:gap-6">
          <Nav home={home} current={current} />
          <div className="order-first lg:order-none">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
