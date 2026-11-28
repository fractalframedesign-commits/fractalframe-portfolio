'use client';

import { ArrowRight, Pin } from 'lucide-react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';

import { ArticleFrontmatter } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ArticlesListProps {
  articles: ArticleFrontmatter[];
  showHeader?: boolean;
  showPinIcon?: boolean;
  showReadAllLink?: boolean;
  headerTitle?: string;
  className?: string;
  containerSize?: 'standard' | 'wide';
}

const rowVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const rowItemVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] as const },
  },
};

export function ArticlesList({
  articles,
  showHeader = false,
  showPinIcon = false,
  showReadAllLink = true,
  headerTitle = 'Latest stories',
  className,
  containerSize = 'wide',
}: ArticlesListProps) {

  return (
    <section
      className={cn(
        'section-padding space-y-10',
        containerSize === 'standard' ? 'container' : 'bigger-container',
        className,
      )}
    >
      {showHeader && (
        <motion.div
          className={cn(
            'flex items-center justify-between',
            containerSize === 'wide' && 'md:container',
          )}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        >
          <h2 className="text-2xl leading-none">{headerTitle}</h2>
          {showReadAllLink && (
            <Link href="/articles" className="link-underline text-base leading-none">
              Read all
            </Link>
          )}
        </motion.div>
      )}

      <motion.ul
        className="divide-border divide-y"
        variants={rowVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
      >
        {articles.map((article) => (
          <motion.li
            key={article.slug}
            variants={rowItemVariants}
            className="relative"
          >
            <Link
              href={`/articles/${article.slug}`}
              className="group relative z-10 flex items-center justify-between gap-8 py-10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <span className="text-muted-foreground block text-sm">
                    {new Date(article.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <div className="flex items-center gap-3">
                    {showPinIcon && article.pinned && (
                      <Pin className="text-foreground size-5 shrink-0" />
                    )}
                    <h3 className="text-xl leading-snug text-balance md:text-2xl">
                      {article.title}
                    </h3>
                  </div>
                </div>
                <p className="text-muted-foreground line-clamp-3 text-base leading-relaxed">
                  {article.description}
                </p>
              </div>
              {article.image && (
                <div className="bg-muted outline-foreground/10 relative hidden aspect-video w-72 shrink-0 overflow-hidden rounded-xl outline -outline-offset-1 md:block">
                  <Image
                    src={article.image}
                    alt=""
                    fill
                    sizes="288px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                </div>
              )}
              <ArrowRight
                aria-hidden="true"
                className="text-muted-foreground group-hover:text-foreground size-5 shrink-0 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
