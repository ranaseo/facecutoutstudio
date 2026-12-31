import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import { errorMessage } from "@/lib/server/content-admin";
import { loadItems } from "@/lib/server/portfolio-admin";
import { PortfolioForm } from "@/components/backend/PortfolioForm";
import { saveItemAction } from "../actions";

export const metadata: Metadata = { title: "Add sample" };

const EMPTY = { id: "", title: "", category: "", published: true, beforeImage: "", beforeAlt: "", afterImage: "", afterAlt: "", photo: "", work: "", product: "" };

export default async function NewSample() {
  await requireAdmin();
  let categories: string[] = [];
  let error = "";
  try {
    categories = [...new Set((await loadItems()).items.map((i) => i.category).filter(Boolean))];
  } catch (e) {
    error = errorMessage(e);
  }
  return (
    <>
      <div className="bk-top">
        <div>
          <Link className="bk-crumb" href="/admin/portfolio/">
            ← Portfolio
          </Link>
          <h1>Add sample</h1>
        </div>
      </div>
      {error ? <p className="msg err">{error}</p> : <PortfolioForm isNew item={EMPTY} categories={categories} action={saveItemAction} />}
    </>
  );
}
