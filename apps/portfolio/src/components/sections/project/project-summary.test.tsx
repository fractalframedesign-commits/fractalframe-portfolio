// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import ProjectSummary from './project-summary';

afterEach(cleanup);

describe('ProjectSummary', () => {
  it('pairs each label with its text, in order', () => {
    render(
      <ProjectSummary
        items={[
          { label: 'Problem', text: 'Calls cost money.' },
          { label: 'My role', text: 'Lead designer.' },
        ]}
      />,
    );

    expect(
      [...document.querySelectorAll('dt')].map((dt) => dt.textContent),
    ).toEqual(['Problem', 'My role']);
    expect(screen.getByText('Calls cost money.').closest('dd')).toBeTruthy();
  });
});

describe('ProjectSummary details', () => {
  it('shows the quieter line under its headline when given', () => {
    render(
      <ProjectSummary
        items={[
          {
            label: 'Result',
            text: 'Strong adoption',
            detail: 'No tutorial needed.',
          },
        ]}
      />,
    );

    const dd = screen.getByText('Strong adoption').closest('dd');
    expect(dd?.textContent).toBe('Strong adoptionNo tutorial needed.');
  });
});
