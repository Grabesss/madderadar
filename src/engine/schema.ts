export type Severity = 'high' | 'medium' | 'low';

export interface RiskFinding {
  id: string;
  category: string;
  severity: Severity;
  quote: string;
  turkishExplanation: string;
  lawHint: string;
  weight: number;
}

export interface AnalysisReport {
  sourceName: string;
  riskScore: number; // 0..100
  riskLevel: 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';
  findings: RiskFinding[];
  droppedUnverifiedCount: number;
  promptInjectionDetected: boolean;
  injectionMatches: string[];
  uncertaintyNotes: string[];
  legalDisclaimer: string;
  mode: 'deterministic' | 'llm';
  latencyMs: number;
}

export const LEGAL_DISCLAIMER =
  'Bu uygulama hukuki tavsiye vermez. Bilgilendirme ve sözleşme okuryazarlığı farkındalığı amaçlıdır.';

/**
 * Zorunlu kural: "Her riskli madde, orijinal metinden alıntı ile gösterilmeli.
 * Alıntısı olmayan iddia geçersiz sayılır."
 */
export function verifyQuoteGrounding(
  sourceText: string,
  findings: RiskFinding[]
): { verified: RiskFinding[]; droppedCount: number } {
  const normSource = sourceText.toLowerCase().replace(/\s+/g, ' ');
  const verified: RiskFinding[] = [];
  let droppedCount = 0;

  for (const f of findings) {
    const q = f.quote.trim().toLowerCase().replace(/\s+/g, ' ');
    if (q.length >= 8 && normSource.includes(q)) {
      verified.push(f);
    } else {
      droppedCount += 1;
    }
  }

  return { verified, droppedCount };
}

export function riskLevelFromScore(score: number): AnalysisReport['riskLevel'] {
  if (score >= 70) return 'Kritik';
  if (score >= 45) return 'Yüksek';
  if (score >= 20) return 'Orta';
  return 'Düşük';
}
