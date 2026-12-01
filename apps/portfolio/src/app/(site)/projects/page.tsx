import type { Metadata } from 'next';
import { Suspense } from 'react';

import ProjectsBrowser from '@/components/sections/projects-browser';
import ProjectsList from '@/components/sections/projects-list';
import { getProductLevels } from '@/lib/access/cached-levels';
import { visibleProjects } from '@/lib/access/visible';
import { getPublishedProjects } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'Projects & experiments',
  description:
    'Selected work, open-source projects, and design experiments by Kiran Pingle.',
};

export default async function ProjectsPage() {
  const projects = visibleProjects(
    await getPublishedProjects(),
    await getProductLevels(),
  );

  return (
    <section className="hero-padding">
      <div className="container flex flex-col gap-5">
        <h1 className="text-3xl md:text-4xl">Projects & experiments</h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          A selection of tools, products, and experiments I&apos;ve built over
          the years
        </p>
      </div>

      {/* The view switch reads the address bar, which needs a fallback while it loads */}
      <Suspense fallback={<ProjectsList projects={projects} />}>
        <ProjectsBrowser projects={projects} />
      </Suspense>
    </section>
  );
}
