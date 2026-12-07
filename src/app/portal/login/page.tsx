import Link from "next/link";
import type { Metadata } from "next";
import { ClientLoginForm } from "./ClientLoginForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Log in" };

export default function PortalLogin() {
  return (
    <div className="bk-login">
      <div className="bk-card">
        <Link href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-horizontal.svg" alt="Face Cutout Studio" />
        </Link>
        <h1>Client portal</h1>
        <p>Send orders with photos and download your finished files.</p>
        <ClientLoginForm />
        <p style={{ marginTop: 18, marginBottom: 0, fontSize: 14 }}>
          No account yet? <Link href="/#free">Start with 3 free files</Link>. Forgot your password? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
        </p>
      </div>
    </div>
  );
}
