"use client";

import { useActionState, useRef, useState } from "react";
import { submitTrial, type TrialState } from "@/app/actions/trial";
import { FilePicker } from "./backend/FilePicker";
import { folderKey } from "./backend/upload";
import type { Uploaded } from "./backend/upload";

export function TrialForm({ local }: { local: boolean }) {
  const [state, action, pending] = useActionState<TrialState, FormData>(submitTrial, null);
  // The upload folder key is made on first upload (random values can't be used while the page is prerendered).
  const keyRef = useRef<string | null>(null);
  const getKey = () => (keyRef.current ??= folderKey());
  const [key, setKey] = useState("");
  const [started, setStarted] = useState(0);
  const [photos, setPhotos] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);

  if (state?.ok) {
    return (
      <div className="f" role="status">
        <h3>Photos received ✓</h3>
        <p className="msg ok">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="f free-form" onFocus={() => !started && setStarted(Date.now())}>
      <input type="hidden" name="key" value={key} />
      <input type="hidden" name="t" value={started} />
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />
      <label className="hp" aria-hidden="true">
        Website <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="f-row">
        <label className="fld">
          <span>Your name *</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label className="fld">
          <span>Email *</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <label className="fld">
        <span>Shop link</span>
        <input name="shop" placeholder="etsy.com/shop/… or your website" />
      </label>
      <div className="f-row">
        <label className="fld">
          <span>What do you sell?</span>
          <select name="sells" defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            <option>Face on a stick / big heads</option>
            <option>Stickers or confetti</option>
            <option>Temporary tattoos</option>
            <option>Cups, banners, DTF</option>
            <option>Several of these</option>
            <option>Something else</option>
          </select>
        </label>
        <label className="fld">
          <span>Product and print size</span>
          <input name="product" placeholder='e.g. 12" face on a stick' />
        </label>
      </div>
      <div className="fld">
        <span>3 real customer photos *</span>
        <FilePicker
          folder={() => `trial/${getKey()}/`}
          purpose="trial"
          local={local}
          max={3}
          hint="JPG, PNG, WebP or HEIC, up to 15 MB each"
          onChange={(files, b) => {
            setPhotos(files);
            setBusy(b);
            if (keyRef.current) setKey(keyRef.current);
          }}
        />
      </div>
      <label className="fld">
        <span>Notes (names, dates, anything we should know)</span>
        <textarea name="notes" rows={3} />
      </label>
      {state && !state.ok && <p className="msg err">{state.message}</p>}
      <button className="btn btn-primary" disabled={pending || busy || photos.length === 0}>
        {pending ? "Sending…" : busy ? "Uploading photos…" : "Get my 3 free files →"}
      </button>
      <p className="contact-note" style={{ margin: 0 }}>
        No card needed. Photos are used only for your files and deleted after delivery.
      </p>
    </form>
  );
}
