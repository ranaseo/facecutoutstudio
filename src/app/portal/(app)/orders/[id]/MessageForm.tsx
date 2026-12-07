"use client";

import { useActionState, useRef } from "react";
import { messageOrder, type FormState } from "../../../actions";

export function MessageForm({ id, canRevise }: { id: string; canRevise: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev: FormState, fd: FormData) => {
    const r = await messageOrder(prev, fd);
    if (r?.ok) form.current?.reset();
    return r;
  }, null);
  return (
    <form ref={form} action={action} className="f">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revision" value={canRevise ? "1" : "0"} />
      <label className="fld">
        <span>{canRevise ? "What should we change? (2 free revisions per file)" : "Message"}</span>
        <textarea name="message" rows={4} required />
      </label>
      {state && <p className={`msg ${state.ok ? "ok" : "err"}`}>{state.message}</p>}
      <button className="btn btn-primary btn-sm" disabled={pending}>
        {pending ? "Sending…" : canRevise ? "Request a revision" : "Send message"}
      </button>
    </form>
  );
}
