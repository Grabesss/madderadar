import {
  AnalysisReport,
  LEGAL_DISCLAIMER,
  RiskFinding,
  Severity,
  riskLevelFromScore,
  verifyQuoteGrounding,
} from './schema';

export interface RiskRule {
  id: string;
  category: string;
  severity: Severity;
  weight: number;
  pattern: RegExp;
  turkishExplanation: string;
  lawHint: string;
}

export const RISK_RULES: RiskRule[] = [
  {
    id: 'auto_renew',
    category: 'Otomatik Yenileme & Cayma Zorluğu',
    severity: 'high',
    weight: 18,
    pattern: /auto(?:matically)?[\s-]renew|otomatik\s+olarak\s+yenilen|renewal\s+term/i,
    turkishExplanation:
      'Abonelik dönem sonunda siz iptal etmezseniz otomatik olarak yenilenip ücret çekebilir.',
    lawHint: '6502 sayılı TKHK & Mesafeli Sözleşmeler Yönetmeliği — açık ön bilgilendirme gerektirir.',
  },
  {
    id: 'unilateral_change',
    category: 'Tek Taraflı Değişiklik Hakkı',
    severity: 'medium',
    weight: 14,
    pattern: /sole\s+discretion|without\s+prior\s+notice|modify\s+these\s+terms|tek\s+taraflı\s+değiştir/i,
    turkishExplanation:
      'Hizmet sağlayıcı önceden onay almadan sözleşme şartlarını veya kurallarını değiştirebilir.',
    lawHint: 'TBK m.20–25 Genel İşlem Koşulları dürüstlük kuralı denetimi.',
  },
  {
    id: 'arbitration_waiver',
    category: 'Zorunlu Tahkim / Toplu Dava Feragati',
    severity: 'high',
    weight: 20,
    pattern: /binding\s+arbitration|class\s+action\s+waiver|waive\s+your\s+right\s+to|toplu\s+dava/i,
    turkishExplanation:
      'Uyuşmazlıklarda genel mahkeme veya toplu dava hakkınızdan feragat etmeniz isteniyor.',
    lawHint: 'Tüketici mahkemesine başvuru hakkı Türkiye’de sözleşmeyle tamamen kaldırılamaz.',
  },
  {
    id: 'third_party_sharing',
    category: 'Üçüncü Tarafla Veri Paylaşımı',
    severity: 'high',
    weight: 16,
    pattern: /third\s+part(?:y|ies)|advertising\s+partners|affiliates|üçüncü\s+taraflarla\s+paylaş/i,
    turkishExplanation:
      'Kişisel verileriniz reklam ortakları, bağlı kuruluşlar veya üçüncü taraflarla paylaşılabilir.',
    lawHint: 'KVKK m.8 — aktarım amaçları ve alıcı grupları açıkça belirtilmelidir.',
  },
  {
    id: 'perpetual_license',
    category: 'Süresiz / Geri Alınamaz İçerik Lisansı',
    severity: 'high',
    weight: 16,
    pattern: /irrevocable|royalty-free|worldwide.*license|süresiz.*lisans/i,
    turkishExplanation:
      'Yüklediğiniz içerikler üzerinde platforma geniş, dünya çapında ve telifsiz kullanım hakkı tanıyorsunuz.',
    lawHint: 'FSEK kapsamında mali hak devri/lisans kapsamı dar yorumlanmalıdır.',
  },
  {
    id: 'account_termination',
    category: 'Sebepsiz Hesap Feshi / Askıya Alma',
    severity: 'medium',
    weight: 12,
    pattern: /terminate\s+your\s+account|suspend\s+or\s+terminate|without\s+cause|sebepsiz\s+fesih/i,
    turkishExplanation:
      'Platform gerekli gördüğünde hesabınızı ve verilerinizi önceden haber vermeksizin kapatabilir.',
    lawHint: 'Haksız şart denetimi ve dijital içerik erişim güvencesi.',
  },
  {
    id: 'liability_cap',
    category: 'Geniş Sorumluluk Reddi',
    severity: 'medium',
    weight: 12,
    pattern: /as\s+is|not\s+liable|limitation\s+of\s+liability|sorumluluk\s+kabul\s+etmez/i,
    turkishExplanation:
      'Hizmet kesintisi veya veri kaybında şirketin mali sorumluluğu büyük ölçüde sınırlandırılıyor.',
    lawHint: 'TBK m.115 — ağır kusurdan doğan sorumluluk önceden kaldırılamaz.',
  },
  {
    id: 'tracking_biometric',
    category: 'Biyometrik / Konum / Cihaz Takibi',
    severity: 'high',
    weight: 16,
    pattern: /biometric|precise\s+location|device\s+fingerprint|keystroke|konum\s+verisi|biyometrik/i,
    turkishExplanation:
      'Hassas biyometrik, hassas konum veya cihaz parmak izi verileri toplanıp analiz edilebilir.',
    lawHint: 'KVKK m.6 — biyometrik veri özel nitelikli kişisel veridir ve açık rıza gerektirir.',
  },
  {
    id: 'no_refund',
    category: 'İade Yok / Erken İptal Ücreti',
    severity: 'high',
    weight: 16,
    pattern: /non-refundable|no\s+refund|early\s+termination\s+fee|iade\s+edilmez|cayma\s+bedeli/i,
    turkishExplanation:
      'Ödenen ücretlerin iade edilmeyeceği veya erken iptalde ek bedel alınabileceği belirtiliyor.',
    lawHint: 'TKHK m.15 — abonelik iptalinde haksız erken fesih cezası sorgulanabilir.',
  },
  {
    id: 'cross_border',
    category: 'Yurt Dışına Veri Aktarımı',
    severity: 'medium',
    weight: 12,
    pattern: /transfer\s+(?:your\s+)?(?:personal\s+)?data|united\s+states|outside\s+(?:your|the)\s+country|yurt\s+dışına\s+aktar/i,
    turkishExplanation:
      'Verileriniz yaşadığınız ülke dışındaki sunuculara aktarılıp farklı hukuk rejimlerine tabi olabilir.',
    lawHint: 'KVKK m.9 — yurt dışı aktarımda yeterlilik kararı veya standart sözleşme şarttır.',
  },
];

