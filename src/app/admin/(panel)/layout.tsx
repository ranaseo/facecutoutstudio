import { Suspense } from "react";
import { AdminNav } from "./AdminNav";
import { logout } from "../actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bk-shell">
      <aside className="bk-side">
        <a className="bk-brand" href="/admin/">
          Face Cutout <span>Admin</span>
        </a>
        <Suspense fallback={<AdminNav plain />}>
          <AdminNav />
        </Suspense>
        <div className="bk-foot">
          <a href="/" target="_blank" rel="noopener">
            View website ↗
          </a>
          <form action={logout}>
            <button>Log out</button>
          </form>
        </div>
      </aside>
      <main className="bk-main">
        <Suspense fallback={<p className="bk-empty">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
