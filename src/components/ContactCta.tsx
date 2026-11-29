import Link from "next/link";
import { pages } from "@/lib/site";

/** The closing call to action on every content page. */
export function ContactCta() {
  return (
    <section aria-labelledby="contact-cta" className="mt-24 bg-accent text-accent-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-12 md:px-10 md:py-16">
        <p className="text-sm">やりたいことを一言で。必要な作業と金額を整理してお返しします。</p>
        <h2 id="contact-cta" className="font-display text-4xl leading-tight font-black md:text-6xl">
          <Link href={pages.contact.path} className="hover:underline">
            相談する →
          </Link>
        </h2>
      </div>
    </section>
  );
}
