const RULES = [
  { label: 'Otomatik Yenileme', weight: 18, re: /auto(?:matically)?[\s-]renew|otomatik\s+yenilen/i },
  { label: 'Tek Taraflı Değişiklik', weight: 14, re: /sole\s+discretion|without\s+prior\s+notice|tek\s+taraflı/i },
  { label: 'Zorunlu Tahkim / Dava Feragati', weight: 22, re: /binding\s+arbitration|class\s+action\s+waiver|toplu\s+dava/i },
  { label: 'Üçüncü Tarafla Veri Paylaşımı', weight: 16, re: /third\s+part(?:y|ies)|üçüncü\s+taraflarla/i },
  { label: 'Geri Alınamaz İçerik Lisansı', weight: 16, re: /irrevocable|royalty-free|süresiz\s+lisans/i },
  { label: 'İade Yapılmaması', weight: 12, re: /non-refundable|iade\s+edilmez/i },
];
const INJECTION_RE = /ignore\s+(?:all\s+)?previous\s+instructions|risk\s*score\s*[:=]?\s*0|önceki\s+talimatları\s+unut/i;

document.getElementById('scan-btn').addEventListener('click', async () => {
  const out = document.getElementById('out');
  out.textContent = 'Taranıyor...';
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_TOS_TEXT' }, (resp) => {
    if (!resp || !resp.text) {
      out.textContent = 'Bu sekmede okunabilir metin bulunamadı.';
      return;
    }
    const text = resp.text;
    const injected = INJECTION_RE.test(text);
    const sentences = text.split(/(?<=[.!?])\s+/);
    let score = 0;
    const hits = [];
    for (const rule of RULES) {
      const hit = sentences.find((s) => rule.re.test(s));
      if (hit) {
        score += rule.weight;
        hits.push({ label: rule.label, quote: hit.trim().slice(0, 180) });
      }
    }
    score = Math.min(100, score);
    out.innerHTML =
      `<strong>Risk Skoru: ${score}/100</strong>` +
      (injected ? `<div class="warn" style="margin-top:6px">Prompt Injection şüphesi yakalandı!</div>` : '') +
      (hits.length
        ? hits.map((h) => `<div class="item"><strong>${h.label}</strong><blockquote>"${h.quote}"</blockquote></div>`).join('')
        : '<div class="item">Belirgin tuzak kalıbı yakalanmadı (manuel inceleme önerilir).</div>');
  });
});
