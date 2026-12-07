import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function AdminLogin() {
  return (
    <div className="bk-login">
      <div className="bk-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-horizontal.svg" alt="Face Cutout Studio" />
        <h1>Admin login</h1>
        <p>Manage leads, orders, clients, the blog and site content.</p>
        <LoginForm />
      </div>
    </div>
  );
}
