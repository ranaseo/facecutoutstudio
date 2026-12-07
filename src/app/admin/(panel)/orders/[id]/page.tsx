import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { getOrder, ORDER_STATUS } from "@/lib/server/data";
import { usingLocalStore } from "@/lib/server/store";
import { fileUrl, fmtDate, fmtSize } from "@/lib/format";
import { Thumbs } from "@/components/backend/Thumbs";
import { Timeline } from "@/components/backend/Timeline";
import { DeliveryUploader } from "@/components/backend/DeliveryUploader";
import { ConfirmButton } from "@/components/backend/ConfirmButton";
import { addDeliverables, removeDeliverable, updateOrder } from "../actions";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const o = await getOrder((await params).id);
  if (!o) notFound();
  const mail = !!process.env.RESEND_API_KEY;
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/orders/">
            ← Orders
          </Link>
          <h1>{o.title}</h1>
          <p>
            <a href={`/admin/clients/${o.clientId}/`}>{o.clientName}</a> · received {fmtDate(o.createdAt, true)} · <span className={`pill ${o.status}`}>{ORDER_STATUS[o.status]}</span>
          </p>
        </div>
      </div>
      <div className="bk-two">
        <div>
          <div className="bk-card">
            <h2>Order details</h2>
            <dl className="kv">
              <dt>Product</dt>
              <dd>{o.product}</dd>
              <dt>Size</dt>
              <dd>{o.size || "–"}</dd>
              <dt>Quantity</dt>
              <dd>{o.quantity}</dd>
              <dt>Notes</dt>
              <dd style={{ whiteSpace: "pre-wrap" }}>{o.notes || "–"}</dd>
            </dl>
          </div>
          <div className="bk-card">
            <h2>Client&apos;s photos ({o.photos.length})</h2>
            <Thumbs files={o.photos} />
          </div>
          <div className="bk-card">
            <h2>Finished files ({o.deliverables.length})</h2>
            {o.deliverables.length > 0 && (
              <ul className="files" style={{ marginBottom: 14 }}>
                {o.deliverables.map((d) => (
                  <li key={d.path}>
                    <a href={fileUrl(d.path, true)}>{d.name}</a>
                    <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <small>{fmtSize(d.size)}</small>
                      <form action={removeDeliverable}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="path" value={d.path} />
                        <ConfirmButton className="je-add" message={`Remove ${d.name}?`}>
                          Remove
                        </ConfirmButton>
                      </form>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <DeliveryUploader orderId={o.id} local={usingLocalStore} attach={addDeliverables} />
          </div>
        </div>
        <div>
          <div className="bk-card">
            <h2>Update the client</h2>
            <form action={updateOrder} className="f">
              <input type="hidden" name="id" value={o.id} />
              <label className="fld">
                <span>Status</span>
                <select name="status" defaultValue={o.status}>
                  {Object.entries(ORDER_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="fld">
                <span>Message to the client (optional)</span>
                <textarea name="message" rows={3} placeholder="Your files are ready. Let us know if anything needs changing." />
              </label>
              <label className="fld" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" name="notify" defaultChecked={mail} disabled={!mail} style={{ width: "auto" }} />
                <span>Email the client{mail ? "" : " (needs RESEND_API_KEY)"}</span>
              </label>
              <button className="btn btn-primary btn-sm">Update order</button>
            </form>
          </div>
          <div className="bk-card">
            <h2>History</h2>
            <Timeline order={o} you="admin" />
          </div>
        </div>
      </div>
    </>
  );
}
