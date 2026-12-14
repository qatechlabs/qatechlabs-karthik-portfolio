import Link from "next/link";
import type { CSSProperties } from "react";
import { isPending, site } from "@/content";
import { ArrowRight, ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { emailHref, resumeLink } from "@/lib/links";

const closing = ["Hiring", "a", "Lead", "SDET", "or", "Quality", "Engineering", "Architect?"];

/**
 * Footer in the style of www.qatechlabs.com: the closing invitation in a panel with a travelling
 * light border, the links beside it, and a Hyderabad clock. It also carries the page's closing
 * call, so pages do not repeat a separate contact band.
 */
export function SiteFooter() {
  const email = emailHref();
  const linkedin = site.links.linkedin;
  const resume = resumeLink();

  return (
    <footer className="ft3 no-print mt-auto" data-ft3>
      <Container>
        <div className="ft3-main">
          <div className="ft3-pan">
            <div>
              <h2 className="ft3-t" aria-label={closing.join(" ")}>
                {closing.map((w, i) => (
                  <span key={w} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
                    {w}{" "}
                  </span>
                ))}
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-mist-300">
                I&rsquo;m interested in senior roles where test architecture, delivery quality, and hands-on
                engineering all matter.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <ButtonLink href="/contact" testId="cta-contact-band">
                  Get in touch <ArrowRight />
                </ButtonLink>
                <ButtonLink href={resume.href} download={resume.download} variant="secondary">
                  {resume.download ? "Download résumé" : "Printable résumé"}
                </ButtonLink>
              </div>
            </div>
          </div>

          <div className="ft3-grid">
            <nav aria-label="Footer">
              <h3>Site</h3>
              <ul>
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/resume">Résumé</Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Elsewhere">
              <h3>Elsewhere</h3>
              <ul>
                <li>
                  <a href={site.links.github.href} target="_blank" rel="noopener noreferrer">
                    GitHub<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
                {!isPending(linkedin) ? (
                  <li>
                    <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                      LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ) : null}
                {email ? (
                  <li>
                    <a href={email}>Email</a>
                  </li>
                ) : null}
                <li>
                  <a href={resume.href}>{resume.download ? "Résumé (PDF)" : "Printable résumé"}</a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="ft3-end">
          <p>
            © {site.name} · {site.brand}
          </p>
          <p className="ft3-clock">
            <i />
            Hyderabad <span data-ft3-clock>--:--</span> IST
          </p>
          <p className="ft3-note">Client work is described without confidential data, code, or internal architecture.</p>
          <a href="#main" className="ft3-up" aria-label="Back to the top">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </a>
        </div>
      </Container>
    </footer>
  );
}
