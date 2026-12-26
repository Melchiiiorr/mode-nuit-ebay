const $ = (id) => document.getElementById(id);
const systeme = matchMedia('(prefers-color-scheme: dark)');
let r;

function afficher() {
  const lang = EBN_LANGUE(r.lang), t = EBN_TEXTES[lang];
  document.documentElement.lang = lang;
  document.title = t.nom;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const e of document.querySelectorAll('[data-t-title]')) e.title = t[e.dataset.tTitle];
  for (const e of document.querySelectorAll('[data-t-label]')) e.setAttribute('aria-label', t[e.dataset.tLabel]);
  document.querySelector(`[name=lang][value=${lang}]`).checked = true;
  const actif = r.on && (!r.auto || systeme.matches);
  if (actif) document.documentElement.dataset.pal = r.pal; else delete document.documentElement.dataset.pal;
  $('on').checked = r.on;
  $('auto').checked = r.auto;
  $('desc').checked = r.desc;
  $('img').value = r.img;
  $('valeur').textContent = lang === 'fr' ? `${r.img} %` : `${r.img}%`;
  $('reglages').inert = !r.on;
  document.querySelector(`[name=pal][value=${r.pal}]`).checked = true;
  $('etat').textContent = !r.on ? t.clair : actif ? t.sombre : t.pause;
}
const changer = (v) => { Object.assign(r, v); afficher(); chrome.storage.local.set(v); };

chrome.storage.local.get(EBN_DEFAUTS).then((v) => {
  r = v;
  afficher();
  for (const k of ['on', 'auto', 'desc']) $(k).addEventListener('change', (e) => changer({ [k]: e.target.checked }));
  $('img').addEventListener('input', (e) => changer({ img: +e.target.value }));
  for (const e of document.querySelectorAll('[name=pal]')) e.addEventListener('change', () => changer({ pal: e.value }));
  for (const e of document.querySelectorAll('[name=lang]')) e.addEventListener('change', () => changer({ lang: e.value }));
  systeme.addEventListener('change', afficher);
  chrome.storage.onChanged.addListener((c) => { for (const k in c) r[k] = c[k].newValue ?? EBN_DEFAUTS[k]; afficher(); });
});
