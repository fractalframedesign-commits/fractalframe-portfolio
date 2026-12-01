import rehypeShiki from '@shikijs/rehype';
import { MDXComponents } from 'mdx/types';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { compileMDX } from 'next-mdx-remote/rsc';
import { ComponentPropsWithoutRef, isValidElement } from 'react';

import * as DetailsArticleDemos from '@/components/article-demos/details-article';
import * as FractalArticleDemos from '@/components/article-demos/fractal-article';
import { Pre } from '@/components/mdx/code-block';
import { ArticleHero } from '@/components/sections/article';
import { ArticlesList } from '@/components/sections/latest-writing';
import {
  getAllArticles,
  getArticleBySlug,
  getArticleSlugs,
} from '@/lib/articles';
import { getSiteUrl } from '@/lib/site';
import { ArticleFrontmatter } from '@/lib/types';
import { cn } from '@/lib/utils';

function MdxImage({ src, alt }: ComponentPropsWithoutRef<'img'>) {
  return (
    <div className="not-prose bigger-container">
      <figure className="space-y-3">
        <div className="bg-muted relative aspect-video overflow-hidden rounded-3xl">
          <Image src={String(src ?? '')} alt={alt ?? ''} fill className="object-cover" />
        </div>
        {alt && (
          <figcaption className="text-muted-foreground text-center text-sm">
            {alt}
          </figcaption>
        )}
      </figure>
    </div>
  );
}

function H2({ children, className, ...props }: ComponentPropsWithoutRef<'h2'>) {
  return (
    <div className="container">
      <h2 className={cn('max-w-2xl', className)} {...props}>
        {children}
      </h2>
    </div>
  );
}

function H3({ children, className, ...props }: ComponentPropsWithoutRef<'h3'>) {
  return (
    <div className="container">
      <h3 className={cn('max-w-2xl', className)} {...props}>
        {children}
      </h3>
    </div>
  );
}

function P({ children, className, ...props }: ComponentPropsWithoutRef<'p'>) {
  // MDX wraps standalone images in a paragraph; MdxImage renders a div,
  // which is invalid inside <p> and breaks hydration — unwrap it instead
  if (isValidElement(children) && children.type === MdxImage) {
    return children;
  }
  return (
    <div className="container">
      <p className={cn('max-w-2xl', className)} {...props}>
        {children}
      </p>
    </div>
  );
}

function Lead({ children }: { children: React.ReactNode }) {
  return (
    <div className="container">
      <p className="lead text-muted-foreground max-w-2xl">{children}</p>
    </div>
  );
}

function Ul({ children, className, ...props }: ComponentPropsWithoutRef<'ul'>) {
  return (
    <div className="container">
      <ul className={cn('max-w-2xl', className)} {...props}>
        {children}
      </ul>
    </div>
  );
}

function Ol({ children, className, ...props }: ComponentPropsWithoutRef<'ol'>) {
  return (
    <div className="container">
      <ol className={cn('max-w-2xl', className)} {...props}>
        {children}
      </ol>
    </div>
  );
}

function Blockquote({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<'blockquote'>) {
  return (
    <div className="container">
      {/* Paragraphs inside bring their own container; drop its side padding here */}
      <blockquote className={cn('max-w-2xl *:px-0', className)} {...props}>
        {children}
      </blockquote>
    </div>
  );
}

const mdxComponents: MDXComponents = {
  pre: Pre,
  img: MdxImage as MDXComponents['img'],
  h2: H2,
  h3: H3,
  p: P,
  ul: Ul,
  ol: Ol,
  blockquote: Blockquote,
  Lead,
  ...DetailsArticleDemos,
  ...FractalArticleDemos,
};

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

const AUTHOR_NAME = 'Kiran Pingle';

/** Structured data (schema.org Article) that search engines and importers read */
function articleJsonLd(slug: string, frontmatter: ArticleFrontmatter) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/articles/${slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: frontmatter.title,
    description: frontmatter.description,
    datePublished: frontmatter.date,
    dateModified: frontmatter.date,
    image: frontmatter.image ? [`${siteUrl}${frontmatter.image}`] : undefined,
    author: { '@type': 'Person', name: AUTHOR_NAME, url: siteUrl },
    publisher: { '@type': 'Person', name: AUTHOR_NAME, url: siteUrl },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {};
  }

  const { title, description, date, image } = article.frontmatter;

  return {
    title,
    description,
    authors: [{ name: AUTHOR_NAME }],
    // This page is the original, wherever else the article is republished
    alternates: { canonical: `/articles/${slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: date,
      authors: [AUTHOR_NAME],
      url: `/articles/${slug}`,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getArticleBySlug(slug),
    getAllArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const otherArticles = allArticles.filter((a) => a.slug !== slug);

  const { content } = await compileMDX<ArticleFrontmatter>({
    source: article.content,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        rehypePlugins: [
          [
            rehypeShiki,
            {
              themes: {
                light: 'github-light',
                dark: 'github-dark',
              },
              defaultColor: false,
            },
          ],
        ],
      },
    },
    components: mdxComponents,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Escaping "<" stops a title or description from closing the script tag
          __html: JSON.stringify(
            articleJsonLd(slug, article.frontmatter),
          ).replace(/</g, '\\u003c'),
        }}
      />
      <article className="section-padding relative pt-0!">
        <ArticleHero
          title={article.frontmatter.title}
          date={article.frontmatter.date}
          description={article.frontmatter.description}
        />
        <div className="prose prose-lg prose-neutral dark:prose-invert prose-a:link-underline prose-a:no-underline prose-lead:text-muted-foreground prose-li:marker:text-foreground prose-h2:text-2xl prose-h2:font-display prose-h2:font-weight-display prose-h2:mt-14 prose-h2:mb-0 prose-h2:text-wrap-balance prose-h3:text-xl prose-h3:font-display prose-p:font-serif prose-p:font-normal prose-p:text-foreground prose-p:text-lg md:prose-p:text-xl prose-p:leading-[1.58] prose-p:tracking-[-0.003em] prose-p:mt-0 prose-p:text-wrap-pretty prose-li:font-serif prose-li:font-normal prose-li:text-foreground prose-li:text-lg md:prose-li:text-xl prose-li:leading-[1.58] prose-blockquote:font-serif prose-blockquote:not-italic prose-blockquote:font-normal prose-blockquote:text-xl max-w-none space-y-8">
          {content}
        </div>
      </article>
      {otherArticles.length > 0 && (
        <ArticlesList
          articles={otherArticles}
          showHeader
          headerTitle="Related stories"
          showReadAllLink={false}
          containerSize="standard"
        />
      )}
    </>
  );
}
