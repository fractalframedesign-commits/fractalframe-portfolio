'use client';

import { Lock, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';

import { Card } from '@/components/ui/card';
import { ProjectFrontmatter } from '@/lib/types';
import { cn } from '@/lib/utils';

import ProjectImagePlaceholder from './sections/project/project-image-placeholder';

type ProjectCardProps = {
  project: ProjectFrontmatter & { locked?: boolean };
  icon?: LucideIcon;
  delay?: number;
};

export const ProjectCard = ({ project, icon: Icon, delay = 0 }: ProjectCardProps) => {
  // Projects with an internal href (e.g. a showcase page) link there directly
  const href = project.href.startsWith('/')
    ? project.href
    : `/projects/${project.slug}`;

  return (
    <motion.li
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1], delay }}
    >
      <Link
        href={href}
        {...(project.openInNewTab && {
          target: '_blank',
          rel: 'noopener noreferrer',
        })}
        className="group block max-w-120 space-y-6"
      >
        <Card className="xs:h-80 group flex h-62 items-center justify-center overflow-hidden p-0">
          <div className={cn('relative size-full', project.wrapperClassName)}>
            {project.imagePlaceholder ? (
              <ProjectImagePlaceholder
                label="Project image placeholder"
                decorative
                className="size-full"
              />
            ) : (
              <Image
                src={project.image}
                alt=""
                fill
                // The card is capped at 480px (max-w-120), full width below that
                sizes="(min-width: 480px) 480px, 100vw"
                className={cn(
                  'object-cover transition-transform duration-500 group-hover:scale-105',
                  project.imageClassName,
                )}
              />
            )}
          </div>
        </Card>

        <div className="space-y-3 px-3 md:px-6 lg:px-10">
          <h3 className="flex items-center gap-3 text-xl leading-snug">
            {Icon && <Icon className="text-muted-foreground size-4" />}
            {project.name}
            {project.locked && (
              <Lock
                role="img"
                aria-label="Password protected"
                className="text-muted-foreground size-4"
              />
            )}
          </h3>
          <p className="text-muted-foreground text-base leading-relaxed">
            {project.description}
          </p>
        </div>
      </Link>
    </motion.li>
  );
};
