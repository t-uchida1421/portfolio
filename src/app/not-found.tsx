import type { Metadata } from "next";
import Link from "next/link";
import { nav, pages, site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `ページが見つかりません｜${site.name}` },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-16">
      <h1 className="text-2xl font-bold">ページが見つかりません</h1>
      <p className="mt-4 leading-relaxed text-muted">
        URLが変わったか、ページが削除された可能性があります。
      </p>
      <ul className="mt-6 space-y-2">
        {[{ href: pages.home.path, label: pages.home.name }, ...nav].map((n) => (
          <li key={n.href}>
            <Link href={n.href} className="font-bold text-accent hover:underline">
              {n.label} →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
