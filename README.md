# MaddeRadar — ToS & Contract Trap Spotter

YZM301 — Yazılım Mühendisliği Gerçekleme ve Test **Ödev 4** kapsamında geliştirilmiş, kullanım koşullarını ve gizlilik politikalarını **orijinal metinden birebir alıntı kanıtıyla** analiz eden **Chrome Uzantısı (Manifest V3)** + canlı web demosu.

> **Önemli Uyarı:** Bu uygulama hukuki tavsiye vermez.

- **Canlı Web Demo:** `https://grabesss.github.io/madderadar/`
- **GitHub Repo:** `https://github.com/Grabesss/madderadar`
- **Mini Eval Raporu:** [eval/MINI_EVAL.md](eval/MINI_EVAL.md)
- **Demo Video:** *(yerel kayıt: `demo-video/madderadar-demo.webm`)*

## Mimari & Veri Akışı
```mermaid
flowchart LR
    P["Web Sayfası / ToS Metni"] --> C["Chrome Content Script / Web Giriş"]
    C --> I["Prompt Injection Filtresi"]
    I --> R["10 Risk Kuralı & JSON Şema"]
    R --> G["verifyQuoteGrounding()<br/>(Alıntısız İddia Reddi)"]
    G --> U["Risk Skoru + Sade Türkçe Açıklama + Belirsizlik Paneli"]
```

## Ekran Görüntüleri
| 1. Risk Raporu & Alıntı Kanıtı | 2. Prompt Injection Savunması |
| :---: | :---: |
| ![Rapor](docs/screenshots/01-report.png) | ![Injection](docs/screenshots/02-injection-eval.png) |

## Chrome Uzantısı Kurulumu
1. `chrome://extensions` açın ve **Geliştirici modu**nu etkinleştirin.
2. **Paketlenmemiş öğe yükle** ile `extension/` klasörünü seçin.

## Kurulum & Test (3 Komut)
```bash
npm install
npm run dev
npm test
```

## AI Ajan Beyanı
- Uygulama, Manifest V3 Chrome uzantısı, 5-ToS mini eval ve Vitest/Cypress/Playwright testleri **Antigravity** ile oluşturuldu ve doğrulandı.
