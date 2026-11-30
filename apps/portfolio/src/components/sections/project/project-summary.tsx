import { cn } from '@/lib/utils';

/** The three answers a reader wants first: the brief, your part in it, and what came of it.
    Each is a short headline you can take in at a glance, with one quieter line under it. */
export default function ProjectSummary({
  items,
  className,
}: {
  items: { label: string; text: string; detail?: string }[];
  className?: string;
}) {
  return (
    <section aria-label="At a glance" className={cn('container', className)}>
      <dl className="mx-auto grid max-w-2xl gap-8 border-y py-8 sm:grid-cols-3 sm:gap-6">
        {items.map(({ label, text, detail }) => (
          <div key={label} className="space-y-2">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="space-y-1.5">
              <span className="text-foreground block text-lg leading-snug text-balance">
                {text}
              </span>
              {detail && (
                <span className="text-muted-foreground block text-sm leading-relaxed text-pretty">
                  {detail}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
