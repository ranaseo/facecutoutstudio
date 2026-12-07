import type { Metadata } from "next";
import "../admin/admin.css";

export const metadata: Metadata = {
  title: { default: "Client portal", template: "%s · Client portal · Face Cutout Studio" },
  robots: { index: false, follow: false },
};

export default function PortalRoot({ children }: { children: React.ReactNode }) {
  return <div className="bk">{children}</div>;
}
