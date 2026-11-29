import Link from "next/link";
import { Emblem } from "@/components/Emblem";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { pages, type PageMeta } from "@/lib/site";

type Props = {
  page: PageMeta;
  /** Intermediate pages between the top page and this one. */
  parents?: PageMeta[];
  heading: string;
  lead?: React.ReactNode;
};

/** English label shown above each page heading, keyed by path. */
const EN: Record<string, string> = {
  "/works/": "WORKS",
  "/automation/": "AUTOMATION",
  "/automation/dashboard/": "DASHBOARD",
  "/profile/": "PROFILE",
  "/contact/": "CONTACT",
  "/privacy/": "PRIVACY POLICY",
};

/**
 * Page title band: the same dark grid as the top page's visual, starting at
 * the top of the screen under the floating menu button, with the jobs emblem
 * crossing its lower edge. Breadcrumbs are visible and emitted as
 * BreadcrumbList.
 */
export function PageIntro({ page, parents = [], heading, lead }: Props) {
  const trail = [pages.home, ...parents, page];
  return (
    <>
      <div className="grid-ink relative text-white">
        <div className="mx-auto max-w-6xl px-5 pt-20 pb-20 md:px-10 md:pt-24 md:pb-24">
          <nav aria-label="パンくずリスト">
            <ol className="flex flex-wrap gap-x-2 text-xs text-white/60">
              {trail.map((p, i) => (
                <li key={p.path} className="flex gap-x-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i < trail.length - 1 ? (
                    <Link href={p.path} className="hover:text-white">
                      {p.name}
                    </Link>
                  ) : (
                    <span aria-current="page">{p.name}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {EN[page.path] && (
            <p className="mt-10 font-mono text-[11px] tracking-[0.2em] text-white/50 md:mt-14">{EN[page.path]}</p>
          )}
          <h1 className="anim-rise mt-2 max-w-4xl font-display text-3xl leading-snug font-black text-balance md:text-5xl">
            {heading}
          </h1>
        </div>
        <Emblem className="absolute right-4 -bottom-14 z-10 md:right-10 md:-bottom-20" />
      </div>
      {lead && (
        <div className="mx-auto max-w-6xl px-5 pt-8 md:px-10 md:pt-10">
          <div className="max-w-3xl pr-28 leading-relaxed text-muted md:pr-44">{lead}</div>
        </div>
      )}
      <JsonLd data={breadcrumbJsonLd(trail)} />
    </>
  );
}
