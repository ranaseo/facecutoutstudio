import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { findClientByEmail, getLead, LEAD_STATUS } from "@/lib/server/data";
import { fmtDate } from "@/lib/format";
import { Thumbs } from "@/components/backend/Thumbs";
import { ConfirmButton } from "@/components/backend/ConfirmButton";
import { PasswordAction } from "@/components/backend/PasswordAction";
import { deleteLead, updateLead } from "../actions";
import { createClientFromLead } from "../../clients/actions";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const lead = await getLead((await params).id);
  if (!lead) notFound();
  const client = lead.clientId ? { id: lead.clientId } : await findClientByEmail(lead.email);
  const reply = `mailto:${lead.email}?subject=${encodeURIComponent("Your 3 free files from Face Cutout Studio")}`;
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/leads/">
            ← Free trial leads
          </Link>
          <h1>{lead.name}</h1>
          <p>
            Received {fmtDate(lead.createdAt, true)} · <span className={`pill ${lead.status}`}>{LEAD_STATUS[lead.status]}</span>
          </p>
        </div>
        <div className="f-actions">
          <a className="btn btn-primary btn-sm" href={reply}>
            Reply by email
          </a>
          <form action={deleteLead}>
            <input type="hidden" name="id" value={lead.id} />
            <ConfirmButton className="btn btn-danger btn-sm" message="Delete this lead and its photos for good?">
              Delete
            </ConfirmButton>
          </form>
        </div>
      </div>
      <div className="bk-two">
        <div>
          <div className="bk-card">
            <h2>Photos</h2>
            <Thumbs files={lead.photos} />
          </div>
          <div className="bk-card">
            <h2>Details</h2>
            <dl className="kv">
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
              </dd>
              <dt>Shop</dt>
              <dd>{lead.shop ? <a href={/^https?:/.test(lead.shop) ? lead.shop : `https://${lead.shop}`} target="_blank" rel="noopener noreferrer">{lead.shop}</a> : "–"}</dd>
              <dt>Sells</dt>
              <dd>{lead.sells || "–"}</dd>
              <dt>Product and size</dt>
              <dd>{lead.product || "–"}</dd>
              <dt>Notes</dt>
              <dd style={{ whiteSpace: "pre-wrap" }}>{lead.notes || "–"}</dd>
            </dl>
          </div>
        </div>
        <div>
          <div className="bk-card">
            <h2>Follow-up</h2>
            <form action={updateLead} className="f">
              <input type="hidden" name="id" value={lead.id} />
              <label className="fld">
                <span>Status</span>
                <select name="status" defaultValue={lead.status}>
                  {Object.entries(LEAD_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="fld">
                <span>Private note</span>
                <textarea name="adminNote" defaultValue={lead.adminNote} rows={4} />
              </label>
              <button className="btn btn-primary btn-sm">Save</button>
            </form>
          </div>
          <div className="bk-card">
            <h2>Client portal</h2>
            {client ? (
              <p>
                Has a client account. <a href={`/admin/clients/${client.id}/`}>Open client →</a>
              </p>
            ) : (
              <>
                <p style={{ marginTop: 0 }}>Give this lead a login so they can send orders and download files in the client portal.</p>
                <PasswordAction action={createClientFromLead} hidden={{ leadId: lead.id }} button="Create client account" />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
