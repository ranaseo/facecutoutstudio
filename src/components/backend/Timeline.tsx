import { fmtDate } from "@/lib/format";
import type { Order } from "@/lib/server/data";

export function Timeline({ order, you }: { order: Order; you: "admin" | "client" }) {
  return (
    <ul className="timeline">
      {[...order.history].reverse().map((h, i) => (
        <li key={i} style={h.by === "client" ? { borderColor: "var(--pink)" } : undefined}>
          <time dateTime={h.at}>
            {fmtDate(h.at, true)} · {h.by === you ? "You" : h.by === "admin" ? "Face Cutout Studio" : order.clientName}
          </time>
          <span style={{ whiteSpace: "pre-wrap" }}>{h.text}</span>
        </li>
      ))}
    </ul>
  );
}
