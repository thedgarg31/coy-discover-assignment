"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, House, Lock } from "lucide-react";
import { Logo } from "@/components/Logo";

const TABS = [
  { label: "Home", href: "/", icon: House },
  { label: "Discover", href: "/discover", icon: Compass },
] as const;

function useActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
}

/** Desktop / tablet: persistent left rail. */
export function SideNav() {
  const isActive = useActive();
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface/60 px-4 py-6 backdrop-blur md:flex">
      <Link href="/" className="px-3 pb-8" aria-label="Coy home">
        <Logo />
      </Link>
      <nav aria-label="Primary" className="flex flex-col gap-1">
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                active ? "bg-accent-soft text-accent" : "text-ink-2 hover:bg-surface-2"
              }`}
            >
              <Icon size={19} strokeWidth={active ? 2.4 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-2xl border border-line bg-surface p-4 text-xs leading-relaxed text-muted">
        <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-ink">
          <Lock size={13} /> Private by design
        </div>
        Nobody sees that you liked them unless they like you back.
      </div>
    </aside>
  );
}

/** Mobile: fixed bottom tab bar with safe-area padding. */
export function BottomNav() {
  const isActive = useActive();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-stretch">
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-1 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold transition-colors ${
                active ? "text-accent" : "text-muted"
              }`}
            >
              {active && <span className="absolute top-0 h-0.5 w-10 rounded-full bg-accent" />}
              <Icon size={22} strokeWidth={active ? 2.4 : 2} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
