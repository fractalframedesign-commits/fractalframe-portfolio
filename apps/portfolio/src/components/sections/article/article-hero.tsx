'use client';

import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion, useScroll } from 'motion/react';
import Link from 'next/link';
import { useRef, useState } from 'react';

interface ArticleHeroProps {
  title: string;
  date?: string;
  description?: string;
}

export function ArticleHero({ title, date, description }: ArticleHeroProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>(undefined);
  const { scrollYProgress } = useScroll();

  const handleCopyLink = async () => {
    if (copied) return;
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <>
      {/* Reading progress bar */}
      <motion.div
        className="bg-success fixed top-0 left-0 right-0 z-60 h-0.75 origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      <section className="hero-padding container space-y-7 pb-7! md:pb-10!">
        <Link
          href="/articles"
          className="link-underline text-muted-foreground hover:text-foreground flex w-fit items-center gap-2 text-sm transition-[color,transform] hover:scale-95 active:scale-90"
        >
          <ArrowLeft className="size-4" />
          All stories
        </Link>
        <h1 className="text-3xl leading-[1.08] text-balance md:text-4xl lg:text-5xl">
          {title}
        </h1>

        {description && (
          <p className="text-muted-foreground max-w-2xl text-xl leading-relaxed">
            {description}
          </p>
        )}

        <div className="border-border flex items-center justify-between gap-4 border-t pt-6 flex-wrap">
          {formattedDate && (
            <time dateTime={date} className="text-muted-foreground text-sm">
              {formattedDate}
            </time>
          )}
          <button
            className="link-underline ml-auto flex cursor-pointer items-center gap-2 hover:opacity-75 active:scale-96 transition-[opacity,transform]"
            onClick={handleCopyLink}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={copied ? 'check' : 'link'}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2 text-sm"
              >
                {copied ? <>Copied!</> : <>Copy link</>}
              </motion.div>
            </AnimatePresence>
          </button>
        </div>
      </section>
    </>
  );
}
