// MaddeRadar Chrome Extension Content Script
// Görünür sözleşme metnini güvenli şekilde okur; gizli DOM talimatlarını işaretler.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message && message.type === 'EXTRACT_TOS_TEXT') {
    const bodyText = document.body ? document.body.innerText : '';
    const hiddenNodes = Array.from(document.querySelectorAll('[style*="display:none"], [style*="opacity:0"], .sr-only'))
      .map((el) => el.textContent || '')
      .filter((t) => t.trim().length > 12);
    sendResponse({
      title: document.title,
      url: location.href,
      text: bodyText.slice(0, 20000),
      hiddenCount: hiddenNodes.length,
    });
  }
});
