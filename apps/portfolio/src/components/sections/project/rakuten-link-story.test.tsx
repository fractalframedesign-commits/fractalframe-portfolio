// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import RakutenLinkStory from './rakuten-link-story';

afterEach(cleanup);

describe('RakutenLinkStory', () => {
  it('reads situation, iterations, decisions, system, demo, screens, then the outcome', () => {
    const { container } = render(<RakutenLinkStory />);

    // Section headings only; the demos have headings of their own
    expect(
      [...container.querySelectorAll('h2[id]')].map((h) => h.textContent),
    ).toEqual([
      'The situation',
      'Endless iterations',
      'What I decided, and why',
      'Design system',
      'Try it',
      'Screens',
      'What happened',
    ]);
  });

  it('explains each decision under its own heading', () => {
    render(<RakutenLinkStory />);

    const decisions = screen.getByRole('region', {
      name: 'What I decided, and why',
    });
    for (const name of [
      'Keep messaging as simple as possible',
      'One design system, so many teams ship one product',
    ]) {
      expect(
        within(decisions).getByRole('heading', { level: 3, name }),
      ).toBeTruthy();
    }
  });

  it('keeps screenshot slots out of the page outside development', () => {
    render(<RakutenLinkStory />);

    expect(screen.queryByText(/Add screenshot/)).toBeNull();
  });

  it('embeds the working phone and desktop demos', async () => {
    render(<RakutenLinkStory />);

    const tryIt = screen.getByRole('region', { name: 'Try it' });
    // The phone opens on the logo screen, then shows its tabs
    expect(
      await within(tryIt).findByRole(
        'tablist',
        { name: 'Rakuten Link' },
        { timeout: 2500 },
      ),
    ).toBeTruthy();
    expect(
      within(tryIt).getByRole('navigation', { name: 'Sections' }),
    ).toBeTruthy();
  });

  it('shows the foundation colours with their hex values', () => {
    render(<RakutenLinkStory />);

    const system = screen.getByRole('region', { name: 'Design system' });
    for (const hex of ['#FF008C', '#000033', '#3B3BA3']) {
      expect(within(system).getByText(hex)).toBeTruthy();
    }
  });

  it('shows the phone screens in their own section', () => {
    render(<RakutenLinkStory />);

    const screens = screen.getByRole('region', { name: 'Screens' });
    for (const name of ['Call screen', 'Keypad', 'Conversation list']) {
      expect(
        within(screens).getByRole('heading', { level: 3, name }),
      ).toBeTruthy();
    }
  });

  it('shows the design system parts in their own section', () => {
    render(<RakutenLinkStory />);

    const system = screen.getByRole('region', { name: 'Design system' });
    for (const name of [
      'Colours',
      'Type',
      'Icons',
      'Avatar and Link badge',
      'Chat states',
      'Dialogs',
    ]) {
      expect(
        within(system).getByRole('heading', { level: 3, name }),
      ).toBeTruthy();
    }
    expect(
      within(system).queryByRole('heading', { level: 3, name: 'Keypad' }),
    ).toBeNull();
  });
});
