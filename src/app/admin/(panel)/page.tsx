import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { listClients, listLeads, listOrders, ORDER_STATUS, LEAD_STATUS } from "@/lib/server/data";
import { listPosts } from "@/lib/server/blog-admin";
import { repoMode } from "@/lib/server/repo";
import { usingLocalStore } from "@/lib/server/store";
import { fmtDate } from "@/lib/format";

export default async function Dashboard() {
  await requireAdmin();
  const [leads, orders, clients, posts] = await Promise.all([listLeads(), listOrders(), listClients(), listPosts().catch(() => [])]);
  const newLeads = leads.filter((l) => l.status === "new");
  const open = orders.filter((o) => o.status !== "delivered" && o.status !== "cancelled");

  const checks: [string, boolean, string][] = [
    ["Admin password", !!process.env.ADMIN_PASSWORD || !process.env.VERCEL, "ADMIN_PASSWORD in Vercel"],
    ["Login security key", !!process.env.SESSION_SECRET || !process.env.VERCEL, "SESSION_SECRET in Vercel"],
    ["Saving pages and blog posts", repoMode !== "missing", "GITHUB_TOKEN in Vercel"],
    ["Photo and file storage", !!process.env.BLOB_READ_WRITE_TOKEN || usingLocalStore, "Blob store connected to the project"],
    ["Email alerts (optional)", !!process.env.RESEND_API_KEY, "RESEND_API_KEY in Vercel"],
  ];

  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Dashboard</h1>
          <p>Everything that needs you, in one place.</p>
        </div>
      </div>

      <div className="bk-grid">
        <Link className="bk-stat" href="/admin/leads/">
          <strong>{newLeads.length}</strong>new free trial leads
        </Link>
        <Link className="bk-stat" href="/admin/orders/">
          <strong>{open.length}</strong>open orders
        </Link>
        <Link className="bk-stat" href="/admin/clients/">
          <strong>{clients.filter((c) => c.active).length}</strong>active clients
        </Link>
        <Link className="bk-stat" href="/admin/blog/">
          <strong>{posts.length}</strong>blog posts
        </Link>
      </div>

      <div className="bk-two" style={{ marginTop: 18 }}>
        <div>
          <div className="bk-card">
            <h2>Latest leads</h2>
            {leads.length === 0 ? (
              <p className="bk-empty">No free trial requests yet.</p>
            ) : (
              <table className="bk-table">
                <tbody>
                  {leads.slice(0, 5).map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/admin/leads/${l.id}/`}>{l.name}</Link>
                        <br />
                        <small>{l.email}</small>
                      </td>
                      <td>{fmtDate(l.createdAt)}</td>
                      <td>
                        <span className={`pill ${l.status}`}>{LEAD_STATUS[l.status]}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="bk-card">
            <h2>Open orders</h2>
            {open.length === 0 ? (
              <p className="bk-empty">No open orders.</p>
            ) : (
              <table className="bk-table">
                <tbody>
                  {open.slice(0, 8).map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}/`}>{o.title}</Link>
                        <br />
                        <small>{o.clientName}</small>
                      </td>
                      <td>{fmtDate(o.createdAt)}</td>
                      <td>
                        <span className={`pill ${o.status}`}>{ORDER_STATUS[o.status]}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className="bk-card">
          <h2>Setup</h2>
          <table className="bk-table">
            <tbody>
              {checks.map(([name, ok, how]) => (
                <tr key={name}>
                  <td>
                    {name}
                    {!ok && (
                      <>
                        <br />
                        <small>Needs {how}</small>
                      </>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <span className={`pill ${ok ? "ok" : "off"}`}>{ok ? "Ready" : "Not set"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(repoMode === "local" || usingLocalStore) && <p className="msg info" style={{ marginTop: 12 }}>Development mode: saves go to local files.</p>}
        </div>
      </div>
    </>
  );
}
