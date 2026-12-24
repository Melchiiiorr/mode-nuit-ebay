/* Relie les réglages au moteur, dès le tout début du chargement de la page (pas de flash blanc) */
(() => {
  const DEF = globalThis.EBN_DEFAUTS;
  const CLE = 'ebn-reglages';
  const estDescription = /(^|\.)ebaydesc\.com$/.test(location.hostname);
  const systeme = matchMedia('(prefers-color-scheme: dark)');

  /* Lecture d'une feuille de style : cache du navigateur d'abord, sinon via l'arrière-plan */
  const charger = (url) =>
    fetch(url, { cache: 'force-cache', credentials: 'omit' })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .catch(() => chrome.runtime.sendMessage({ type: 'css', url }).then((r) => r?.css ?? Promise.reject()));

  let r = { ...DEF };
  /* Copie locale lue immédiatement : le stockage de l'extension, lui, répond avec un léger retard */
  try { Object.assign(r, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch {}

  const appliquer = () =>
    globalThis.EBN.set({ active: r.on && (!r.auto || systeme.matches) && (!estDescription || r.desc), pal: r.pal, img: r.img }, charger);
  const memoriser = () => { try { localStorage.setItem(CLE, JSON.stringify(r)); } catch {} };

  appliquer();
  chrome.storage.local.get(DEF).then((v) => {
    const change = Object.keys(DEF).some((k) => v[k] !== r[k]);
    r = v;
    memoriser();
    if (change) appliquer();
  });
  chrome.storage.onChanged.addListener((c, zone) => {
    if (zone !== 'local') return;
    for (const k in c) if (k in DEF) r[k] = c[k].newValue ?? DEF[k];
    memoriser();
    appliquer();
  });
  systeme.addEventListener('change', appliquer);
})();
