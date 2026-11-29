import { notFound } from "next/navigation";

import { About } from "@/components/sections/About";
import { Awards } from "@/components/sections/Awards";
import { Bridge } from "@/components/sections/Bridge";
import { Contact } from "@/components/sections/Contact";
import { Hero } from "@/components/sections/Hero";
import { Journey } from "@/components/sections/Journey";
import { Toolbox } from "@/components/sections/Toolbox";
import { Work } from "@/components/sections/Work";
import { Portrait } from "@/components/ui/Portrait";
import { SceneHud } from "@/components/ui/SceneHud";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export const ensureStatic = "navigation";

export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  return (
    <>
      <SiteHeader lang={lang} labels={{ language: dict.nav.language }} />
      <main>
        <Hero
          name={dict.hero.name}
          tagline={dict.hero.tagline}
          credits={dict.hero.credits}
          scrollLabel={dict.hero.scroll}
          ctaLabel={dict.hero.cta}
          prologue={dict.hero.prologue}
          portrait={
            <Portrait alt={dict.about.portraitAlt} block={false} preload />
          }
        />
        <Bridge
          slate={`${dict.scene.word} 02`}
          line={dict.bridge.line}
          roles={dict.hero.roles}
        />
        <About copy={dict.about} />
        <Work copy={dict.work} sceneWord={dict.scene.word} />
        <Awards copy={dict.awards} />
        <Journey copy={dict.journey} />
        <Toolbox copy={dict.toolbox} />
      </main>
      <Contact
        lang={lang}
        copy={dict.contact}
        footer={dict.footer}
        nav={dict.nav}
      />
      <SceneHud
        items={[
          { id: "about", num: "03", name: dict.about.label },
          { id: "awards", num: "05", name: dict.awards.label },
          { id: "journey", num: "06", name: dict.journey.label },
          { id: "toolbox", num: "06", name: dict.toolbox.label },
        ]}
      />
    </>
  );
}
