// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import FinanceDashboardStory from './finance-dashboard-story';

afterEach(cleanup);

describe('FinanceDashboardStory', () => {
  it('reads the brief, decisions, the demo, more widgets, then the thinking', () => {
    const { container } = render(<FinanceDashboardStory />);

    expect(
      [...container.querySelectorAll('h2[id]')].map((h) => h.textContent),
    ).toEqual([
      'The brief',
      'What I decided, and why',
      'Try it',
      'More widgets',
      'The thinking behind it',
    ]);
  });

  it('embeds the live dashboard in its own palette', () => {
    render(<FinanceDashboardStory />);

    const demo = screen
      .getByRole('region', { name: 'Try it' })
      .querySelector('[data-preview="finance"]');
    expect(demo?.getAttribute('data-project')).toBe('finance');
  });

  it('links to the article behind the thinking', () => {
    render(<FinanceDashboardStory />);

    const thinking = screen.getByRole('region', {
      name: 'The thinking behind it',
    });
    expect(within(thinking).getByRole('link').getAttribute('href')).toBe(
      '/articles/stop-making-users-read-your-dashboard',
    );
  });
});
