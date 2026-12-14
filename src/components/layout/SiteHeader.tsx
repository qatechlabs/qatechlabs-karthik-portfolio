"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/content/types";
import { cn } from "@/lib/cn";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Header in the style of www.qatechlabs.com: black glass bar, a stream of dust behind the links
 * (drawn by SiteMotion) that gathers under the hovered link. It stays in place while scrolling.
 * There is no hidden menu: on narrow screens the links sit in a second row that scrolls sideways.
 */
export function SiteHeader({ nav, name, role }: { nav: NavItem[]; name: string; role: string }) {
  const pathname = usePathname();

  const links = (row: boolean) =>
    nav.map((item) => {
      const active = isActive(pathname, item.href);
      return (
        <li key={item.href} className="shrink-0">
          <Link
            href={item.href}
            data-tab
            aria-current={active ? "page" : undefined}
            className={cn("hdr-tab inline-flex items-center rounded-full text-sm", row ? "min-h-10 px-3" : "min-h-11 px-3.5")}
          >
            {item.label}
          </Link>
        </li>
      );
    });

  return (
    <header className="hdr no-print sticky top-0 z-40">
      <canvas className="hdr-pt" aria-hidden="true" />
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:h-[4.5rem] sm:px-8 lg:px-12">
        <Link href="/" className="group flex items-center gap-3">
          <Monogram />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[1.05rem] font-bold tracking-tight text-paper-50">{name}</span>
            <span className="hidden font-mono text-[0.62rem] tracking-[0.18em] text-mist-400 uppercase sm:block">{role}</span>
            <span className="sr-only">, home</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">{links(false)}</ul>
        </nav>

        <Link
          href="/contact"
          className="btn-grad hidden min-h-10 items-center rounded-full px-4 text-sm font-medium sm:inline-flex lg:hidden"
        >
          Get in touch
        </Link>
      </div>

      <nav aria-label="Sections" className="relative lg:hidden">
        <ul className="hdr-row mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-2 sm:px-6">{links(true)}</ul>
      </nav>
    </header>
  );
}

function Monogram() {
  return (
    <span aria-hidden="true" className="mono-ring size-10 shrink-0">
      <span className="font-display text-[0.95rem] font-bold tracking-tight">
        <span className="grad">KK</span>
      </span>
    </span>
  );
}
