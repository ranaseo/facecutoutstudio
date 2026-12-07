"use client";

import { useActionState, useRef, useState } from "react";
import { createOrder, type FormState } from "../../actions";
import { FilePicker } from "@/components/backend/FilePicker";
import { folderKey, type Uploaded } from "@/components/backend/upload";

export function OrderForm({ clientId, local, products }: { clientId: string; local: boolean; products: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createOrder, null);
  // The upload folder key is made on first upload (random values can't be used while the page is prerendered).
  const keyRef = useRef<string | null>(null);
  const getKey = () => (keyRef.current ??= folderKey());
  const [key, setKey] = useState("");
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);
  return (
    <form action={action} className="f">
      <input type="hidden" name="key" value={key} />
      <input type="hidden" name="photos" value={JSON.stringify(files)} />
      <label className="fld">
        <span>Order name *</span>
        <input name="title" required placeholder="e.g. Etsy #3184 – Sarah's 30th" />
      </label>
      <div className="f-row">
        <label className="fld">
          <span>Product *</span>
          <select name="product" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {products.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>Size</span>
          <input name="size" placeholder='e.g. 12"' />
        </label>
        <label className="fld">
          <span>Quantity</span>
          <input name="quantity" type="number" min={1} defaultValue={1} />
        </label>
      </div>
      <div className="fld">
        <span>Photos and files *</span>
        <FilePicker
          folder={() => `uploads/${clientId}/${getKey()}/`}
          purpose="order"
          local={local}
          max={50}
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf,application/zip"
          label="Choose files or drop them here"
          hint="Photos, PDF templates or ZIP files, up to 50 MB each"
          onChange={(f, b) => {
            setFiles(f);
            setBusy(b);
            if (keyRef.current) setKey(keyRef.current);
          }}
        />
      </div>
      <label className="fld">
        <span>Names, dates and instructions</span>
        <textarea name="notes" rows={5} placeholder="Names to add, spelling, colours, printer or cutting machine, deadline…" />
      </label>
      {state && !state.ok && <p className="msg err">{state.message}</p>}
      <div className="f-actions">
        <button className="btn btn-primary" disabled={pending || busy || files.length === 0}>
          {pending ? "Sending…" : busy ? "Uploading…" : "Send order"}
        </button>
      </div>
    </form>
  );
}
