"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { contact, pages, unlistedPages } from "@/lib/site";

type Status = "idle" | "sending" | "error";

const field =
  "mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-base focus:border-accent focus:outline-none";

// Netlify Forms: the static detection form lives in public/__forms.html and
// this posts the same fields to it, urlencoded, with "form-name".
// The notification address is configured in the Netlify UI, never here.
export function ContactForm() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const data = new FormData(e.currentTarget);
    const body = new URLSearchParams();
    for (const [k, v] of data) if (typeof v === "string") body.append(k, v);
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      router.push(unlistedPages.thanks.path);
    } catch {
      setStatus("error");
    }
  }

  return (
    <form name={contact.formName} onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="form-name" value={contact.formName} />
      {/* Honeypot: hidden from people, filled in by bots. */}
      <p className="hidden" aria-hidden>
        <label>
          この欄は空のままにしてください
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div>
        <label htmlFor="name" className="text-sm font-bold">
          お名前 <span className="text-xs font-normal text-muted">（ニックネーム・会社名でも可）</span>
        </label>
        <input id="name" name="name" required autoComplete="name" className={field} />
      </div>

      <div>
        <label htmlFor="email" className="text-sm font-bold">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="category" className="text-sm font-bold">
          ご相談の種類
        </label>
        <select id="category" name="category" required defaultValue="" className={field}>
          <option value="" disabled>
            選択してください
          </option>
          {contact.categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-bold">
          ご相談内容
        </label>
        <p id="message-hint" className="text-xs text-muted">
          現状・やりたいこと・ご希望の納期やご予算が分かる範囲でお書きください。
        </p>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          aria-describedby="message-hint"
          className={field}
        />
      </div>

      <div className="flex items-start gap-2">
        <input id="agree" name="agree" type="checkbox" value="yes" required className="mt-1.5 size-4" />
        <label htmlFor="agree" className="text-sm">
          <Link href={pages.privacy.path} className="text-accent underline">
            プライバシーポリシー
          </Link>
          に同意して送信します
        </label>
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-lg bg-[#fdecea] p-3 text-sm text-bad">
          送信できませんでした。時間をおいて再度お試しください。続く場合はCrowdWorksのメッセージからご連絡ください。
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-full bg-accent px-6 py-3 font-bold text-accent-ink hover:opacity-90 disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "送信中…" : "送信する"}
      </button>
    </form>
  );
}
