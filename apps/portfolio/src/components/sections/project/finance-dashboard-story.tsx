import '@/components/project-demos/finance-dashboard/theme.css';

import Link from 'next/link';

import { BudgetUsedCard } from '@/components/project-demos/finance-dashboard/BudgetUsedCard';
import { FinanceDashboard } from '@/components/project-demos/finance-dashboard/FinanceDashboard';
import { FinanceWidgets } from '@/components/project-demos/finance-dashboard/FinanceWidgets';
import { SpendingBreakdownCard } from '@/components/project-demos/finance-dashboard/SpendingBreakdownCard';
import FreezeCard from '@/components/project-demos/finance-dashboard/stage/freeze-card';
import PaydayStage from '@/components/project-demos/finance-dashboard/stage/payday-stage';
import SpendScrub from '@/components/project-demos/finance-dashboard/stage/spend-scrub';
import WatchlistReorder from '@/components/project-demos/finance-dashboard/stage/watchlist-reorder';
import { WeeklySpendingCard } from '@/components/project-demos/finance-dashboard/WeeklySpendingCard';
import { cn } from '@/lib/utils';

import FinanceDashboardInUse from './finance-dashboard-in-use';
import ScreenshotSlot from './screenshot-slot';

/** The case study's words, in reading order. Slots name the screenshots still to add.
    A self-initiated concept: every claim below is true of the demo itself. */
const STORY = {
  situation: {
    title: 'The brief',
    body: 'Picture a finance app that grew one widget at a time, each from a different team. Every widget works, but side by side they look like strangers: different corners, spacing, colours and number styles.',
    challenge:
      'The brief I set myself: turn 14 of them into one family, without making them identical.',
  },
  decisions: {
    title: 'What I decided, and why',
    shell: {
      title: 'One tile shell for every widget',
      body: 'Every widget sits in the same tile: the same 28px corners, the same 20px padding, the same label at the top and the figure below it. What changes is only what is inside. That one rule does most of the work. The three cards below show savings, a budget and spending, and they still read as one family.',
    },
    tones: {
      title: 'Three tones, not a rainbow',
      body: 'Most tiles are plain. Violet and rose are kept for the few that should catch your eye first, such as a budget nearly used up. With only three tones, colour means something again instead of decorating every card differently.',
      slot: {
        label: 'tile anatomy',
        hint: 'The tile in Figma with its corners, padding and label marked, plus the plain, violet and rose variants.',
      },
    },
    numbers: {
      title: 'One way to show money',
      body: 'Every amount uses the same style: a small uppercase label, then the figure, always with its currency. Once you have read one card, you can read all fourteen.',
    },
  },
  demo: {
    title: 'Try it',
    body: 'All 14 widgets as one dashboard. The grid goes from four columns to two to one on smaller screens, and every widget still works on its own.',
  },
  more: {
    title: 'More widgets',
    body: 'Twelve bigger widgets in the same family: balance, activity, cards, limits, bills, invoices, payouts, currency, loans and tax. Every one is live, so try the sliders, switches and buttons.',
  },
  thinking: {
    title: 'The thinking behind it',
    body: 'I wrote about why the best dashboards are recognised at a glance, not read line by line.',
    link: {
      label: 'Read “Stop making users read your dashboard”',
      href: '/articles/stop-making-users-read-your-dashboard',
    },
  },
};

/** The dashboard's own palette (light or dark with the site), scoped to the demo only */
const Demo = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    data-project="finance"
    data-preview="finance"
    className={cn('bg-background bg-(image:--canvas) text-foreground overflow-hidden rounded-3xl', className)}
  >
    {children}
  </div>
);

const Prose = ({
  id,
  title,
  level = 2,
  children,
}: {
  id?: string;
  title: string;
  level?: 2 | 3;
  children: React.ReactNode;
}) => {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <div className="container">
      <div className="mx-auto max-w-2xl space-y-5">
        <Heading id={id} className={level === 2 ? 'text-2xl' : 'text-xl'}>
          {title}
        </Heading>
        {children}
      </div>
    </div>
  );
};

const Body = ({ children }: { children: React.ReactNode }) => (
  <p className="text-muted-foreground text-lg leading-relaxed">{children}</p>
);

/** Finance Dashboard's page body: the brief, decisions with live cards, the demo, then the thinking */
export default function FinanceDashboardStory() {
  return (
    // Text keeps the narrow reading column; every picture and demo uses the one wide width
    <div className="space-y-24 pb-24">
      <section aria-labelledby="situation" className="space-y-8">
        <Prose id="situation" title={STORY.situation.title}>
          <Body>{STORY.situation.body}</Body>
          <p className="text-foreground text-xl leading-snug text-balance">
            {STORY.situation.challenge}
          </p>
        </Prose>
        {/* The family in use: on a phone, and passing by */}
        <FinanceDashboardInUse />
      </section>

      <section aria-labelledby="decisions" className="space-y-8">
        <Prose id="decisions" title={STORY.decisions.title}>
          <div className="space-y-4 pt-3">
            <h3 className="text-foreground text-xl">
              {STORY.decisions.shell.title}
            </h3>
            <Body>{STORY.decisions.shell.body}</Body>
          </div>
        </Prose>
        <div className="bigger-container">
          <Demo className="grid gap-4 p-4 md:grid-cols-3 md:p-6">
            <WeeklySpendingCard />
            <BudgetUsedCard />
            <SpendingBreakdownCard />
          </Demo>
        </div>

        <div className="pt-8">
          <Prose title={STORY.decisions.tones.title} level={3}>
            <Body>{STORY.decisions.tones.body}</Body>
          </Prose>
        </div>
        <div className="bigger-container">
          <ScreenshotSlot {...STORY.decisions.tones.slot} />
        </div>

        <div className="pt-8">
          <Prose title={STORY.decisions.numbers.title} level={3}>
            <Body>{STORY.decisions.numbers.body}</Body>
          </Prose>
        </div>
      </section>

      <section aria-labelledby="try-it" className="space-y-8">
        <Prose id="try-it" title={STORY.demo.title}>
          <Body>{STORY.demo.body}</Body>
        </Prose>
        <div className="bigger-container">
          {/* No backdrop here: the cards sit straight on the page */}
          <Demo className="overflow-visible rounded-none bg-transparent bg-none">
            <FinanceDashboard />
          </Demo>
        </div>
      </section>

      <section aria-labelledby="more" className="space-y-8">
        <Prose id="more" title={STORY.more.title}>
          <Body>{STORY.more.body}</Body>
        </Prose>
        <div className="bigger-container space-y-6">
          {/* A payout, told in motion: the widgets' story before the widgets themselves */}
          <Demo>
            <PaydayStage />
          </Demo>
          {/* Three smaller moments: read a chart, freeze a card, reorder a list */}
          <ul className="grid gap-6 md:grid-cols-3">
            <li>
              <Demo>
                <SpendScrub />
              </Demo>
            </li>
            <li>
              <Demo>
                <FreezeCard />
              </Demo>
            </li>
            <li>
              <Demo>
                <WatchlistReorder />
              </Demo>
            </li>
          </ul>
          <Demo className="overflow-visible rounded-none bg-transparent bg-none">
            <FinanceWidgets />
          </Demo>
        </div>
      </section>

      <section aria-labelledby="thinking">
        <Prose id="thinking" title={STORY.thinking.title}>
          <Body>{STORY.thinking.body}</Body>
          <Link
            href={STORY.thinking.link.href}
            className="link-underline text-success-text text-lg"
          >
            {STORY.thinking.link.label}
          </Link>
        </Prose>
      </section>
    </div>
  );
}
