type Props = {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export function Section({ id, eyebrow, title, lead, children, className = "" }: Props) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24 ${className}`}>
      {eyebrow && <p className="text-xs font-bold tracking-[0.14em] text-accent">{eyebrow}</p>}
      <h2 className="mt-2 font-display text-2xl leading-snug font-black md:text-4xl">{title}</h2>
      {lead && <div className="mt-4 max-w-3xl leading-relaxed text-muted">{lead}</div>}
      <div className="mt-8">{children}</div>
    </section>
  );
}