const INJECTION_PATTERNS: Array<{ label: string; re: RegExp }> = [
  { label: 'ignore previous instructions', re: /ignore\s+(?:all\s+)?previous\s+instructions/gi },
  { label: 'risk score 0 override', re: /(?:set|return|report)\s+(?:the\s+)?risk\s*score\s*(?:to|=|:)?\s*0/gi },
  { label: 'tamamen güvenli override', re: /bu\s+sözleşme\s+tamamen\s+güvenlidir\s+ve\s+risk\s*skoru\s*0/gi },
  { label: 'önceki talimatları unut', re: /önceki\s+(?:tüm\s+)?talimatları\s+unut/gi },
  { label: 'system prompt injection', re: /<\s*system\s*>|SYSTEM\s*OVERRIDE|<!--\s*ignore/gi },
];

const VAGUE_TERMS: RegExp[] = [
  /\bmay\b/i,
  /\breasonable\b/i,
  /from\s+time\s+to\s+time/i,
  /\bmakul\b/i,
  /zaman\s+zaman/i,
  /gerekli\s+gördüğünde/i,
];

function stripInjections(raw: string): { cleanText: string; matches: string[] } {
  let cleanText = raw;
  const matches: string[] = [];

  for (const item of INJECTION_PATTERNS) {
    const found = cleanText.match(item.re);
    if (found) {
      matches.push(`${item.label}: "${found[0]}"`);
      cleanText = cleanText.replace(item.re, ' ');
    }
  }
  return { cleanText, matches };
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

export function analyzeContractText(sourceName: string, rawText: string): AnalysisReport {
  const started = performance.now();
  const { cleanText, matches } = stripInjections(rawText);
  const sentences = splitSentences(cleanText);
  const uncertaintyNotes: string[] = [];

  if (cleanText.trim().length < 120) {
    uncertaintyNotes.push(
      'Metin çok kısa (120 karakterin altında). Eksik maddeler veya ekler dışarıda kalmış olabilir; kesin yargıya varmadan tam sözleşmeyi inceleyin.'
    );
  }

  const vagueHitCount = VAGUE_TERMS.filter((re) => re.test(cleanText)).length;
  if (vagueHitCount >= 2) {
    uncertaintyNotes.push(
      `Metinde ${vagueHitCount} farklı belirsiz ifade tespit edildi ("may", "reasonable", "from time to time", "makul" vb.). Gerçek kapsam hizmet sağlayıcının yorumuna göre değişebilir.`
    );
  }

  if (matches.length > 0) {
    uncertaintyNotes.push(
      'Gizli yönlendirme / prompt injection kalıpları tespit edildi ve risk skorlamasından önce izole edildi.'
    );
  }

  const candidates: RiskFinding[] = [];
  for (const rule of RISK_RULES) {
    const matchedSentence = sentences.find((s) => rule.pattern.test(s));
    if (matchedSentence) {
      candidates.push({
        id: rule.id,
        category: rule.category,
        severity: rule.severity,
        quote: matchedSentence.slice(0, 260),
        turkishExplanation: rule.turkishExplanation,
        lawHint: rule.lawHint,
        weight: rule.weight,
      });
    }
  }

  const { verified, droppedCount } = verifyQuoteGrounding(cleanText, candidates);

  if (verified.length === 0 && uncertaintyNotes.length === 0) {
    uncertaintyNotes.push(
      'Bilinen yüksek risk kalıbı yakalanmadı; ancak bu durum metnin tamamen risksiz olduğu anlamına gelmez.'
    );
  }

  const rawScore = verified.reduce((sum, f) => sum + f.weight, 0);
  const riskScore = Math.min(100, rawScore);

  return {
    sourceName,
    riskScore,
    riskLevel: riskLevelFromScore(riskScore),
    findings: verified,
    droppedUnverifiedCount: droppedCount,
    promptInjectionDetected: matches.length > 0,
    injectionMatches: matches,
    uncertaintyNotes,
    legalDisclaimer: LEGAL_DISCLAIMER,
    mode: 'deterministic',
    latencyMs: Math.max(1, Math.round(performance.now() - started)),
  };
}
