import { PipelineStage } from '../../../generated/prisma/client';
import { computeRiskReasons, isOpen } from './opportunity-risk';

const NOW = new Date('2026-07-03T12:00:00.000Z');
const daysFromNow = (n: number): Date =>
  new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000);

describe('computeRiskReasons', () => {
  it('ne signale rien pour une opportunité saine (future + récente)', () => {
    const reasons = computeRiskReasons(
      {
        stage: PipelineStage.PROPOSAL,
        expectedCloseDate: daysFromNow(10),
        updatedAt: daysFromNow(-1),
      },
      NOW,
    );
    expect(reasons).toEqual([]);
  });

  it('détecte OVERDUE quand la date de signature est passée', () => {
    const reasons = computeRiskReasons(
      {
        stage: PipelineStage.NEGOTIATION,
        expectedCloseDate: daysFromNow(-1),
        updatedAt: daysFromNow(-1),
      },
      NOW,
    );
    expect(reasons).toEqual(['OVERDUE']);
  });

  it('détecte STALE au-delà de 30 jours sans mise à jour', () => {
    const reasons = computeRiskReasons(
      {
        stage: PipelineStage.QUALIFIED,
        expectedCloseDate: daysFromNow(20),
        updatedAt: daysFromNow(-31),
      },
      NOW,
    );
    expect(reasons).toEqual(['STALE']);
  });

  it('cumule OVERDUE et STALE', () => {
    const reasons = computeRiskReasons(
      {
        stage: PipelineStage.PROPOSAL,
        expectedCloseDate: daysFromNow(-5),
        updatedAt: daysFromNow(-40),
      },
      NOW,
    );
    expect(reasons).toEqual(['OVERDUE', 'STALE']);
  });

  it('ne signale jamais une opportunité terminale (WON/LOST)', () => {
    for (const stage of [PipelineStage.WON, PipelineStage.LOST]) {
      const reasons = computeRiskReasons(
        {
          stage,
          expectedCloseDate: daysFromNow(-100),
          updatedAt: daysFromNow(-100),
        },
        NOW,
      );
      expect(reasons).toEqual([]);
    }
  });

  it('considère le jour même comme non en retard (borne stricte)', () => {
    const reasons = computeRiskReasons(
      {
        stage: PipelineStage.NEW,
        expectedCloseDate: NOW,
        updatedAt: NOW,
      },
      NOW,
    );
    expect(reasons).toEqual([]);
  });

  it('gère la frontière de jour sur une date pure (minuit UTC)', () => {
    const dateOnly = (y: number, m: number, d: number): Date =>
      new Date(Date.UTC(y, m, d));
    const today = dateOnly(2026, 6, 3);

    const hier = computeRiskReasons(
      {
        stage: PipelineStage.NEW,
        expectedCloseDate: dateOnly(2026, 6, 2),
        updatedAt: NOW,
      },
      today,
    );
    expect(hier).toEqual(['OVERDUE']);

    const aujourdhui = computeRiskReasons(
      {
        stage: PipelineStage.NEW,
        expectedCloseDate: dateOnly(2026, 6, 3),
        updatedAt: NOW,
      },
      today,
    );
    expect(aujourdhui).toEqual([]);
  });
});

describe('isOpen', () => {
  it('classe correctement étapes ouvertes et terminales', () => {
    expect(isOpen(PipelineStage.NEW)).toBe(true);
    expect(isOpen(PipelineStage.NEGOTIATION)).toBe(true);
    expect(isOpen(PipelineStage.WON)).toBe(false);
    expect(isOpen(PipelineStage.LOST)).toBe(false);
  });
});
