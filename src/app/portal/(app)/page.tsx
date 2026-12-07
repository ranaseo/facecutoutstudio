import type { Metadata } from "next";
import Link from "next/link";
import { requireClient } from "@/lib/server/auth";
import { listClientOrders, ORDER_STATUS } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";

export const metadata: Metadata = { title: "My orders" };

export default async function MyOrders() {
  const c = await requireClient();
  const orders = await listClientOrders(c.id);
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Hi {c.name.split(" ")[0]}</h1>
          <p>Your orders and finished files.</p>
        </div>
        <Link className="btn btn-primary" href="/portal/new/">
          New order
        </Link>
      </div>
      <div className="bk-card bk-scroll">
        {orders.length === 0 ? (
          <div className="bk-empty">
            <p>No orders yet.</p>
            <Link className="btn btn-primary" href="/portal/new/">
              Send your first order
            </Link>
          </div>
        ) : (
          <table className="bk-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Sent</th>
                <th>Files ready</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/portal/orders/${o.id}/`}>{o.title}</Link>
                    <br />
                    <small>
                      {o.product}
                      {o.size ? ` · ${o.size}` : ""}
                    </small>
                  </td>
                  <td>{fmtDate(o.createdAt)}</td>
                  <td>{o.deliverables.length || "–"}</td>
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
