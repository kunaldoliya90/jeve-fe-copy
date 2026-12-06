/** A small integrity review for the report's tests: one exception of each part. */

import type { IntegrityReview } from '../types';

export function integrity(overrides: Partial<IntegrityReview> = {}): IntegrityReview {
  return {
    observations: [
      {
        number: 1,
        theme: 'formulas',
        title: 'Formula inconsistencies and missing calculations',
        description: '1 formula differs from its column.',
        instances: 1,
        exceptions: 1,
        sheets: ['Data'],
        implication: 'A calculation that differs can change the figures.',
        severity: 'high',
      },
    ],
    exceptions: [
      {
        observation_no: 1,
        theme: 'formulas',
        category: 'formula_deviation',
        sheet: 'Data',
        cells: 'D10',
        instances: 1,
        field: 'Amount',
        description: 'Differs from the formula used in the rest of the column.',
        expected: '=B10*C10',
        actual: '=B10+C10 (in D10)',
        impact: 'The figure in D10 may be wrong.',
        impact_amount: null,
        severity: 'high',
        confidence: 'medium',
        finding_type: 'probable_error',
        action: 'Restore the column formula.',
      },
    ],
    reconciliation: [
      {
        source: 'Entry rebuilt from its inputs',
        sheet: 'Posting',
        cell: '',
        label: 'Amount posted, against the amount rebuilt',
        stated: '1000.00',
        recomputed: '900.00',
        difference: '100.00',
        agrees: false,
      },
    ],
    sheets: [
      {
        sheet: 'Data',
        hidden: false,
        rows: 31,
        columns: 5,
        formula_cells: 31,
        tables: 1,
        record_rows: 30,
        notes: [],
      },
    ],
    tests: [{ test: 'Formula consistency', ran: true, note: '' }],
    assessment: {
      observations: 1,
      exceptions: 1,
      instances: 1,
      by_severity: { high: 1 },
      by_finding_type: { probable_error: 1 },
      top_sheets: ['Data: 1 exception'],
      formula_inconsistencies: ['Data!D10'],
      hardcoded_overrides: [],
      reconciliation_differences: [],
      systematic: [],
      conclusion: 'The workbook shows integrity concerns.',
      priority_actions: ['Restore the column formula.'],
      limitations: ['The workbook is not recalculated.'],
    },
    formulas_inspected: true,
    ...overrides,
  };
}
