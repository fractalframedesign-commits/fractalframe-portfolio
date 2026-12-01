import { createContentSource } from '@/lib/content';
import { projectSchema } from '@/lib/schemas';
import type { ProjectFrontmatter } from '@/lib/types';

const projects = createContentSource({
  dir: 'projects',
  schema: projectSchema,
  sort: (a, b) => parseInt(a.id) - parseInt(b.id),
});

export const getProjectSlugs = projects.getSlugs;
export const getProjectBySlug = projects.getBySlug;
export const getAllProjects = projects.getAll;

/** Drafts (placeholders still being written) stay off the public site until
    `draft` is removed. The admin console still lists them. */
export const isPublished = (project: Pick<ProjectFrontmatter, 'draft'>) =>
  !project.draft;

export async function getPublishedProjects(): Promise<ProjectFrontmatter[]> {
  return (await getAllProjects()).filter(isPublished);
}

/** Frontmatter for the given slugs, in that order; unknown slugs are skipped */
export async function getProjectsBySlugs(
  slugs: readonly string[],
): Promise<ProjectFrontmatter[]> {
  const entries = await Promise.all(slugs.map(getProjectBySlug));
  return entries.flatMap((entry) => (entry ? [entry.frontmatter] : []));
}
