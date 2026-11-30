import type { Metadata } from 'next';

import About from '@/components/sections/about';
import AboutCta from '@/components/sections/about-cta';
import { StackGrid } from '@/components/stack-grid';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Product Design Director and Design Engineer with 18+ years of experience building products that are as clear to use as they are to look at.',
};

const MY_STACK = [
  'typescript',
  'nextjs',
  'figma',
  'framer',
  'miro',
  'rive',
  'lottie',
  'nodejs',
  'tailwind',
];

export default async function AboutPage() {
  return (
    <>
      <About />
      <StackGrid stack={MY_STACK} />
      <AboutCta />
    </>
  );
}
