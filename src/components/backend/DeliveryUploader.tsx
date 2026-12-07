"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FilePicker } from "./FilePicker";
import type { Uploaded } from "./upload";

/** Admin: upload finished files to an order. Each batch is attached when its uploads finish. */
export function DeliveryUploader({ orderId, local, attach }: { orderId: string; local: boolean; attach: (orderId: string, files: Uploaded[]) => Promise<{ ok: boolean }> }) {
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);
  const [round, setRound] = useState(0);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="f">
      <FilePicker
        key={round}
        folder={`deliveries/${orderId}/`}
        purpose="delivery"
        local={local}
        max={50}
        accept="*/*"
        label="Choose finished files or drop them here"
        hint="PNG, PDF, SVG, ZIP… up to 200 MB each"
        onChange={(f, b) => {
          setFiles(f);
          setBusy(b);
        }}
      />
      <div className="f-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy || pending || files.length === 0}
          onClick={() =>
            start(async () => {
              const r = await attach(orderId, files);
              setMsg(r.ok ? `${files.length} file${files.length === 1 ? "" : "s"} added. The client can download them now.` : "Couldn't add the files.");
              setFiles([]);
              setRound((n) => n + 1);
              router.refresh();
            })
          }
        >
          {busy ? "Uploading…" : pending ? "Adding…" : "Add files to order"}
        </button>
        {msg && <span className="msg ok">{msg}</span>}
      </div>
    </div>
  );
}
