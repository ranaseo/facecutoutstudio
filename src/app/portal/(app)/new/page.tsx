import type { Metadata } from "next";
import { requireClient } from "@/lib/server/auth";
import { usingLocalStore } from "@/lib/server/store";
import { SERVICES } from "@/lib/home";
import { OrderForm } from "./OrderForm";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrder() {
  const c = await requireClient();
  const products = ["Face cutout (face on a stick, big head)", ...SERVICES.map((s) => s.nav), "Something else"];
  return (
    <>
      <div className="bk-top">
        <div>
          <a className="bk-crumb" href="/portal/">
            ← My orders
          </a>
          <h1>New order</h1>
          <p>Add the photos and details. Orders sent by 9 PM Eastern are usually ready by 7 AM Eastern.</p>
        </div>
      </div>
      <div className="bk-card" style={{ maxWidth: 820 }}>
        <OrderForm clientId={c.id} local={usingLocalStore} products={products} />
      </div>
    </>
  );
}
