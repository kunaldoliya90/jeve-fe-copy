/**
 * The workbook integrity review: a forensic read of the workbook itself.
 *
 * Formula consistency, typed overrides, outliers, completeness, hidden content
 * and the reconciliations the review already carried. Unscored, and placed just
 * before the cost. Every figure and sentence is the engine's; this
 * component only lays them out, and the same review downloads as the
 * seven-sheet Excel_Anomaly_Review.xlsx.
 */

import { Download } from 'lucide-react';

import { Badge } from '@/components/ui';

import { integrityWorkbookUrl } from '../api/reviews.api';
import { formatAmount, formatVariance } from '../lib/excelFormat';
import type {
  IntegrityException,
  IntegrityFindingType,
  IntegrityReview,
  IntegritySeverity,
} from '../types';
import { Block, Section } from './Section';
import { TableShell, Td, Th, Tr } from './TableShell';

const ID = 'workbook-integrity';

const SEVERITY_TONE = {
  critical: 'danger',
  high: 'danger',
  medium: 'warning',
  low: 'neutral',
} as const satisfies Record<IntegritySeverity, string>;

const SEVERITY_LABEL: Record<IntegritySeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const TYPE_LABEL: Record<IntegrityFindingType, string> = {
  confirmed_error: 'Confirmed error',
  probable_error: 'Probable error',
  potential_anomaly: 'Potential anomaly',
};

interface WorkbookIntegrityProps {
  reviewId: string;
  integrity: IntegrityReview;
  index: number;
}

