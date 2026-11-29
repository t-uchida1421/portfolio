import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { pageMetadata } from "@/lib/seo";
import { pages, site } from "@/lib/site";

export const metadata = pageMetadata(pages.privacy);

const sections = [
  {
    title: "1. 取得する情報",
    body: "お問い合わせフォームから送信された、お名前（ニックネーム可）、メールアドレス、ご相談の種類、ご相談内容を取得します。",
  },
  {
    title: "2. 利用目的",
    body: "お問い合わせへの返信、お見積り・ご提案、ご依頼いただいた業務の連絡のために利用し、それ以外の目的には利用しません。",
  },
  {
    title: "3. 保管と委託",
    body: "フォームの送信内容は、本サイトのホスティングサービスであるNetlify, Inc.（米国）のフォーム機能を通じて受信・保管されます。同社は米国の事業者であり、データは日本国外のサーバーで保管される場合があります。不要になった送信内容は適宜削除します。",
  },
  {
    title: "4. 第三者への提供",
    body: "法令に基づく場合を除き、ご本人の同意なく第三者に提供しません。",
  },
  {
    title: "5. 開示・訂正・削除",
    body: "ご自身の情報の開示・訂正・削除をご希望の場合は、お問い合わせフォームからご連絡ください。ご本人であることを確認のうえ対応します。",
  },
  {
    title: "6. 改定",
    body: "本ポリシーは必要に応じて改定し、このページで公表します。",
  },
] as const;

export default function PrivacyPage() {
  return (
    <>
      <PageIntro
        page={pages.privacy}
        heading="プライバシーポリシー"
        lead={`${site.name}（以下「私」）は、本サイトのお問い合わせフォームでお預かりする個人情報を、以下のとおり取り扱います。`}
      />
      <div className="mx-auto max-w-3xl px-5 pt-10">
        {sections.map((s) => (
          <section key={s.title} className="mt-8 first:mt-0">
            <h2 className="font-bold">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed">{s.body}</p>
          </section>
        ))}
        <p className="mt-10 text-sm">
          お問い合わせ窓口：
          <Link href={pages.contact.path} className="text-accent underline">
            お問い合わせフォーム
          </Link>
        </p>
        <p className="mt-2 text-sm text-muted">制定日：2026年11月27日</p>
      </div>
    </>
  );
}
