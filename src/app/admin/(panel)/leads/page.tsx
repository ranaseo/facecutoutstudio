import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { listLeads, LEAD_STATUS, type LeadStatus } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Free trial leads" };

export default async function Leads({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const all = await listLeads();
  const leads = status && status in LEAD_STATUS ? all.filter((l) => l.status === status) : all;
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Free trial leads</h1>
          <p>Everyone who sent photos through the free trial form.</p>
        </div>
      </div>
      <div className="f-actions" style={{ marginBottom: 14 }}>
        <Link className={`pill${!status ? " new" : ""}`} href="/admin/leads/">
          All ({all.length})
        </Link>
        {(Object.keys(LEAD_STATUS) as LeadStatus[]).map((s) => (
          <Link key={s} className={`pill${status === s ? " new" : ""}`} href={`/admin/leads/?status=${s}`}>
            {LEAD_STATUS[s]} ({all.filter((l) => l.status === s).length})
          </Link>
        ))}
      </div>
      <div className="bk-card bk-scroll">
        {leads.length === 0 ? (
          <p className="bk-empty">No leads here yet. They appear when someone sends photos through the free trial form.</p>
        ) : (
          <table className="bk-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Sells</th>
                <th>Photos</th>
                <th>Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/admin/leads/${l.id}/`}>{l.name}</Link>
                    <br />
                    <small>{l.email}</small>
                  </td>
                  <td>{l.sells || "–"}</td>
                  <td>{l.photos.length}</td>
                  <td>{fmtDate(l.createdAt, true)}</td>
                  <td>
                    <span className={`pill ${l.status}`}>{LEAD_STATUS[l.status]}</span>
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
