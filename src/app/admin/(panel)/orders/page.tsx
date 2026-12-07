import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { listOrders, ORDER_STATUS, type OrderStatus } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const all = await listOrders();
  const orders = status && status in ORDER_STATUS ? all.filter((o) => o.status === status) : all;
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Orders</h1>
          <p>Orders clients send from the client portal.</p>
        </div>
      </div>
      <div className="f-actions" style={{ marginBottom: 14 }}>
        <Link className={`pill${!status ? " new" : ""}`} href="/admin/orders/">
          All ({all.length})
        </Link>
        {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => (
          <Link key={s} className={`pill${status === s ? " new" : ""}`} href={`/admin/orders/?status=${s}`}>
            {ORDER_STATUS[s]} ({all.filter((o) => o.status === s).length})
          </Link>
        ))}
      </div>
      <div className="bk-card bk-scroll">
        {orders.length === 0 ? (
          <p className="bk-empty">No orders here yet.</p>
        ) : (
          <table className="bk-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Client</th>
                <th>Files in / out</th>
                <th>Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}/`}>{o.title}</Link>
                    <br />
                    <small>
                      {o.product}
                      {o.size ? ` · ${o.size}` : ""} · ×{o.quantity}
                    </small>
                  </td>
                  <td>{o.clientName}</td>
                  <td>
                    {o.photos.length} / {o.deliverables.length}
                  </td>
                  <td>{fmtDate(o.createdAt, true)}</td>
                  <td>
                    <span className={`pill ${o.status}`}>{ORDER_STATUS[o.status]}</span>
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
