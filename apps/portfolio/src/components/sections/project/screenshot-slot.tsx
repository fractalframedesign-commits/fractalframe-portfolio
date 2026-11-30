import { ImageIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

/**
 * A dashed box naming the screenshot that belongs here. It shows only while
 * running the dev server, so visitors never see an empty frame.
 */
export default function ScreenshotSlot({
  label,
  hint,
  className,
}: {
  label: string;
  hint: string;
  className?: string;
}) {
  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <figure
      aria-hidden="true"
      className={cn(
        'text-muted-foreground border-border flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center',
        className,
      )}
    >
      <ImageIcon className="size-6" />
      <span className="text-foreground text-sm">Add screenshot: {label}</span>
      <span className="max-w-sm text-xs text-pretty">{hint}</span>
    </figure>
  );
}
