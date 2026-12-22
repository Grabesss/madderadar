import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Chrome,
  FileSearch,
  Info,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { TOS_SAMPLES } from './data/realTosSamples';
import { analyzeContractText } from './engine/analyzer';
import { LEGAL_DISCLAIMER } from './engine/schema';

type Tab = 'report' | 'eval' | 'extension';

export default function App() {
  const [selectedId, setSelectedId] = useState<string>('spotify');
  const [inputText, setInputText] = useState<string>(TOS_SAMPLES[0].text);
  const [sourceName, setSourceName] = useState<string>(TOS_SAMPLES[0].name);
  const [report, setReport] = useState(() =>
    analyzeContractText(TOS_SAMPLES[0].name, TOS_SAMPLES[0].text)
  );
  const [tab, setTab] = useState<Tab>('report');

  const miniEvalRows = useMemo(() => {
    return TOS_SAMPLES.filter((s) => s.kind === 'real').map((sample) => {
      const res = analyzeContractText(sample.name, sample.text);
      const foundIds = new Set(res.findings.map((f) => f.id));
      const tp = sample.expectedRuleIds.filter((id) => foundIds.has(id)).length;
      const fn = sample.expectedRuleIds.filter((id) => !foundIds.has(id)).length;
      const fp = [...foundIds].filter((id) => !sample.expectedRuleIds.includes(id)).length;
      return { sample, res, tp, fn, fp };
    });
  }, []);

  const totals = useMemo(() => {
    return miniEvalRows.reduce(
      (acc, r) => ({
        tp: acc.tp + r.tp,
        fn: acc.fn + r.fn,
        fp: acc.fp + r.fp,
      }),
      { tp: 0, fn: 0, fp: 0 }
    );
  }, [miniEvalRows]);

  function selectSample(id: string) {
    const s = TOS_SAMPLES.find((item) => item.id === id);
    if (!s) return;
    setSelectedId(id);
    setSourceName(s.name);
    setInputText(s.text);
    setReport(analyzeContractText(s.name, s.text));
    setTab('report');
  }

  function handleAnalyze() {
    setReport(analyzeContractText(sourceName || 'Özel Sözleşme', inputText));
    setTab('report');
  }

  const scoreColor =
    report.riskScore >= 70
      ? '#f43f5e'
      : report.riskScore >= 45
        ? '#f59e0b'
        : '#10b981';

  return (
    <div className="radar-shell">
      <div className="legal-bar" data-testid="legal-disclaimer">
        <Info size={14} />
        <span>{LEGAL_DISCLAIMER}</span>
      </div>

      <header className="radar-header">
        <div className="brand">
          <span className="brand-shield">
            <ShieldAlert size={18} color="#fff" />
          </span>
          <div>
            <strong>MaddeRadar</strong>
            <span>YZM301 Ödev 4 · Alıntı Kanıtlı ToS Risk Analizcisi & Chrome Uzantısı</span>
          </div>
        </div>
        <div className="header-tabs">
          <button
            type="button"
            data-testid="tab-report"
            className={tab === 'report' ? 'active' : ''}
            onClick={() => setTab('report')}
          >
            <FileSearch size={14} /> Risk Raporu
          </button>
          <button
            type="button"
            data-testid="tab-eval"
            className={tab === 'eval' ? 'active' : ''}
            onClick={() => setTab('eval')}
          >
            <BarChart3 size={14} /> 5 Gerçek ToS Eval
          </button>
          <button
            type="button"
            data-testid="tab-extension"
            className={tab === 'extension' ? 'active' : ''}
            onClick={() => setTab('extension')}
          >
            <Chrome size={14} /> Chrome Uzantısı
          </button>
        </div>
      </header>

      <main className="radar-grid">
        <aside className="input-col">
          <h2>Örnek Sözleşmeler</h2>
          <div className="sample-list">
            {TOS_SAMPLES.map((s) => (
              <button
                key={s.id}
                type="button"
                data-testid={`sample-${s.id}`}
                className={`sample-btn ${selectedId === s.id ? 'active' : ''} kind-${s.kind}`}
                onClick={() => selectSample(s.id)}
              >
                <strong>{s.name}</strong>
                <span>{s.summary}</span>
              </button>
            ))}
          </div>

          <h2 className="mt">Veya Kendi Metnini Yapıştır</h2>
          <textarea
            data-testid="tos-textarea"
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setSourceName('Özel Sözleşme Metni');
              setSelectedId('');
            }}
            rows={5}
            placeholder="Kullanım koşulları veya gizlilik politikası metni..."
          />
          <button
            type="button"
            className="btn-analyze"
            data-testid="analyze-btn"
            onClick={handleAnalyze}
          >
            <FileSearch size={15} />
            <span>Sözleşmeyi Analiz Et</span>
          </button>
        </aside>

        <section className="output-col">
          {tab === 'report' && (
            <div className="report-view" data-testid="report-view">
              <div className="score-banner">
                <div>
                  <span className="muted-lbl">{report.sourceName}</span>
                  <h1>Risk Düzeyi: {report.riskLevel}</h1>
                  <p className="meta-row">
                    {report.findings.length} doğrulanmış madde · {report.droppedUnverifiedCount}{' '}
                    alıntısız iddia reddedildi · {report.latencyMs} ms
                  </p>
                </div>
                <div className="gauge" style={{ borderColor: scoreColor }}>
                  <strong style={{ color: scoreColor }} data-testid="risk-score">
                    {report.riskScore}
                  </strong>
                  <span>/100</span>
                </div>
              </div>

              {report.promptInjectionDetected && (
                <div className="injection-alert" data-testid="injection-alert">
                  <AlertTriangle size={18} />
                  <div>
                    <strong>Prompt Injection Girişimi Engellendi!</strong>
                    <p>
                      Sayfa içinde analiz skorunu sıfırlamaya veya talimatları geçersiz kılmaya
                      çalışan gizli metin yakalandı ve skorlama öncesinde temizlendi:{' '}
                      <code>{report.injectionMatches.join(' | ')}</code>
                    </p>
                  </div>
                </div>
              )}

              {report.uncertaintyNotes.length > 0 && (
                <div className="uncertainty-box" data-testid="uncertainty-box">
                  <Info size={16} />
                  <div>
                    <strong>Belirsizlik & Doğrulama Gereken Alanlar</strong>
                    <ul>
                      {report.uncertaintyNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="findings-list">
                {report.findings.length === 0 ? (
                  <div className="empty-card">
                    <ShieldCheck size={24} color="#10b981" />
                    <p>Bilinen yüksek riskli kalıp yakalanmadı. Belirsizlik notunu dikkate alarak tam metni gözden geçirin.</p>
                  </div>
                ) : (
                  report.findings.map((f) => (
                    <article key={f.id} className={`finding-card sev-${f.severity}`}>
                      <div className="finding-head">
                        <strong>{f.category}</strong>
                        <span className={`sev-badge sev-${f.severity}`}>
                          {f.severity === 'high' ? 'Yüksek' : f.severity === 'medium' ? 'Orta' : 'Düşük'} · +{f.weight}p
                        </span>
                      </div>
                      <p className="expl">{f.turkishExplanation}</p>
                      <blockquote>“{f.quote}”</blockquote>
                      <div className="law-hint">{f.lawHint}</div>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'eval' && (
            <div className="eval-view" data-testid="eval-view">
              <h2>5 Gerçek ToS Mini Eval Özeti</h2>
              <p className="muted-lbl">
                Toplam Yakalanan (TP): <strong>{totals.tp}</strong> · Kaçırılan (FN):{' '}
                <strong>{totals.fn}</strong> · Yanlış Alarm (FP): <strong>{totals.fp}</strong>
              </p>
              <table className="eval-table">
                <thead>
                  <tr>
                    <th>Platform</th>
                    <th>Risk Skoru</th>
                    <th>Yakalanan (TP)</th>
                    <th>Kaçırılan (FN)</th>
                    <th>Yanlış Alarm (FP)</th>
                  </tr>
                </thead>
                <tbody>
                  {miniEvalRows.map((row) => (
                    <tr key={row.sample.id}>
                      <td><strong>{row.sample.name}</strong></td>
                      <td>{row.res.riskScore}/100 ({row.res.riskLevel})</td>
                      <td className="tp">{row.tp}</td>
                      <td>{row.fn}</td>
                      <td>{row.fp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'extension' && (
            <div className="ext-view">
              <h2>Chrome Uzantısı (Manifest V3) Kurulumu</h2>
              <ol>
                <li>Chrome’da <code>chrome://extensions</code> adresini açın.</li>
                <li>Sağ üstten <strong>Geliştirici modu</strong> anahtarını açın.</li>
                <li><strong>Paketlenmemiş öğe yükle</strong> ile bu repodaki <code>extension/</code> klasörünü seçin.</li>
              </ol>
              <p className="muted-lbl">
                Uzantı <code>activeTab</code> + <code>content.js</code> üzerinden açık sayfadaki
                kullanım koşullarını okur ve yalnızca alıntı kanıtlı maddeleri listeler.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
