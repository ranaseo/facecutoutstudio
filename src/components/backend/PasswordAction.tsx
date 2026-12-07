"use client";

import { useActionState, useState } from "react";
import type { PasswordResult } from "@/app/admin/(panel)/clients/actions";

/**
 * Runs an action that creates a password, then shows it once with a ready-to-send message.
 * Used for new client accounts and password resets.
 */
export function PasswordAction({
  action,
  hidden,
  button,
  fields,
  confirmText,
}: {
  action: (prev: PasswordResult, fd: FormData) => Promise<PasswordResult>;
  hidden?: Record<string, string>;
  button: string;
  fields?: boolean;
  confirmText?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);
  if (state?.ok && state.password) {
    const text = `Hi,\n\nYour Face Cutout Studio client portal is ready. Log in to send orders and download your files:\n\nhttps://facecutoutstudio.com/portal/login/\nEmail: ${state.email}\nPassword: ${state.password}\n\nYou can send new orders with photos there anytime.\n\nThanks,\nFace Cutout Studio`;
    return (
      <div className="f">
        <p className="msg ok">{state.message} Copy the password now; it won&apos;t be shown again.</p>
        <dl className="kv">
          <dt>Email</dt>
          <dd>{state.email}</dd>
          <dt>Password</dt>
          <dd>
            <code style={{ fontSize: 16 }}>{state.password}</code>
          </dd>
        </dl>
        <label className="fld">
          <span>Message to send the client</span>
          <textarea readOnly value={text} rows={9} />
        </label>
        <div className="f-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}
          >
            {copied ? "Copied ✓" : "Copy message"}
          </button>
          <a className="btn btn-ghost btn-sm" href={`mailto:${state.email}?subject=${encodeURIComponent("Your Face Cutout Studio client portal")}&body=${encodeURIComponent(text)}`}>
            Open in email
          </a>
          {state.href && (
            <a className="btn btn-ghost btn-sm" href={state.href}>
              Open client →
            </a>
          )}
        </div>
      </div>
    );
  }
  return (
    <form
      action={formAction}
      className="f"
      onSubmit={(e) => {
        if (confirmText && !confirm(confirmText)) e.preventDefault();
      }}
    >
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields && (
        <>
          <div className="f-row">
            <label className="fld">
              <span>Name *</span>
              <input name="name" required />
            </label>
            <label className="fld">
              <span>Email *</span>
              <input name="email" type="email" required />
            </label>
          </div>
          <label className="fld">
            <span>Shop or company</span>
            <input name="company" />
          </label>
        </>
      )}
      {state && !state.ok && <p className="msg err">{state.message}</p>}
      <div>
        <button className={fields ? "btn btn-primary" : "btn btn-ghost btn-sm"} disabled={pending}>
          {pending ? "Working…" : button}
        </button>
      </div>
    </form>
  );
}
