import Link from "next/link";
import { ContactCta } from "@/components/ContactCta";
import { HeroVisual } from "@/components/HeroVisual";
import { JsonLd } from "@/components/JsonLd";
import { Emblem } from "@/components/Emblem";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import {
  asks,
  samplesNote,
  faq,
  hero,
  pages,
  samples,
  site,
  skills,
  steps,
} from "@/lib/site";

export const metadata = pageMetadata(pages.home);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: "ja",
      publisher: { "@id": absoluteUrl("/#person") },
    },
    {
      "@type": "Person",
      "@id": absoluteUrl("/#person"),
      name: site.name,
      url: site.url,
      jobTitle: site.role,
      knowsAbout: skills.flatMap((g) => g.items),
    },
    {
      "@type": "FAQPage",
      "@id": absoluteUrl("/#faq"),
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-xs font-bold tracking-[0.14em]">
      {children}
    </h2>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Hero (design F1): a full-width image frame from the very top of the
          screen, the vertical headline starting at the top on the right, the
          menu button floating over it (layout), and the jobs emblem crossing
          the frame's bottom edge. */}
      <section className="hero relative">
        <div className="hero-frame relative overflow-hidden">
          <HeroVisual />
          {/* Shade behind the headline so white text reads over any image. */}
          <div aria-hidden className="absolute inset-y-0 right-0 w-3/5 bg-gradient-to-l from-ink/55 via-ink/25 to-transparent md:w-2/5" />
        </div>

        <h1 className="hero-head tate anim-rise absolute z-10 font-display leading-[1.22] font-black tracking-[0.06em] text-white [text-shadow:0_1px_14px_rgb(13_13_16/0.45)]">
          {hero.headline.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line.split(/(Web)/).map((part, i) =>
                part === "Web" ? (
                  <span key={i} className="upright">
                    {part}
                  </span>
                ) : (
                  part
                ),
              )}
            </span>
          ))}
        </h1>

        <div className="relative mx-auto max-w-6xl px-3.5 md:px-16">
          <Emblem className="absolute -top-16 left-3.5 z-10 md:-top-20 md:left-16" />
          <div className="flex flex-col gap-5 pt-6 md:pt-8">
            <ul className="ml-[136px] flex gap-3 md:ml-[208px] md:gap-7">
              {hero.verbs.map((v) => (
                <li key={v.word} className="flex flex-col gap-1.5 md:w-56">
                  <span className="font-display text-[30px] leading-none font-black whitespace-nowrap md:text-[54px]">{v.word}</span>
                  <span className="hidden text-[13px] leading-relaxed text-muted md:block">{v.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-3xl px-0.5 text-[15px] leading-[1.9] md:mt-2 md:ml-[208px] md:text-base">{hero.lead}</p>
          </div>
        </div>
      </section>

      {/* What you can ask for, in the client's own words. */}
      <section aria-labelledby="asks" className="mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24">
        <SectionLabel id="asks">こんな依頼に</SectionLabel>
        <ul className="mt-4 grid md:grid-cols-2 md:gap-x-10">
          {asks.map((a) => (
            <li key={a.ask}>
              <Link href={a.href} className="group flex h-full flex-col gap-1 border-t-2 border-ink py-5">
                <span className="font-display text-2xl leading-snug font-black group-hover:text-accent md:text-3xl">
                  {a.ask}
                </span>
                <span className="text-sm text-muted">→ {a.get}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Proof you can touch. */}
      <section aria-labelledby="samples" className="mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24">
        <SectionLabel id="samples">触って確かめられるサンプル</SectionLabel>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{samplesNote}</p>
        <ul className="mt-6 grid gap-px border border-line bg-line md:grid-cols-2">
          {samples.map((s) => (
            <li key={s.href} className="bg-bg">
              <Link href={s.href} className="group flex h-full flex-col gap-1 p-5 hover:bg-surface md:p-6">
                <span className="text-xs font-bold tracking-wider text-accent">{s.kind}</span>
                <span className="font-display text-xl font-black group-hover:text-accent">{s.title} →</span>
                <span className="text-sm leading-relaxed text-muted">{s.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="flow" className="mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24">
        <SectionLabel id="flow">ご依頼の流れ</SectionLabel>
        <ol className="mt-6 grid gap-8 md:grid-cols-4 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-2 border-t border-line pt-4">
              <span className="font-display text-4xl leading-none font-black text-accent">{i + 1}</span>
              <span className="font-bold">{s.title}</span>
              <span className="text-sm leading-relaxed text-muted">{s.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24">
        <SectionLabel id="faq-heading">よくある質問</SectionLabel>
        <dl className="mt-4">
          {faq.map((f) => (
            <div key={f.q} className="border-t border-line py-5 md:grid md:grid-cols-[2fr_3fr] md:gap-10">
              <dt className="font-display text-lg font-bold">{f.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted md:mt-0">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ContactCta />
    </>
  );
}
