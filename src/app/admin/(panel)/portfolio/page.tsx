import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { errorMessage, savedMessage } from "@/lib/server/content-admin";
import { loadItems } from "@/lib/server/portfolio-admin";
import { AdminPhoto } from "@/components/backend/AdminPhoto";
import { ConfirmButton } from "@/components/backend/ConfirmButton";
import type { PortfolioItem } from "@/lib/portfolio-item";
import { deleteItemAction, moveItemAction } from "./actions";

export const metadata: Metadata = { title: "Portfolio" };

export default async function PortfolioAdmin({ searchParams }: { searchParams: Promise<{ done?: string; error?: string }> }) {
  await requireAdmin();
  const { done, error: failed } = await searchParams;
  let items: PortfolioItem[] = [];
  let error = failed ?? "";
  try {
    items = (await loadItems()).items;
  } catch (e) {
    error = errorMessage(e);
  }
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Portfolio</h1>
          <p>Before and after samples. The first one also leads the page, so put your best work on top.</p>
        </div>
        <div className="f-actions">
          <Link className="btn btn-ghost" href="/admin/content/portfolio/">
            Edit page text
          </Link>
          <Link className="btn btn-primary" href="/admin/portfolio/new/">
            Add sample
          </Link>
        </div>
      </div>
      {error && <p className="msg err">{error}</p>}
      {done && !error && <p className="msg ok">{done === "deleted" ? "Sample deleted. " : ""}{savedMessage()}</p>}
      <div className="bk-card bk-scroll" style={{ marginTop: 16 }}>
        {items.length === 0 ? (
          <p className="bk-empty">No samples yet. Add the first one with a before and an after photo.</p>
        ) : (
          <table className="bk-table pf-table">
            <thead>
              <tr>
                <th>Before → After</th>
                <th>Title</th>
                <th>Group</th>
                <th>Status</th>
                <th>Order</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <div className="pf-thumbs">
                      <AdminPhoto src={p.beforeImage} />
                      <AdminPhoto src={p.afterImage} />
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/portfolio/${p.id}/`}>{p.title}</Link>
                  </td>
                  <td>{p.category || "–"}</td>
                  <td>
                    <span className={`pill ${p.published ? "ok" : "off"}`}>{p.published ? "On the site" : "Hidden"}</span>
                  </td>
                  <td>
                    <form action={moveItemAction} className="je-tools">
                      <input type="hidden" name="id" value={p.id} />
                      <button name="dir" value="up" disabled={i === 0} aria-label={`Move ${p.title} up`}>
                        ↑
                      </button>
                      <button name="dir" value="down" disabled={i === items.length - 1} aria-label={`Move ${p.title} down`}>
                        ↓
                      </button>
                    </form>
                  </td>
                  <td>
                    <form action={deleteItemAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton className="btn btn-danger btn-sm" message={`Delete “${p.title}” and its photos?`}>
                        Delete
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
