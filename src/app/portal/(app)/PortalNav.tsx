"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PortalNav({ plain }: { plain?: boolean }) {
  return plain ? <Nav p="" /> : <ActiveNav />;
}

function ActiveNav() {
  return <Nav p={usePathname()} />;
}

function Nav({ p }: { p: string }) {
  return (
    <>
      <Link href="/portal/" aria-current={p === "/portal/" || p.startsWith("/portal/orders") ? "page" : undefined}>
        My orders
      </Link>
      <Link href="/portal/new/" aria-current={p.startsWith("/portal/new") ? "page" : undefined}>
        New order
      </Link>
    </>
  );
}
