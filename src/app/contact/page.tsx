import { PageIntro } from "@/components/PageIntro";
import { pageMetadata } from "@/lib/seo";
import { availability, contact, pages } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export const metadata = pageMetadata(pages.contact);

export default function ContactPage() {
  return (
    <>
      <PageIntro
        page={pages.contact}
        heading="お問い合わせ"
        lead="ご相談・お見積りは無料です。内容を確認し、当日中にご返信します。"
      />
      <div className="mx-auto grid max-w-5xl gap-10 px-5 pt-10 md:grid-cols-[1fr_18rem]">
        <div>
          <div className="rounded-xl border border-accent bg-accent-soft p-5">
            <h2 className="font-bold">CrowdWorksでやり取り中の方へ</h2>
            <p className="mt-2 text-sm leading-relaxed">{contact.crowdworksNote}</p>
          </div>
          <h2 className="mt-10 text-lg font-bold">お問い合わせフォーム</h2>
          <p className="mt-2 mb-6 text-sm leading-relaxed text-muted">{contact.formNote}</p>
          <ContactForm />
        </div>
        <aside className="h-fit border-t-2 border-ink pt-4 text-sm">
          <h2 className="font-bold">対応時間</h2>
          <dl className="mt-3 space-y-2">
            {availability.map((a) => (
              <div key={a.label} className="flex justify-between gap-4">
                <dt className="text-muted">{a.label}</dt>
                <dd className="font-bold">{a.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            自動返信メールはお送りしていません。送信後の画面が表示されれば受付完了です。
          </p>
        </aside>
      </div>
    </>
  );
}
