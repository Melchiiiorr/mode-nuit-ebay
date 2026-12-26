importScripts('settings.js', 'textes.js');

/* Feuilles de style d'eBay que la page ne peut pas relire elle-même */
chrome.runtime.onMessage.addListener((m, exp, rep) => {
  if (m?.type !== 'css') return;
  let ok = false;
  try { const u = new URL(m.url); ok = u.protocol === 'https:' && u.hostname.endsWith('.ebaystatic.com'); } catch {}
  if (!ok) { rep({}); return; }
  fetch(m.url, { cache: 'force-cache', credentials: 'omit' })
    .then((r) => (r.ok ? r.text() : Promise.reject()))
    .then((css) => rep({ css }), () => rep({}));
  return true;
});

chrome.commands.onCommand.addListener(async (c) => {
  if (c !== 'basculer') return;
  const { on } = await chrome.storage.local.get(EBN_DEFAUTS);
  chrome.storage.local.set({ on: !on });
});

async function icone() {
  const { on, lang } = await chrome.storage.local.get(EBN_DEFAUTS);
  const n = on ? 'on' : 'off';
  chrome.action.setIcon({ path: { 16: `icons/${n}-16.png`, 32: `icons/${n}-32.png` } });
  const t = EBN_TEXTES[EBN_LANGUE(lang)];
  chrome.action.setTitle({ title: `${t.nom} (${on ? t.actif : t.coupe})` });
}
chrome.storage.onChanged.addListener((c) => { if (c.on || c.lang) icone(); });
chrome.runtime.onStartup.addListener(icone);
chrome.runtime.onInstalled.addListener(icone);
