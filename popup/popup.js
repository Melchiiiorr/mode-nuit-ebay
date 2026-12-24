const $ = (id) => document.getElementById(id);
const systeme = matchMedia('(prefers-color-scheme: dark)');
let r;

function afficher() {
  const actif = r.on && (!r.auto || systeme.matches);
  if (actif) document.documentElement.dataset.pal = r.pal; else delete document.documentElement.dataset.pal;
  $('on').checked = r.on;
  $('auto').checked = r.auto;
  $('desc').checked = r.desc;
  $('img').value = r.img;
  $('valeur').textContent = `${r.img} %`;
  $('reglages').inert = !r.on;
  document.querySelector(`[name=pal][value=${r.pal}]`).checked = true;
  $('etat').textContent = !r.on ? 'eBay est en clair' : actif ? 'eBay est en sombre' : 'En pause : ton système est en clair';
}
const changer = (v) => { Object.assign(r, v); afficher(); chrome.storage.local.set(v); };

chrome.storage.local.get(EBN_DEFAUTS).then((v) => {
  r = v;
  afficher();
  for (const k of ['on', 'auto', 'desc']) $(k).addEventListener('change', (e) => changer({ [k]: e.target.checked }));
  $('img').addEventListener('input', (e) => changer({ img: +e.target.value }));
  for (const e of document.querySelectorAll('[name=pal]')) e.addEventListener('change', () => changer({ pal: e.value }));
  systeme.addEventListener('change', afficher);
  chrome.storage.onChanged.addListener((c) => { for (const k in c) r[k] = c[k].newValue ?? EBN_DEFAUTS[k]; afficher(); });
});
