import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { listClients, listOrders } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";
import { PasswordAction } from "@/components/backend/PasswordAction";
import { createClient } from "./actions";

export const metadata: Metadata = { title: "Clients" };

export default async function Clients() {
  await requireAdmin();
  const [clients, orders] = await Promise.all([listClients(), listOrders()]);
  return (
    <>
      <div className="bk-top">
        <div>
          <h1>Clients</h1>
          <p>People who can log in to the client portal to send orders and download files.</p>
        </div>
      </div>
      <div className="bk-two">
        <div className="bk-card bk-scroll">
          {clients.length === 0 ? (
            <p className="bk-empty">No clients yet. Add one here, or from a free trial lead.</p>
          ) : (
            <table className="bk-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Orders</th>
                  <th>Last login</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/admin/clients/${c.id}/`}>{c.name}</Link>
                      <br />
                      <small>
                        {c.email}
                        {c.company ? ` · ${c.company}` : ""}
                      </small>
                    </td>
                    <td>{orders.filter((o) => o.clientId === c.id).length}</td>
                    <td>{c.lastLoginAt ? fmtDate(c.lastLoginAt) : "Never"}</td>
                    <td>{!c.active && <span className="pill off">Disabled</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="bk-card">
          <h2>Add a client</h2>
          <PasswordAction action={createClient} fields button="Create account" />
        </div>
      </div>
    </>
  );
}
