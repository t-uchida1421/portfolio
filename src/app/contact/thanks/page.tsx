import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { pages, unlistedPages } from "@/lib/site";

export const metadata = pageMetadata(unlistedPages.thanks, { noindex: true });

export default function ThanksPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-16">
      <h1 className="text-2xl font-bold">送信しました</h1>
      <p className="mt-4 leading-relaxed">
        お問い合わせありがとうございます。内容を確認し、当日中にご入力のメールアドレスへご返信します。
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        自動返信メールはお送りしていません。翌日になっても返信が届かない場合は、迷惑メールフォルダをご確認のうえ、お手数ですが再度ご連絡ください。
      </p>
      <Link href={pages.home.path} className="mt-8 inline-block font-bold text-accent hover:underline">
        トップへ戻る →
      </Link>
    </div>
  );
}
