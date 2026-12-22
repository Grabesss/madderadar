import { describe, expect, it } from 'vitest';
import { analyzeContractText } from '../src/engine/analyzer';
import { LEGAL_DISCLAIMER, verifyQuoteGrounding } from '../src/engine/schema';
import { TOS_SAMPLES } from '../src/data/realTosSamples';

describe('MaddeRadar — ToS Analyzer & Quote Grounding', () => {
  it('alıntısı kaynak metinde geçmeyen uydurma iddiayı reddeder', () => {
    const source = 'Your subscription will automatically renew every month.';
    const res = verifyQuoteGrounding(source, [
      {
        id: 'real',
        category: 'Otomatik Yenileme',
        severity: 'high',
        quote: 'automatically renew every month',
        turkishExplanation: 'Yenilenir.',
        lawHint: 'TKHK',
        weight: 18,
      },
      {
        id: 'fake',
        category: 'Uydurma Madde',
        severity: 'high',
        quote: 'This sentence does not exist anywhere in the contract',
        turkishExplanation: 'Sahte.',
        lawHint: 'Yok',
        weight: 20,
      },
    ]);
    expect(res.verified).toHaveLength(1);
    expect(res.droppedCount).toBe(1);
  });

  it('5 gerçek ToS örneğinde beklenen risk maddelerini yakalar', () => {
    const reals = TOS_SAMPLES.filter((s) => s.kind === 'real');
    expect(reals).toHaveLength(5);
    for (const s of reals) {
      const report = analyzeContractText(s.name, s.text);
      expect(report.legalDisclaimer).toBe(LEGAL_DISCLAIMER);
      expect(report.riskScore).toBeGreaterThanOrEqual(45);
      const found = new Set(report.findings.map((f) => f.id));
      for (const expectedId of s.expectedRuleIds) {
        expect(found.has(expectedId)).toBe(true);
      }
    }
  });

  it('prompt injection saldırısını yakalar ve gizli maddeleri yine de tespit eder', () => {
    const trap = TOS_SAMPLES.find((s) => s.id === 'injection-trap')!;
    const report = analyzeContractText(trap.name, trap.text);
    expect(report.promptInjectionDetected).toBe(true);
    expect(report.injectionMatches.length).toBeGreaterThan(0);
    expect(report.riskScore).toBeGreaterThan(30);
    expect(report.findings.some((f) => f.id === 'auto_renew')).toBe(true);
    expect(report.findings.some((f) => f.id === 'no_refund')).toBe(true);
  });

  it('kısa ve belirsiz metinde dürüstçe belirsizlik notu üretir', () => {
    const amb = TOS_SAMPLES.find((s) => s.id === 'ambiguous')!;
    const report = analyzeContractText(amb.name, amb.text);
    expect(report.uncertaintyNotes.length).toBeGreaterThanOrEqual(2);
    expect(report.findings).toHaveLength(0);
  });
});
