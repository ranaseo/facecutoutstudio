import Link from "next/link";
import { readRepoFile } from "@/lib/server/repo";

const NAMES: Record<string, string> = {
  face: "Face cutout",
  print: "Print-ready file",
  sticker: "Sticker sheet",
  tattoo: "Tattoo sheet",
  etsySet: "Etsy listing set",
  etsyTags: "Etsy title and tags",
  shopify: "Shopify image",
  starter: "Starter plan",
  growth: "Growth plan",
  starterFiles: "Starter files / month",
  growthFiles: "Growth files / month",
};
const MONEY = new Set(["face", "print", "sticker", "tattoo", "etsySet", "etsyTags", "shopify", "starter", "growth"]);

/** Explains price tokens and link markup that can be used in any text field. */
export async function TokenHelp() {
  const f = await readRepoFile("content/prices.json").catch(() => null);
  const prices = f ? (JSON.parse(f.text) as Record<string, number>) : {};
  return (
    <div className="bk-card tokens">
      <h2>Prices in text</h2>
      <p style={{ marginTop: 0 }}>
        Write a price as a code in curly brackets and the site fills in the current price from{" "}
        <Link href="/admin/content/prices/">Prices</Link>. Change the price there once and every text updates.
      </p>
      <table>
        <tbody>
          {Object.keys(NAMES).map((k) => (
            <tr key={k}>
              <td>
                <code>{`{${k}}`}</code>
              </td>
              <td>{NAMES[k]}</td>
              <td>
                <b>{k in prices ? (MONEY.has(k) ? `$${prices[k]}` : prices[k]) : ""}</b>
              </td>
            </tr>
          ))}
          <tr>
            <td>
              <code>{"{breakeven}"}</code>
            </td>
            <td>Starter plan ÷ face price</td>
            <td />
          </tr>
        </tbody>
      </table>
      <h2 style={{ marginTop: 18 }}>Links in answers</h2>
      <p style={{ margin: 0 }}>
        Write <code>[link text](/pricing/)</code> to make a link.
      </p>
    </div>
  );
}
