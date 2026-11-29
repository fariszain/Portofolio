import { Magnetic } from "@/components/motion/Magnetic";
import { RevealText } from "@/components/motion/RevealText";
import { CurtainLayer } from "@/components/three/CurtainLayer";
import { ChannelRow, ContactLink } from "@/components/ui/ContactLink";
import { LangToggle } from "@/components/ui/LangToggle";
import { cvFiles, site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

type Props = {
  lang: Locale;
  copy: Dictionary["contact"];
  footer: Dictionary["footer"];
  nav: Dictionary["nav"];
};

/**
 * The closing scene. The curtain comes down: a red velvet curtain (WebGL)
 * with one large line and one large call to action. Under it, every way
 * to reach Faris as large rows, both CVs, and the footer line.
 */
export function Contact({ lang, copy, footer, nav }: Props) {
  const cv = cvFiles[lang];
  const linkedin = site.links.linkedin.replace(/^https:\/\/(www\.)?/, "");
  const github = site.links.github.replace(/^https:\/\//, "");

  return (
    <footer id="contact" className="credits">
      <div className="credits-block">
        <CurtainLayer />
        <div className="credits-block-content">
          <RevealText
            as="h2"
            by="line"
            className="credits-title font-display uppercase"
          >
            {copy.title}
          </RevealText>
          <Magnetic strength={12}>
            <ContactLink
              kind="email"
              label={
                <>
                  <span>{copy.emailCta}</span>
                  <span aria-hidden="true" className="cta-big-arrow">
                    →
                  </span>
                </>
              }
              fallback={copy.emailCta}
              className="cta-big"
            />
          </Magnetic>
        </div>
      </div>

      <div className="credits-panel">
        <ul className="channels">
          <li>
            <ContactLink
              kind="email"
              fallback={copy.needsJs}
              className="channel"
              rowLabel={copy.credits.email}
            />
          </li>
          <li>
            <ContactLink
              kind="whatsapp"
              fallback={copy.needsJs}
              className="channel"
              rowLabel={copy.credits.whatsapp}
            />
          </li>
          <li>
            <a
              href={site.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="channel"
            >
              <ChannelRow label={copy.credits.linkedin} value={linkedin} />
            </a>
          </li>
          <li>
            <a
              href={site.links.github}
              target="_blank"
              rel="noreferrer"
              className="channel"
            >
              <ChannelRow label={copy.credits.github} value={github} />
            </a>
          </li>
        </ul>

        <div className="cv-cards">
          <a href={cv.web} download className="cv-card">
            <span className="cv-card-kind font-mono uppercase">CV / PDF</span>
            <span className="cv-card-title font-display uppercase">
              {copy.cv.web}
            </span>
            <span className="cv-card-arrow" aria-hidden="true">
              ↓
            </span>
          </a>
          <a href={cv.ml} download className="cv-card">
            <span className="cv-card-kind font-mono uppercase">CV / PDF</span>
            <span className="cv-card-title font-display uppercase">
              {copy.cv.ml}
            </span>
            <span className="cv-card-arrow" aria-hidden="true">
              ↓
            </span>
          </a>
        </div>

        <div className="credits-foot font-mono">
          <p>
            © {site.year} {footer.rights} / {copy.location}
          </p>
          <LangToggle current={lang} label={nav.language} />
          <a href="#top" className="credits-top">
            {nav.top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