export function WorkbookIntegrity({ reviewId, integrity, index }: WorkbookIntegrityProps) {
  const { assessment } = integrity;
  return (
    <Section
      index={index}
      id={ID}
      title="Workbook integrity review"
      wash="primary"
      aside={
        <a
          href={integrityWorkbookUrl(reviewId)}
          className="inline-flex press items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline"
        >
          <Download aria-hidden="true" className="size-4" />
          Download Excel_Anomaly_Review.xlsx
        </a>
      }
    >
      <p className="mb-4 text-sm text-foreground">{assessment.conclusion}</p>

      <Block prefix={ID} letter="A" title="Executive summary">
        {integrity.observations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No integrity exception was found in this workbook.
          </p>
        ) : (
          <TableShell caption="Major observations" minWidth="min-w-[52rem]">
            <thead>
              <tr>
                <Th>No.</Th>
                <Th>Observation</Th>
                <Th>Description</Th>
                <Th className="text-right">Instances</Th>
                <Th>Worksheets</Th>
                <Th>Implication</Th>
                <Th>Severity</Th>
              </tr>
            </thead>
            <tbody>
              {integrity.observations.map((item) => (
                <Tr key={item.number}>
                  <Td className="font-mono">{item.number}</Td>
                  <Td className="font-medium text-foreground">{item.title}</Td>
                  <Td>{item.description}</Td>
                  <Td className="text-right tabular-nums">{item.instances.toLocaleString()}</Td>
                  <Td>{item.sheets.join(', ')}</Td>
                  <Td>{item.implication}</Td>
                  <Td>
                    <SeverityBadge severity={item.severity} />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </TableShell>
        )}
      </Block>

      {integrity.exceptions.length > 0 ? (
        <Block
          prefix={ID}
          letter="B"
          title="Detailed findings"
          note={`${integrity.exceptions.length.toLocaleString()} exceptions, each with its exact cells`}
          collapsible
        >
          <Annexure rows={integrity.exceptions} />
        </Block>
      ) : null}

      {integrity.reconciliation.length > 0 ? (
        <Block prefix={ID} letter="C" title="Reconciliation">
          <TableShell caption="Reconciliations carried from the review" minWidth="min-w-[44rem]">
            <thead>
              <tr>
                <Th>Source</Th>
                <Th>Where</Th>
                <Th>What is compared</Th>
                <Th className="text-right">Stated</Th>
                <Th className="text-right">Recomputed</Th>
                <Th className="text-right">Difference</Th>
                <Th>Agrees</Th>
              </tr>
            </thead>
            <tbody>
              {integrity.reconciliation.map((line, row) => (
                <Tr key={`${line.source}-${line.cell}-${row}`}>
                  <Td>{line.source}</Td>
                  <Td className="font-mono text-xs">
                    {[line.sheet, line.cell].filter(Boolean).join('!')}
                  </Td>
                  <Td>{line.label}</Td>
                  <Td className="text-right tabular-nums">{formatAmount(line.stated)}</Td>
                  <Td className="text-right tabular-nums">{formatAmount(line.recomputed)}</Td>
                  <Td className="text-right tabular-nums">{formatVariance(line.difference)}</Td>
                  <Td>{line.agrees === null ? 'Not compared' : line.agrees ? 'Yes' : 'No'}</Td>
                </Tr>
              ))}
            </tbody>
          </TableShell>
        </Block>
      ) : null}

      <Block prefix={ID} letter="D" title="Overall assessment">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[14rem_1fr]">
          <Fact label="Findings by severity">
            {countLine(assessment.by_severity, SEVERITY_LABEL)}
          </Fact>
          <Fact label="Findings by type">{countLine(assessment.by_finding_type, TYPE_LABEL)}</Fact>
          <Fact label="Sheets with most issues">{assessment.top_sheets}</Fact>
          <Fact label="Formula inconsistencies">{assessment.formula_inconsistencies}</Fact>
          <Fact label="Potential hardcoded overrides">{assessment.hardcoded_overrides}</Fact>
          <Fact label="Reconciliation differences">{assessment.reconciliation_differences}</Fact>
          <Fact label="Systematic or isolated">{assessment.systematic}</Fact>
          <Fact label="Priority actions">{assessment.priority_actions}</Fact>
        </dl>
      </Block>

      <Block
        prefix={ID}
        letter="E"
        title="Review coverage and limitations"
        note="What was tested, on which sheets, and what was not"
        collapsible
      >
        <TableShell caption="Sheets covered" minWidth="min-w-[40rem]">
          <thead>
            <tr>
              <Th>Worksheet</Th>
              <Th className="text-right">Rows</Th>
              <Th className="text-right">Formula cells</Th>
              <Th className="text-right">Record rows tested</Th>
              <Th>Notes</Th>
            </tr>
          </thead>
          <tbody>
            {integrity.sheets.map((sheet) => (
              <Tr key={sheet.sheet}>
                <Td className="font-medium text-foreground">
                  {sheet.sheet}
                  {sheet.hidden ? ' (hidden)' : ''}
                </Td>
                <Td className="text-right tabular-nums">{sheet.rows.toLocaleString()}</Td>
                <Td className="text-right tabular-nums">
                  {sheet.formula_cells === null
                    ? 'Not readable'
                    : sheet.formula_cells.toLocaleString()}
                </Td>
                <Td className="text-right tabular-nums">{sheet.record_rows.toLocaleString()}</Td>
                <Td>{sheet.notes.join('; ')}</Td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
        <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
          {integrity.tests.map((test) => (
            <li key={test.test}>
              <span className="font-medium text-foreground">{test.test}:</span>{' '}
              {test.ran ? 'ran' : 'not run'}
              {test.note ? `, ${test.note}` : ''}
            </li>
          ))}
        </ul>
        <h4 className="mt-4 text-sm font-semibold text-foreground">Limitations</h4>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {assessment.limitations.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Block>
    </Section>
  );
}

function Annexure({ rows }: { rows: IntegrityException[] }) {
  return (
    <TableShell caption="Detailed findings" minWidth="min-w-[72rem]">
      <thead>
        <tr>
          <Th>Obs.</Th>
          <Th>Worksheet</Th>
          <Th>Cells</Th>
          <Th>Field</Th>
          <Th>Description</Th>
          <Th>Expected</Th>
          <Th>Actual</Th>
          <Th>Impact</Th>
          <Th>Severity</Th>
          <Th>Type</Th>
          <Th>Action</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, position) => (
          <Tr key={`${row.observation_no}-${row.sheet}-${row.cells}-${position}`}>
            <Td className="font-mono">{row.observation_no}</Td>
            <Td>{row.sheet}</Td>
            <Td className="max-w-[12rem] font-mono text-xs break-words">
              {/* A systematic finding lists hundreds of cells; scroll them rather
                  than stretch the row. The download carries the full list too. */}
              <div className="max-h-28 overflow-y-auto">{row.cells}</div>
            </Td>
            <Td>{row.field}</Td>
            <Td>{row.description}</Td>
            <Td className="font-mono text-xs break-words">{row.expected}</Td>
            <Td className="font-mono text-xs break-words">{row.actual}</Td>
            <Td>
              {row.impact}
              {row.impact_amount ? (
                <span className="block tabular-nums">{formatAmount(row.impact_amount)}</span>
              ) : null}
            </Td>
            <Td>
              <SeverityBadge severity={row.severity} />
            </Td>
            <Td>
              {TYPE_LABEL[row.finding_type]}
              <span className="block text-xs">{row.confidence} confidence</span>
            </Td>
            <Td>{row.action}</Td>
          </Tr>
        ))}
      </tbody>
    </TableShell>
  );
}

function SeverityBadge({ severity }: { severity: IntegritySeverity }) {
  return (
    <Badge tone={SEVERITY_TONE[severity]} variant="soft" size="sm">
      {SEVERITY_LABEL[severity]}
    </Badge>
  );
}

function Fact({ label, children }: { label: string; children: string | string[] }) {
  const lines = Array.isArray(children) ? children : [children];
  return (
    <>
      <dt className="font-medium text-foreground">{label}</dt>
      <dd className="text-muted-foreground">
        {lines.filter(Boolean).length === 0
          ? 'None'
          : lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
      </dd>
    </>
  );
}

function countLine<K extends string>(
  counts: Partial<Record<K, number>>,
  labels: Record<K, string>,
): string {
  return (Object.keys(labels) as K[])
    .filter((key) => counts[key])
    .map((key) => `${labels[key]}: ${counts[key]}`)
    .join(', ');
}
