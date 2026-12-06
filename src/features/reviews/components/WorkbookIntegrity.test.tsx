import { describe, expect, it } from 'vitest';

import { renderWithProviders, screen, within } from '@/testing/test-utils';

import { integrity } from './integrity.fixture';
import { WorkbookIntegrity } from './WorkbookIntegrity';

describe('WorkbookIntegrity', () => {
  it('leads with the conclusion and links the Excel download', () => {
    renderWithProviders(<WorkbookIntegrity reviewId="rev_1" integrity={integrity()} index={6} />);

    const section = screen.getByRole('region', { name: /^6 Workbook integrity review/ });
    expect(within(section).getByText('The workbook shows integrity concerns.')).toBeInTheDocument();
    expect(
      within(section).getByRole('link', { name: /Excel_Anomaly_Review\.xlsx/ }),
    ).toHaveAttribute('href', expect.stringMatching(/\/rev_1\/integrity\/workbook\/$/));
  });

  it('names the exact cell of every exception in the annexure', () => {
    renderWithProviders(<WorkbookIntegrity reviewId="rev_1" integrity={integrity()} index={6} />);

    const annexure = screen.getByRole('table', { name: 'Detailed findings' });
    expect(within(annexure).getByText('D10')).toBeInTheDocument();
    expect(within(annexure).getByText('=B10+C10 (in D10)')).toBeInTheDocument();
  });

  it('says so plainly when nothing was found', () => {
    renderWithProviders(
      <WorkbookIntegrity
        reviewId="rev_1"
        integrity={integrity({ observations: [], exceptions: [], reconciliation: [] })}
        index={6}
      />,
    );

    expect(screen.getByText(/No integrity exception was found/)).toBeInTheDocument();
    expect(screen.queryByRole('table', { name: 'Detailed findings' })).toBeNull();
  });
});
