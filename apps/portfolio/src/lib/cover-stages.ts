/** Projects whose cover is a live animation instead of a picture.
    The animations themselves live in `project-cover-stage.tsx`. */
export const COVER_STAGE_SLUGS = ['finance-dashboard'] as const;

export const hasCoverStage = (slug: string) =>
  (COVER_STAGE_SLUGS as readonly string[]).includes(slug);
