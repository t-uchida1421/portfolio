import { codeToHtml } from "shiki";

type Props = { code: string; lang: string; title?: string };

/** Highlighted at build time; the page ships plain HTML, no highlighter JS. */
export async function CodeBlock({ code, lang, title }: Props) {
  const html = await codeToHtml(code.trimEnd(), { lang, theme: "github-light" });
  return (
    <figure className="code-block overflow-hidden rounded-lg border border-line">
      {title && (
        <figcaption className="border-b border-line bg-surface px-4 py-2 font-mono text-xs text-muted">
          {title}
        </figcaption>
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
