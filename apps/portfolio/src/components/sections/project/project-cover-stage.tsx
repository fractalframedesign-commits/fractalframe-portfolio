'use client';

import '@/components/project-demos/finance-dashboard/theme.css';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

import { COVER_STAGE_SLUGS, hasCoverStage } from '@/lib/cover-stages';
import { cn } from '@/lib/utils';

type CoverStageSlug = (typeof COVER_STAGE_SLUGS)[number];

/* Projects whose cover is a live animation instead of a picture.
   Loaded only in the browser, so the list page stays light until it scrolls in. */
const FinanceTour = dynamic(
  () => import('@/components/project-demos/finance-dashboard/stage/widget-tour'),
  { ssr: false },
);

const STAGES: Record<
  CoverStageSlug,
  { scope: { project: string; preview: string }; Stage: ComponentType }
> = {
  'finance-dashboard': {
    scope: { project: 'finance', preview: 'finance' },
    Stage: () => <FinanceTour landscape />,
  },
};

/** A project's animated cover, filling its card. `inert` when the card is a
    link, so a click opens the project instead of pressing a widget. */
export default function ProjectCoverStage({
  slug,
  inert,
  className,
}: {
  slug: string;
  inert?: boolean;
  className?: string;
}) {
  if (!hasCoverStage(slug)) return null;
  const entry = STAGES[slug as CoverStageSlug];
  const { scope, Stage } = entry;

  return (
    <span
      data-project={scope.project}
      data-preview={scope.preview}
      inert={inert}
      // People can't click inside an inert cover, so any click here is the
      // tour's own cursor pressing a widget: keep it from opening the link
      onClick={
        inert
          ? (e) => {
              e.preventDefault();
              e.stopPropagation();
            }
          : undefined
      }
      className={cn('bg-background bg-(image:--canvas) text-foreground absolute inset-0 block', className)}
    >
      <Stage />
    </span>
  );
}
