import { Suspense } from "react";
import { PortalNav } from "./PortalNav";
import { logoutClient } from "../actions";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="pt-head">
        <div className="container">
          <a href="/portal/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-horizontal.svg" alt="Face Cutout Studio" />
          </a>
          <nav aria-label="Portal">
            <Suspense fallback={<PortalNav plain />}>
              <PortalNav />
            </Suspense>
            <form action={logoutClient}>
              <button>Log out</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="pt-main">
        <div className="container">
          <Suspense fallback={<p className="bk-empty">Loading…</p>}>{children}</Suspense>
        </div>
      </main>
    </>
  );
}
