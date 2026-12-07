import { SITE } from "@/lib/site";
import { usingLocalStore } from "@/lib/server/store";
import { TrialForm } from "./TrialForm";

const SUBJECT = "Free trial: 3 face cutouts";
const BODY = [
  "Hi Face Cutout Studio,",
  "",
  "I'd like to try 3 free files. My 3 customer photos are attached.",
  "",
  "Shop link: ",
  "What I sell: ",
  "Product and print size: ",
  "Printer or cutting machine: ",
].join("\n");

const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}`;
const whatsapp = SITE.whatsapp
  ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi Face Cutout Studio, I'd like to try 3 free files. I sell: ")}`
  : null;

export function FreeTrialSection() {
  return (
    <section id="free" aria-labelledby="free-h" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="cta-final">
          <div className="cta-copy">
            <span className="eyebrow">Free trial</span>
            <h2 id="free-h">Send 3 photos. Get 3 print-ready cutouts free.</h2>
            <p>Use real customer photos from your shop. If the files aren&apos;t better than what you have now, you&apos;ve lost nothing.</p>
            <ul>
              <li>No card needed</li>
              <li>Delivered within 24 hours</li>
              <li>Files are yours to keep</li>
            </ul>
          </div>
          <div className="contact-card">
            <h3>Start your free trial</h3>
            <TrialForm local={usingLocalStore} />
            <p className="contact-note">
              Prefer email{whatsapp ? " or WhatsApp" : ""}? <a href={mailto}>Email your photos</a>
              {whatsapp && (
                <>
                  {" "}
                  or{" "}
                  <a href={whatsapp} target="_blank" rel="noopener">
                    message us on WhatsApp
                  </a>
                </>
              )}
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
