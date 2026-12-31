import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { loadItems } from "@/lib/server/portfolio-admin";
import { isItemId } from "@/lib/portfolio-item";
import { PortfolioForm } from "@/components/backend/PortfolioForm";
import { saveItemAction } from "../actions";

export const metadata: Metadata = { title: "Edit sample" };

export default async function EditSample({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!isItemId(id)) notFound();
  const { items } = await loadItems();
  const item = items.find((i) => i.id === id);
  if (!item) notFound();
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/portfolio/">
            ← Portfolio
          </Link>
          <h1>{item.title}</h1>
        </div>
        {item.published && (
          <a className="btn btn-ghost btn-sm" href={`/portfolio/#${id}`} target="_blank" rel="noopener">
            View on site ↗
          </a>
        )}
      </div>
      <PortfolioForm isNew={false} item={item} categories={[...new Set(items.map((i) => i.category).filter(Boolean))]} action={saveItemAction} />
    </>
  );
}
