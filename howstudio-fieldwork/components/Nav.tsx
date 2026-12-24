"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./Store";

const LINKS = [
  { href: "/", label: "Today" },
  { href: "/learn", label: "Curriculum" },
  { href: "/cases", label: "Cases" },
  { href: "/practice", label: "Practice" },
  { href: "/work", label: "My work" },
  { href: "/progress", label: "Skills" },
];

export function Nav() {
  const path = usePathname();
  const { activeCase, ready } = useStore();
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="HOWstudio Fieldwork home">
        <span className="brand-mark">HOW</span>
        <span className="brand-name">Fieldwork</span>
      </Link>
      <nav className="nav" aria-label="Main">
        {LINKS.map((l) => {
          const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={active ? "active" : ""}>
              {l.label}
            </Link>
          );
        })}
      </nav>
      <Link href="/cases" className="case-chip" data-testid="active-case-chip">
        {ready && activeCase ? (
          <>
            <span className="chip-label">Case</span> {activeCase.name}
          </>
        ) : (
          <span className="chip-label">No case selected</span>
        )}
      </Link>
    </header>
  );
}
