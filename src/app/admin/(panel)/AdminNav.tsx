"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS: { title: string; links: [string, string][] }[] = [
  { title: "Work", links: [["/admin/", "Dashboard"], ["/admin/leads/", "Free trial leads"], ["/admin/orders/", "Orders"], ["/admin/clients/", "Clients"]] },
  { title: "Website", links: [["/admin/portfolio/", "Portfolio"], ["/admin/blog/", "Blog"], ["/admin/content/", "Pages & prices"]] },
];

export function AdminNav({ plain }: { plain?: boolean }) {
  return plain ? <Nav path="" /> : <ActiveNav />;
}

function ActiveNav() {
  return <Nav path={usePathname()} />;
}

function Nav({ path }: { path: string }) {
  const active = (href: string) => (href === "/admin/" ? path === "/admin/" || path === "/admin" : path.startsWith(href));
  return (
    <nav className="bk-nav" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title} style={{ display: "contents" }}>
          <p>{g.title}</p>
          {g.links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
