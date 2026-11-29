/* eslint-disable @next/next/no-img-element -- static export, images are unoptimized anyway */
import { ContactCta } from "@/components/ContactCta";
import { PageIntro } from "@/components/PageIntro";
import { Section } from "@/components/Section";
import { pageMetadata } from "@/lib/seo";
import { availability, pages, profile, services, site, skills } from "@/lib/site";

export const metadata = pageMetadata(pages.profile);

export default function ProfilePage() {
  return (
    <>
      <PageIntro
        page={pages.profile}
        heading="プロフィール"
        lead={
          <div className="flex items-center gap-4">
            <img src={site.avatar} alt="" width={640} height={640} className="size-20 shrink-0 rounded-full border border-line md:size-32" />
            <p>
              <span className="block text-lg font-bold text-ink">{site.name}</span>
              <span className="block text-sm">{site.role}</span>
            </p>
          </div>
        }
      />

      <Section title="経歴" lead={profile.summary}>
        <ol className="space-y-4">
          {profile.career.map((c) => (
            <li key={c.label} className="grid gap-1 border-l-2 border-accent pl-4 md:grid-cols-[6rem_1fr]">
              <p className="text-sm font-bold text-accent">{c.label}</p>
              <div>
                <p className="font-bold">{c.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{c.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="強み">
        <ul className="grid gap-4 md:grid-cols-3">
          {profile.strengths.map((s) => (
            <li key={s.title} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="スキル・使用ツール">
        <dl className="space-y-4">
          {skills.map((g) => (
            <div key={g.group}>
              <dt className="text-sm font-bold">{g.group}</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {g.items.map((i) => (
                  <span key={i} className="rounded-full border border-line px-3 py-1 text-sm">
                    {i}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="対応範囲">
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((s) => (
            <div key={s.id} className="border-t-2 border-ink pt-4">
              <p className="font-bold">{s.title}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {s.items.map((i) => (
                  <li key={i.title}>{i.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-line pt-4 text-sm">
          <p className="font-bold">お受けしていないもの</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            {profile.notOffered.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="稼働時間">
        <dl className="grid grid-cols-3 gap-4">
          {availability.map((a) => (
            <div key={a.label} className="border-t-2 border-ink pt-3">
              <dt className="text-xs text-muted">{a.label}</dt>
              <dd className="mt-1 font-display text-3xl leading-none font-black md:text-5xl">
                {a.num}
                <span className="ml-1 text-xs font-bold md:text-sm">{a.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <ContactCta />
    </>
  );
}
