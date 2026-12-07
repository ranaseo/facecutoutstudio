import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireClient } from "@/lib/server/auth";
import { getOrder, ORDER_STATUS } from "@/lib/server/data";
import { fileUrl, fmtDate, fmtSize } from "@/lib/format";
import { Thumbs } from "@/components/backend/Thumbs";
import { Timeline } from "@/components/backend/Timeline";
import { MessageForm } from "./MessageForm";

export const metadata: Metadata = { title: "Order" };

export default async function PortalOrder({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const c = await requireClient();
  const o = await getOrder((await params).id);
  if (!o || o.clientId !== c.id) notFound();
  const isNew = (await searchParams).new === "1";
  return (
    <>
      <div className="bk-top">
        <div>
          <a className="bk-crumb" href="/portal/">
            ← My orders
          </a>
          <h1>{o.title}</h1>
          <p>
            Sent {fmtDate(o.createdAt, true)} · <span className={`pill ${o.status}`}>{ORDER_STATUS[o.status]}</span>
          </p>
        </div>
      </div>
      {isNew && <p className="msg ok" style={{ marginBottom: 18 }}>Order received. We&apos;ll upload the finished files here and you can download them from this page.</p>}
      <div className="bk-two">
        <div>
          <div className="bk-card">
            <h2>Finished files</h2>
            {o.deliverables.length === 0 ? (
              <p className="bk-empty">Your files will appear here when they&apos;re ready.</p>
            ) : (
              <ul className="files">
                {o.deliverables.map((d) => (
                  <li key={d.path}>
                    <span>{d.name}</span>
                    <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <small>{fmtSize(d.size)}</small>
                      <a className="btn btn-primary btn-sm" href={fileUrl(d.path, true)}>
                        Download
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="bk-card">
            <h2>Your photos ({o.photos.length})</h2>
            <Thumbs files={o.photos} />
          </div>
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
        </div>
        <div>
          <div className="bk-card">
            <h2>{o.status === "delivered" ? "Need a change?" : "Message us"}</h2>
            <MessageForm id={o.id} canRevise={o.status === "delivered"} />
          </div>
          <div className="bk-card">
            <h2>History</h2>
            <Timeline order={o} you="client" />
          </div>
        </div>
      </div>
    </>
  );
}
