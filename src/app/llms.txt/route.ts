import { absoluteUrl } from "@/lib/seo";
import { availability, samplesNote, faq, pages, services, site } from "@/lib/site";

export const dynamic = "force-static";

// llms.txt (https://llmstxt.org/): a plain-text summary of the site for AI
// crawlers and assistants. Built from the same data as the pages and the
// sitemap, so it lists exactly the indexable pages.
export function GET() {
  const lines = [
    `# ${site.name}（${site.role}）`,
    "",
    `> ${site.description}`,
    "",
    samplesNote,
    "",
    "## 対応範囲",
    "",
    ...services.flatMap((s) => [`### ${s.title}`, "", ...s.items.map((i) => `- ${i.title}：${i.detail}`), ""]),
    "## 稼働・連絡",
    "",
    ...availability.map((a) => `- ${a.label}：${a.value}`),
    "- CrowdWorksでやり取り中の方はCrowdWorksのメッセージ、それ以外の方はお問い合わせフォームから",
    "",
    "## ページ",
    "",
    ...Object.values(pages).map((p) => `- [${p.name}](${absoluteUrl(p.path)})：${p.description}`),
    "",
    "## よくある質問",
    "",
    ...faq.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
