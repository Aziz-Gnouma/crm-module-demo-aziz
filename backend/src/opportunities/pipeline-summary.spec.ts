import {
  Opportunity,
  RecordStatus,
  PipelineStage,
  Prisma,
} from '../../generated/prisma/client';
import { buildPipelineSummary } from './pipeline-summary';

const NOW = new Date('2026-07-03T12:00:00.000Z');
const daysFromNow = (n: number): Date =>
  new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000);

let seq = 0;
function opp(
  amount: number,
  stage: PipelineStage,
  overrides: Partial<Pick<Opportunity, 'expectedCloseDate' | 'updatedAt'>> = {},
): Opportunity {
  seq += 1;
  return {
    id: `id-${seq}`,
    title: `Opp ${seq}`,
    amount: new Prisma.Decimal(amount),
    stage,
    status: RecordStatus.ACTIVE,
    expectedCloseDate: overrides.expectedCloseDate ?? daysFromNow(30),
    clientId: 'client-1',
    createdAt: daysFromNow(-1),
    updatedAt: overrides.updatedAt ?? daysFromNow(-1),
  };
}

describe('buildPipelineSummary', () => {
  it('agrège valeurs ouvertes, pondérées et WON en ignorant les terminales', () => {
    const summary = buildPipelineSummary(
      [
        opp(1000, PipelineStage.NEW),
        opp(1000, PipelineStage.NEGOTIATION),
        opp(5000, PipelineStage.WON),
        opp(2000, PipelineStage.LOST),
      ],
      NOW,
    );

    expect(summary.openCount).toBe(2);
    expect(summary.totalValue).toBe(2000);
    expect(summary.weightedValue).toBe(800);
    expect(summary.wonValue).toBe(5000);
  });

  it('compte les opportunités à risque (ouvertes uniquement)', () => {
    const summary = buildPipelineSummary(
      [
        opp(1000, PipelineStage.PROPOSAL, {
          expectedCloseDate: daysFromNow(-2),
        }),
        opp(2000, PipelineStage.QUALIFIED, { updatedAt: daysFromNow(-40) }),
        opp(3000, PipelineStage.NEW),
        opp(9000, PipelineStage.LOST, { expectedCloseDate: daysFromNow(-99) }),
      ],
      NOW,
    );

    expect(summary.atRiskCount).toBe(2);
    expect(summary.atRiskValue).toBe(3000);
  });

  it('renvoie toujours les 6 étapes, y compris celles à zéro', () => {
    const summary = buildPipelineSummary([opp(1000, PipelineStage.NEW)], NOW);

    expect(summary.byStage.map((s) => s.stage)).toEqual([
      PipelineStage.NEW,
      PipelineStage.QUALIFIED,
      PipelineStage.PROPOSAL,
      PipelineStage.NEGOTIATION,
      PipelineStage.WON,
      PipelineStage.LOST,
    ]);
    const qualified = summary.byStage.find(
      (s) => s.stage === PipelineStage.QUALIFIED,
    );
    expect(qualified).toEqual({
      stage: PipelineStage.QUALIFIED,
      count: 0,
      value: 0,
    });
  });

  it('gère un pipeline vide', () => {
    const summary = buildPipelineSummary([], NOW);
    expect(summary.openCount).toBe(0);
    expect(summary.totalValue).toBe(0);
    expect(summary.weightedValue).toBe(0);
    expect(summary.byStage).toHaveLength(6);
  });
});
