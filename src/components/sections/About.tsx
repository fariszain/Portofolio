import Image from "next/image";

import { RevealText } from "@/components/motion/RevealText";
import type { Dictionary } from "@/i18n/get-dictionary";

type Props = {
  copy: Dictionary["about"];
};

/**
 * Scene 03, dark steel, cream text, the standing portrait on the right
 * in front of a red slab (the hero's monolith, again). It is entered through the iris that closes the bridge scene, so
 * the section itself only adds a quiet line reveal.
 */
export function About({ copy }: Props) {
  return (
    <section id="about" className="about">
      <div className="about-grid">
        <h2 className="sr-only">{copy.label}</h2>

        <RevealText by="line" className="about-lead">
          {copy.lead}
        </RevealText>

        <figure className="about-figure">
          <span className="about-slab" aria-hidden="true" />
          <Image
            src="/img/faris-berdiri-cutout.png"
            alt={copy.standingAlt}
            width={500}
            height={985}
            sizes="(min-width: 64rem) 30vw, 60vw"
            className="about-figure-img"
          />
        </figure>

        <p className="about-body">{copy.body}</p>

        <dl className="about-facts">
          {copy.facts.map((fact) => (
            <div key={fact.term} className="about-fact">
              <dt className="font-mono uppercase">{fact.term}</dt>
              <dd>
                <span className="about-fact-big font-display">{fact.value}</span>
                <span className="about-fact-note">{fact.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
