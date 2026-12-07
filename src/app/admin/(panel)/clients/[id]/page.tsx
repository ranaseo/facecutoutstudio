import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { getClient, listClientOrders, ORDER_STATUS } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";
import { PasswordAction } from "@/components/backend/PasswordAction";
import { resetPassword, updateClient } from "../actions";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const c = await getClient((await params).id);
  if (!c) notFound();
  const orders = await listClientOrders(c.id);
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/clients/">
            ← Clients
          </Link>
          <h1>{c.name}</h1>
          <p>
            Client since {fmtDate(c.createdAt)} · Last login {c.lastLoginAt ? fmtDate(c.lastLoginAt, true) : "never"}
            {!c.active && (
              <>
                {" "}
                · <span className="pill off">Disabled</span>
              </>
            )}
          </p>
        </div>
      </div>
      <div className="bk-two">
        <div className="bk-card bk-scroll">
          <h2>Orders</h2>
          {orders.length === 0 ? (
            <p className="bk-empty">No orders yet.</p>
          ) : (
            <table className="bk-table">
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}/`}>{o.title}</Link>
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
        <div>
          <div className="bk-card">
            <h2>Account</h2>
            <form action={updateClient} className="f">
              <input type="hidden" name="id" value={c.id} />
              <label className="fld">
                <span>Name</span>
                <input name="name" defaultValue={c.name} required />
              </label>
              <label className="fld">
                <span>Email (login)</span>
                <input name="email" type="email" defaultValue={c.email} required />
              </label>
              <label className="fld">
                <span>Shop or company</span>
                <input name="company" defaultValue={c.company} />
              </label>
              <label className="fld" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" name="active" defaultChecked={c.active} style={{ width: "auto" }} />
                <span>Can log in</span>
              </label>
              <button className="btn btn-primary btn-sm">Save</button>
            </form>
          </div>
          <div className="bk-card">
            <h2>Password</h2>
            <PasswordAction action={resetPassword} hidden={{ id: c.id }} button="Create a new password" confirmText="Create a new password? The client's current password will stop working." />
          </div>
        </div>
      </div>
    </>
  );
}
