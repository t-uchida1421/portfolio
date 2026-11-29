/* eslint-disable @next/next/no-img-element -- static export, images are unoptimized anyway */
import { hero, site } from "@/lib/site";

/** Circular list of the jobs, turning slowly around the logo. */
export function Emblem({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`size-32 overflow-hidden rounded-full md:size-40 ${className || "relative"}`}>
      <svg viewBox="0 0 120 120" className="anim-spin absolute inset-0 size-full [animation-direction:reverse]">
        <defs>
          <path id="emblem-circle" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
        </defs>
        <circle cx="60" cy="60" r="59" fill="var(--color-surface)" />
        <text fontSize="6.9" letterSpacing="0.7" fill="var(--color-ink)" fontWeight="700">
          <textPath href="#emblem-circle">{hero.badge}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <img src={site.logo} alt="" width={512} height={423} className="w-[42%]" />
      </div>
    </div>
  );
}
