import Link from "next/link";
import { nav, pages, site } from "@/lib/site";

export function SiteFooter() {
  const links = [
    ...nav,
    { href: pages.contact.path, label: pages.contact.name },
    { href: pages.privacy.path, label: pages.privacy.name },
  ];
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm md:px-10">
        <nav aria-label="フッターメニュー">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {links.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-accent">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-xs text-muted">
          {site.role}｜© {site.name}
        </p>
      </div>
    </footer>
  );
}
