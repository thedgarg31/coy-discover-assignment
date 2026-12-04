import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/Logo";

export const metadata = { title: "Home" };

/** Home is intentionally blank for this assignment: a placeholder only. */
export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col md:min-h-dvh">
      <header className="flex items-center px-5 pt-5 md:hidden">
        <Logo size={28} />
      </header>
      <section className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-dashed border-line text-muted">
          <span className="text-2xl" aria-hidden>
            ⌂
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Home</h1>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
          This tab is intentionally left blank for the prototype. The new experience lives in Discover.
        </p>
        <Link
          href="/discover"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          Go to Discover <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
