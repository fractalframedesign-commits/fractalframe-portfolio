import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import AccessWatcher from '@/components/access/access-watcher';
import {
  MoreProjects,
  ProjectCaseStudy,
  ProjectDetails,
  ProjectHero,
  ProjectSummary,
} from '@/components/sections/project';
import FinanceDashboardStory from '@/components/sections/project/finance-dashboard-story';
import RakutenLinkStory from '@/components/sections/project/rakuten-link-story';
import { StackGrid } from '@/components/stack-grid';
import { getProductLevels } from '@/lib/access/cached-levels';
import { visibleProjects } from '@/lib/access/visible';
import { getProjectBySlug, getPublishedProjects } from '@/lib/projects';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  // drafts get no page at all, so their URLs 404
  const projects = await getPublishedProjects();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project || project.frontmatter.draft) {
    return {};
  }

  const { name, description, image } = project.frontmatter;

  return {
    title: name,
    description,
    openGraph: {
      title: name,
      description,
      type: 'website',
      url: `/projects/${slug}`,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project || project.frontmatter.draft) {
    notFound();
  }

  const { frontmatter } = project;
  const allProjects = await getPublishedProjects();

  // Get related projects specified in the MDX frontmatter
  const moreProjects = visibleProjects(
    frontmatter.moreProjects
      .map((slug) => allProjects.find((p) => p.slug === slug))
      .filter(Boolean) as typeof allProjects,
    await getProductLevels(),
  );

  if (frontmatter.caseStudy) {
    return (
      <article>
        <AccessWatcher slug={slug} />
        <ProjectCaseStudy
          name={frontmatter.name}
          coverImage={frontmatter.image}
          stack={frontmatter.stack}
          caseStudy={frontmatter.caseStudy}
        />
        <MoreProjects projects={moreProjects} />
      </article>
    );
  }

  return (
    <article>
      <AccessWatcher slug={slug} />
      <ProjectHero
        slug={slug}
        name={frontmatter.name}
        liveUrl={frontmatter.liveUrl}
        coverImage={frontmatter.image}
        coverVideo={frontmatter.coverVideo}
        imagePlaceholder={frontmatter.imagePlaceholder}
        longDescription={frontmatter.longDescription}
        wrapperClassName={frontmatter.wrapperClassName}
        imageClassName={frontmatter.imageClassName}
      />

      {frontmatter.summary && (
        <ProjectSummary items={frontmatter.summary} className="pb-16" />
      )}

      {slug === 'rakuten-link' ? (
        // These two tell their own story: decisions, live demos, then the outcome
        <RakutenLinkStory />
      ) : slug === 'finance-dashboard' ? (
        <FinanceDashboardStory />
      ) : (
        <>
          {frontmatter.stack.length > 0 && (
            <StackGrid
              stack={frontmatter.stack}
              title="Project stack"
              className="hero-padding pt-0!"
            />
          )}

          <ProjectDetails
            images={frontmatter.images}
            additionalDescription={frontmatter.additionalDescription}
            highlights={frontmatter.highlights}
          />
        </>
      )}

      <MoreProjects projects={moreProjects} />
    </article>
  );
}
