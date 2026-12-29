/* Dark Mode for eBay - moteur de thème.
 * Convertit les feuilles de style de la page (fonds clairs -> sombres, textes sombres -> clairs)
 * et place chaque version convertie juste après l'originale, pour garder le même ordre de priorité. */
(() => {
  if (globalThis.EBN) return;

  /* ---------- Palettes : 5 niveaux de fond (blanc, gris très clair ... gris moyen), teinte ---------- */
  const PAL = {
    anthracite: { L: [0.212, 0.252, 0.3, 0.375, 0.46], c: 0.006, h: 265 },
    noir: { L: [0, 0.185, 0.245, 0.33, 0.43], c: 0, h: 0 },
    nuit: { L: [0.208, 0.25, 0.3, 0.375, 0.46], c: 0.032, h: 262 }
  };
  let P = PAL.anthracite;

  /* ---------- Couleurs (espace OKLCH) ---------- */
  const NAMED = { white: 'ffffff', black: '000000', gray: '808080', grey: '808080', silver: 'c0c0c0', dimgray: '696969', darkgray: 'a9a9a9', darkgrey: 'a9a9a9', lightgray: 'd3d3d3', lightgrey: 'd3d3d3', gainsboro: 'dcdcdc', whitesmoke: 'f5f5f5', snow: 'fffafa', ivory: 'fffff0', beige: 'f5f5dc', linen: 'faf0e6', ghostwhite: 'f8f8ff', aliceblue: 'f0f8ff', lavender: 'e6e6fa', azure: 'f0ffff', mintcream: 'f5fffa', floralwhite: 'fffaf0', seashell: 'fff5ee', cornsilk: 'fff8dc', lightyellow: 'ffffe0', lightblue: 'add8e6', lightgreen: '90ee90', lightpink: 'ffb6c1', pink: 'ffc0cb', yellow: 'ffff00', gold: 'ffd700', orange: 'ffa500', darkorange: 'ff8c00', red: 'ff0000', darkred: '8b0000', maroon: '800000', crimson: 'dc143c', blue: '0000ff', darkblue: '00008b', navy: '000080', midnightblue: '191970', royalblue: '4169e1', steelblue: '4682b4', skyblue: '87ceeb', teal: '008080', cyan: '00ffff', aqua: '00ffff', green: '008000', darkgreen: '006400', forestgreen: '228b22', lime: '00ff00', olive: '808000', purple: '800080', indigo: '4b0082', violet: 'ee82ee', magenta: 'ff00ff', fuchsia: 'ff00ff', brown: 'a52a2a', chocolate: 'd2691e', tan: 'd2b48c', wheat: 'f5deb3', khaki: 'f0e68c', salmon: 'fa8072', coral: 'ff7f50', tomato: 'ff6347' };
  /* Valeurs claires d'origine de toutes les variables --color-* d'eBay, relevées dans ses feuilles */
  const VARS = new Map(Object.entries({ 'neutral-100': '#ffffff', 'neutral-200': '#f7f7f7', 'neutral-300': '#e5e5e5', 'neutral-400': '#c7c7c7', 'neutral-500': '#8f8f8f', 'neutral-600': '#707070', 'neutral-700': '#363636', 'neutral-800': '#191919', 'neutral-900': '#000000' }));
  let missed = false;
  function origin(name) {
    let x = VARS.get(name);
    for (let k = 0; x && k < 6; k++) { const m = /^var\(\s*--color-([\w-]+)/.exec(x); if (!m) return x; x = VARS.get(m[1]); }
    missed = true;
    return null;
  }

  const hex = (h) => {
    if (h.length < 5) h = [...h].map((x) => x + x).join('');
    const v = [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16));
    return h.length === 6 || h.length === 8 ? [v[0], v[1], v[2], h.length === 8 ? v[3] / 255 : 1] : null;
  };
  const num = (s, max) => (s.endsWith('%') ? (parseFloat(s) / 100) * max : parseFloat(s));
  /* -> [r, g, b, alpha, alphaBrut] */
  function parse(s) {
    s = s.trim().toLowerCase();
    if (s[0] === '#') return hex(s.slice(1));
    if (NAMED[s]) return hex(NAMED[s]);
    const m = /^(rgb|hsl)a?\((.*)\)$/s.exec(s);
    if (!m) return null;
    const inner = m[2].replace(/var\(--color-([a-z]+-\d+)-rgb\)/g, (x, n) => { const p = origin(n); return p ? hex(p.slice(1)).slice(0, 3).join(' ') : x; });
    const t = inner.split(/[\s,/]+/).filter(Boolean);
    if (t.length < 3) return null;
    let a = 1, raw;
    if (t[3] !== undefined) { a = num(t[3], 1); if (isNaN(a)) { a = 0.12; raw = t[3]; } }
    let r;
    if (m[1] === 'rgb') r = t.slice(0, 3).map((x) => num(x, 255));
    else {
      const h = parseFloat(t[0]) / 30, S = num(t[1], 1), l = num(t[2], 1), k = S * Math.min(l, 1 - l);
      const f = (n) => { const q = (n + h) % 12; return 255 * (l - k * Math.max(-1, Math.min(q - 3, 9 - q, 1))); };
      r = [f(0), f(8), f(4)];
    }
    return r.some(isNaN) ? null : [...r, a, raw];
  }
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  function toLch([r, g, b]) {
    r = lin(r); g = lin(g); b = lin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function fromLch(L, C, H) {
    for (let k = 0; ; k++, C *= 0.9) {
      const a = C * Math.cos(H), b = C * Math.sin(H);
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      if (k > 30 || c.every((x) => x > -0.0005 && x < 1.0005)) return c.map((x) => Math.round(gam(Math.min(1, Math.max(0, x)))));
    }
  }
  const lerp = (t, x) => { /* t : [[x, y], ...] croissant en x */
    for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = [t[i - 1], t[i]]; return a[1] + ((b[1] - a[1]) * Math.max(0, x - a[0])) / (b[0] - a[0]); }
    return t[t.length - 1][1];
  };
  const tint = (L) => fromLch(L, L < 0.05 ? 0 : P.c * (L > 0.6 ? 0.6 : 1), (P.h * Math.PI) / 180);

  /* Chaque contexte rend [r, g, b, alpha] ou null si la couleur ne change pas */
  const CTX = {
    bg(L, C, H, a) {
      if (L < 0.4 && a <= 0.16) return [255, 255, 255, Math.min(0.2, a * 1.6)];
      if (L > 0.97 && C < 0.01 && a < 0.35) return null; /* voile blanc léger */
      if (L < 0.34 && C < 0.05) return a < 0.9 ? null : [...tint(P.L[4] - 0.04), a];
      if (L <= 0.65) return null;
      if (a < 0.5) a *= 2;
      const l = lerp([[0.65, P.L[4]], [0.83, P.L[3]], [0.922, P.L[2]], [0.976, P.L[1]], [1, P.L[0]]], L);
      return C < 0.006 ? [...tint(l), a] : [...fromLch(Math.max(l, 0.2), Math.min(C * 0.75 + 0.012, 0.1), H), a];
    },
    /* petits repères (barres de progression, points de carrousel) : le noir devient clair pour rester visible */
    mk(L, C, H, a) { return L < 0.42 && C < 0.05 && a > 0.5 ? [...tint(0.84), a] : CTX.bg(L, C, H, a); },
    /* données d'un graphique (barres, courbes) : éclaircies en gardant la teinte et l'ordre clair/foncé */
    dv(L, C, H, a) {
      if (a < 0.05) return null;
      if (C < 0.04) return L > 0.93 ? null : CTX.fg(L, C, H, a);
      return [...fromLch(L < 0.66 ? Math.max(0.5, 0.27 + 0.77 * L) : 0.778 + (L - 0.66) * 0.4, Math.min(C, 0.16), H), a < 1 ? Math.min(1, a + 0.25) : a];
    },
    grad(L, C, H, a) { return L <= 0.65 || !a ? null : CTX.bg(L, C, H, Math.max(a, 0.36)).slice(0, 3).concat(a); },
    fg(L, C, H, a) {
      if (C < 0.03) return L >= 0.9 ? null : L > 0.7 ? [...tint(0.58), a] : [...tint(lerp([[0, 0.96], [0.22, 0.93], [0.45, 0.81], [0.55, 0.75], [0.7, 0.68]], L)), a];
      return L >= 0.78 ? null : [...fromLch(Math.max(0.74, 0.95 - 0.35 * L), Math.min(C, 0.145), H), a];
    },
    bd(L, C, H, a) {
      if (L < 0.4 && a < 0.35) return [255, 255, 255, a * 1.4];
      if (C < 0.03) return [...tint(lerp([[0, 0.75], [0.35, 0.64], [0.65, 0.52], [0.83, P.L[3] + 0.04], [0.922, P.L[2] + 0.03], [0.976, P.L[1] + 0.03], [1, P.L[0]]], L)), a];
      return [...fromLch(L > 0.78 ? 0.45 : Math.max(L, 0.66), Math.min(C, 0.15), H), a];
    },
    sh(L, C, H, a) { return L <= 0.5 ? null : CTX.bg(L, C, H, Math.max(a, 0.36))?.slice(0, 3).concat(a); }
  };
  let cache = new Map();
  function color(s, ctx) {
    const key = ctx + s;
    let r = cache.get(key);
    if (r === undefined) {
      r = s;
      const c = parse(s);
      if (c && c[3] > 0) {
        const o = CTX[ctx](...toLch(c), c[3]);
        if (o) r = c[4] || o[3] < 1 ? `rgba(${o[0]},${o[1]},${o[2]},${c[4] || +o[3].toFixed(3)})` : '#' + o.slice(0, 3).map((x) => x.toString(16).padStart(2, '0')).join('');
      }
      cache.set(key, r);
    }
    return r;
  }

  /* ---------- Icônes SVG incluses dans le CSS : traits gris/noirs -> clairs ---------- */
  const dark = (c) => { const p = parse(c); if (!p) return false; const [L, C] = toLch(p); return L < 0.62 && C < 0.05; };
  const light = (c) => { const p = parse(c); return !!p && toLch(p)[0] > 0.93; };
  function svgText(t) {
    const cs = t.match(/(?:%23|#)[0-9a-f]{3,6}\b/gi);
    if (!cs || cs.some((c) => light(c.replace('%23', '#')))) return t;
    return t.replace(/(%23|#)([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (x, p, h) => (dark('#' + h) ? p + color('#' + h, 'fg').slice(1) : x));
  }
  function url(u, base) {
    const m = /^url\(\s*(["']?)([\s\S]*?)\1\s*\)$/i.exec(u);
    if (!m) return u;
    let v = m[2];
    if (/^data:image\/svg/i.test(v)) {
      const b = /^(data:[^,]*;base64,)(.*)$/is.exec(v);
      if (b) { try { const s = atob(b[2]), n = svgText(s); return n === s ? u : `url("${b[1]}${btoa(n)}")`; } catch { return u; } }
      const n = svgText(v);
      return n === v ? u : `url(${m[1]}${n}${m[1]})`;
    }
    if (base && !/^(data:|blob:|#|[a-z]+:\/\/)/i.test(v)) { try { v = new URL(v, base).href; } catch {} return `url("${v}")`; }
    return u;
  }

  /* ---------- Conversion d'une valeur CSS ---------- */
  const TOKEN = new RegExp(String.raw`url\((?:\s*"[^"]*"\s*|\s*'[^']*'\s*|[^)"']*)\)|"[^"]*"|'[^']*'|var\(\s*--color-([\w-]+)\s*(?:,[^()]*(?:\([^()]*\)[^()]*)?)?\)|#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*(?:\([^()]*\)[^()]*)*\)|(?<![-\w#.])(?:${Object.keys(NAMED).join('|')})(?![-\w(])`, 'gi');
  const PROP = /^(--|color$|background|border|outline|box-shadow|text-shadow|fill$|stroke$|caret-color|column-rule|text-decoration|-webkit-text-|accent-color|scrollbar-color|stop-color)/;
  function nameCtx(p) {
    if (/^--(expressive|dp-)/.test(p)) return null;
    if (/gradient|shimmer/.test(p)) return 'grad';
    if (/shadow/.test(p)) return 'sh';
    if (/background|(^|-)bg(-|$)|surface/.test(p)) return 'bg';
    if (/border|stroke|outline|divider|-grid/.test(p)) return 'bd';
    if (/foreground|text|font|icon|label|legend|link|visited|fill/.test(p) && !/loading-fill/.test(p)) return 'fg';
    if (/layer|loading|hover|active|pressed|solid-\w+-subtle/.test(p)) return 'bg';
    return null;
  }
  function propCtx(p, v) {
    if (p.startsWith('--')) return nameCtx(p);
    if (p.startsWith('background')) return /gradient\(/i.test(v) ? 'grad' : 'bg';
    if (/^(border|outline|column-rule)/.test(p)) return 'bd';
    if (/shadow$/.test(p)) return 'sh';
    return 'fg';
  }
  /* var(--color-x) : si la variable est déjà adaptée à cet usage on n'y touche pas ; sinon (nuance brute,
   * alias, couleur de fond utilisée comme texte...) on repart de sa valeur claire d'origine. */
  const MARK = /progress|histogram|[_-]meter|indicator|[_-]dots?\b/i;
  let mark = false;
  function variable(name, ctx, orig) {
    const own = nameCtx('--color-' + name);
    if (ctx === 'mk' && own === 'bg') { const x = origin(name), y = x && parse(x) && color(x, 'mk'); return y && y !== color(x, 'bg') ? y : orig; }
    if (own && (own === ctx || ctx === 'bd' || ctx === 'sh' || (ctx !== 'fg' && own !== 'fg' && own !== 'bd'))) return orig;
    const x = origin(name);
    if (!x || !parse(x)) return orig;
    const y = color(x, ctx);
    return y === x && !own ? orig : y;
  }
  function value(p, v, base) {
    if (p.startsWith('--color-')) {
      if (/^--color-[a-z]+-\d+$/.test(p)) return v;
      if (p === '--color-background-elevated') return color('#f7f7f7', 'bg');
      if (p === '--color-background-secondary-on-elevated') return color('#fff', 'bg');
      if (/^--color-[a-z]+-\d+-rgb$/.test(p)) return v;
      if (p.endsWith('-on-disabled') && nameCtx(p) === 'fg') return color('#c7c7c7', 'fg');
    }
    let ctx = propCtx(p, v);
    if (!ctx) return v;
    if (mark && ctx === 'bg' && !p.startsWith('--')) ctx = 'mk';
    if (p.endsWith('-rgb') && /^\s*\d+\s*,\s*\d+\s*,\s*\d+\s*$/.test(v)) { const c = parse(color(`rgb(${v})`, ctx)); return c.slice(0, 3).join(','); }
    return v.replace(TOKEN, (t, pr) => {
      const c0 = t.charCodeAt(0) | 32;
      if (c0 === 117) return url(t, base);
      if (t[0] === '"' || t[0] === "'") return t;
      if (pr) return variable(pr, ctx, t);
      return color(t, ctx);
    });
  }

  /* ---------- Conversion d'une feuille complète ---------- */
  function convert(css, base) {
    const n = css.length;
    let i = 0, changed = false;
    for (const m of css.matchAll(/--color-([\w-]+)\s*:\s*([^;}]+)/g)) if (!VARS.has(m[1])) VARS.set(m[1], m[2].trim());
    const str = (k) => { const q = css.charCodeAt(k); for (k++; k < n; k++) { const c = css.charCodeAt(k); if (c === 92) k++; else if (c === q) return k; } return n; };
    function block(all) {
      let out = '';
      while (i < n) {
        const c = css.charCodeAt(i);
        if (c <= 32 || c === 59) { i++; continue; }
        if (c === 125) { i++; return out; }
        if (c === 47 && css[i + 1] === '*') { i = css.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
        const st = i;
        let d = 0;
        for (; i < n; i++) {
          const ch = css.charCodeAt(i);
          if (ch === 92) i++;
          else if (ch === 34 || ch === 39) i = str(i);
          else if (ch === 47 && css[i + 1] === '*') { const e = css.indexOf('*/', i + 2); i = e < 0 ? n : e + 1; }
          else if (ch === 40) { d++; if (/url$/i.test(css.slice(i - 3, i)) && !/^\s*["']/.test(css.slice(i + 1, i + 6))) { const e = css.indexOf(')', i); i = e < 0 ? n : e; d--; } }
          else if (ch === 41) d--;
          else if (d <= 0 && (ch === 59 || ch === 123 || ch === 125)) break;
        }
        const t = css.slice(st, i).trim();
        if (css.charCodeAt(i) === 123) {
          i++;
          const was = changed;
          if (/^@(font-|property|page|counter-style|view-transition)/i.test(t)) { block(false); changed = was; continue; }
          if (/^@(-\w+-)?keyframes/i.test(t)) { changed = false; const b = block(true); if (changed) out += `${t}{${b}}`; changed ||= was; continue; }
          const outer = mark;
          if (t[0] !== '@') mark = MARK.test(t) && !/[;{\s]color\s*:/i.test('{' + css.slice(i, css.indexOf('}', i)));
          const b = block(all);
          mark = outer;
          if (b) out += `${t}{${b}}`;
        } else if (t[0] === '@') { if (/^@layer/i.test(t)) out += t + ';'; }
        else {
          const k = t.indexOf(':');
          if (k < 1) continue;
          const p = t.slice(0, k).trim().toLowerCase(), v = t.slice(k + 1);
          if (!PROP.test(p)) { if (all) out += t + ';'; continue; }
          const v2 = value(p, v, base);
          if (v2 !== v) changed = true;
          out += `${p.startsWith('--') ? t.slice(0, k).trim() : p}:${v2};`;
        }
      }
      return out;
    }
    let out = '';
    while (i < n) out += block(false);
    return changed ? `@media screen{${out}}` : '';
  }

  /* ---------- Règles de base ---------- */
  function baseCss(o) {
    const bg = color('#fff', 'bg'), up = color('#f7f7f7', 'bg'), ln = color('#e5e5e5', 'bd'), fg = color('#191919', 'fg'), dim = color('#707070', 'fg');
    const photo = 'img[src*="ebayimg.com/images/"],img[src*="ebayimg.com/thumbs/"],img[src*="ebayimg.com/00/"]';
    return `@media screen{
html[data-ebn]{color-scheme:dark!important;background-color:${bg}!important;scrollbar-color:${color('#8f8f8f', 'bd')} ${bg}}
html[data-ebn] body{background-color:${bg};color:${fg}}
html:where([data-ebn]) :where(input:not([type=checkbox],[type=radio],[type=range],[type=submit],[type=button],[type=color],[type=image]),select,textarea){background-color:${bg};color:${fg}}
html[data-ebn] ::selection{background:#0968f6;color:#fff}
html[data-ebn] ::placeholder{color:${dim}}
html[data-ebn] [data-ebn-bg]{background-color:var(--ebn-bg)!important}
html[data-ebn] [data-ebn-bi]{background-image:var(--ebn-bi)!important}
html[data-ebn] [data-ebn-fg]{color:var(--ebn-fg)!important}
html[data-ebn] [data-ebn-bd]{border-color:var(--ebn-bd)!important}
html[data-ebn] [data-ebn-fill]{fill:var(--ebn-fill)!important}
html[data-ebn] [data-ebn-stroke]{stroke:var(--ebn-stroke)!important}
html[data-ebn] :is([contenteditable=""],[contenteditable=true]){background-color:#fff!important;color:#191919!important;color-scheme:light}
html[data-ebn] iframe:is(:not([src]),[src=""],[src^="about:"],[src^="javascript:"],[srcdoc]){background-color:#fff;color-scheme:light}
html[data-ebn] img:is([src*="/carrier-logos/"],[src*="paypal" i]){background-color:#fff;border-radius:3px;box-shadow:0 0 0 4px #fff}
html[data-ebn] :is([role=menu],[role=listbox],.menu__menu,.listbox__listbox,.listbox-button__listbox,.filter-menu__menu,.infotip__mask,.tooltip__mask,.tourtip__mask,.lightbox-dialog__window,.panel-dialog__window,.drawer-dialog__window,.gh-flyout__dialog,.ui-autocomplete){background-color:${up};border-color:${ln}}
html[data-ebn] :is(${photo}){filter:brightness(${o.img / 100});transition:filter .2s}
html[data-ebn] :is(${photo}):hover,html[data-ebn] a:hover :is(${photo}),html[data-ebn] :is(.lightbox-dialog,[aria-modal=true]) :is(${photo}){filter:none}
}`;
  }

  /* ---------- Suivi de la page ---------- */
  const src = new Map(); /* <style>/<link> -> { css, base, copy } */
  const seen = new WeakMap();
  let on = false, opt = null, base = null, loader = null;

  /* La version sombre se place juste après l'originale. Si le site la supprime en finissant de construire la
   * page (boutiques eBay), elle va en fin de document, hors des zones que le site gère. */
  function place(node, e) {
    if (!e.far) { if (node.nextSibling !== e.copy) node.after(e.copy); }
    else if (e.copy.parentNode !== document.documentElement) document.documentElement.append(e.copy);
  }
  function rescue() {
    for (const [n, e] of src) if (e.copy && n.isConnected && !e.copy.isConnected) { e.far = true; place(n, e); }
  }
  function render(node) {
    const e = src.get(node);
    if (!e) return;
    if (!node.isConnected) { e.copy?.remove(); src.delete(node); return; }
    const known = VARS.size;
    missed = false;
    const out = e.css ? convert(e.css, e.base) : '';
    e.miss = missed;
    /* de nouvelles variables viennent d'être définies : on complète les feuilles qui les attendaient */
    if (VARS.size > known) for (const [x, y] of src) if (y.miss && x !== node) { y.miss = false; queueMicrotask(() => on && render(x)); }
    if (!out) { e.copy?.remove(); e.copy = null; return; }
    if (!e.copy) { e.copy = document.createElement('style'); e.copy.setAttribute('data-ebn-copy', ''); }
    e.copy.textContent = out;
    e.copy.media = node.media || '';
    place(node, e);
  }
  async function sheet(node) {
    if (node.hasAttribute('data-ebn-copy') || node.id === 'ebn-base') return;
    const e = src.get(node) || {};
    if (node.localName === 'link') {
      if (!/(^|\s)stylesheet(\s|$)/i.test(node.rel) || !node.href || /^print$/i.test(node.media)) return;
      if (e.base === node.href) { if (e.copy) e.copy.media = node.media || ''; return; }
      e.base = node.href;
      src.set(node, e);
      try { const t = await loader(node.href); if (e.base !== node.href) return; e.css = t; } catch { return; }
    } else {
      let t = node.textContent;
      e.live = !t.trim();
      if (e.live) { watch(); try { t = [...(node.sheet?.cssRules || [])].map((r) => r.cssText).join('\n'); } catch { t = ''; } }
      if (e.live) e.count = node.sheet?.cssRules.length || 0;
      if (e.css === t) { src.set(node, e); return; }
      e.css = t;
      e.base = null;
      src.set(node, e);
    }
    if (on) render(node);
  }

  /* Feuilles remplies règle par règle en JavaScript (Emotion, sur Packlink) : aucune mutation du DOM ne les
   * signale. On compare leur nombre de règles à chaque changement de la page, avec un contrôle périodique. */
  let timer = 0;
  const liveMo = new MutationObserver(refresh);
  function refresh() {
    for (const [n, e] of [...src]) if (e.live && n.isConnected && (n.sheet?.cssRules.length || 0) !== e.count) sheet(n);
  }
  function watch() {
    if (timer || !on) return;
    timer = setInterval(refresh, 400);
    liveMo.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  }

  const HOT = /color|background|border|fill|stroke/i;
  const KEEP = '[contenteditable]:not([contenteditable="false"]),[class*="dp-banner-color-theme"],[class*="swatch" i],[class*="colorpick" i],[class*="color-pick" i]';
  /* Graphiques dessinés en SVG (Highcharts dans l'espace vendeur, etc.) */
  const CHART = '.highcharts-root,svg[class*="chart" i],[class*="chart" i] svg';
  const FRAME = /grid|axis|tick|border|crosshair|plot-line/;
  const HAS = '[style],[bgcolor],[color],[fill],[stroke],[text]';
  function inline(el) {
    const st = el.getAttribute('style') || '', svg = el instanceof SVGElement;
    const sig = st + '|' + (svg ? el.getAttribute('fill') + '|' + el.getAttribute('stroke') : el.getAttribute('bgcolor') + '|' + el.getAttribute('color'));
    if (seen.get(el) === sig) return;
    const out = {};
    if ((HOT.test(st) || !svg || sig !== st + '|null|null') && !el.closest(KEEP)) {
      const s = el.style;
      const put = (k, v, p) => { if (v && !/^(inherit|initial|unset|transparent|currentcolor|none)$/i.test(v)) { const r = value(p, v, null); if (r !== v) out[k] = r; } };
      if (HOT.test(st)) {
        put('bg', s.backgroundColor, 'background-color');
        put('fg', s.color, 'color');
        put('bd', s.borderTopColor || s.borderBottomColor || s.borderLeftColor || s.borderRightColor, 'border-color');
        put('fill', s.fill, 'fill');
        put('stroke', s.stroke, 'stroke');
        if (/gradient\(|data:image\/svg/i.test(s.backgroundImage)) put('bi', s.backgroundImage, 'background-image');
      }
      if (svg) {
        const chart = el.closest(CHART);
        for (const k of ['fill', 'stroke']) {
          const v = el.getAttribute(k);
          if (!v || out[k]) continue;
          if (chart) {
            const ctx = /^(text|tspan)$/.test(el.localName) ? 'fg' : k === 'stroke' && (light(v) || FRAME.test(el.getAttribute('class') || '')) ? 'bd' : light(v) || (el.matches('pattern *,.highcharts-area') && toLch(parse(v) || [0, 0, 0])[0] > 0.8) ? 'bg' : 'dv';
            const y = color(v, ctx);
            if (y !== v) out[k] = y;
          } else if (dark(v)) {
            const box = el.closest('symbol,svg');
            if (!box || ![...box.querySelectorAll('[fill]')].some((x) => light(x.getAttribute('fill')))) out[k] = color(v, 'fg');
          }
        }
      } else {
        const b = el.getAttribute('bgcolor'), c = el.localName === 'font' ? el.getAttribute('color') : el.localName === 'body' ? el.getAttribute('text') : null;
        const fix = (x) => (/^[0-9a-f]{6}$/i.test(x) ? '#' + x : x);
        if (b && !s.backgroundColor) put('bg', fix(b), 'background-color');
        if (c && !s.color) put('fg', fix(c), 'color');
      }
    }
    for (const k of ['bg', 'fg', 'bd', 'bi', 'fill', 'stroke']) {
      if (out[k]) { el.style.setProperty('--ebn-' + k, out[k]); el.setAttribute('data-ebn-' + k, ''); }
      else if (el.hasAttribute('data-ebn-' + k)) { el.removeAttribute('data-ebn-' + k); el.style.removeProperty('--ebn-' + k); }
    }
    seen.set(el, (el.getAttribute('style') || '') + sig.slice(st.length));
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.localName === 'style' || root.localName === 'link') { if (root instanceof HTMLElement) sheet(root); return; }
    if (root.matches(HAS)) inline(root);
    if (!root.firstElementChild) return;
    for (const e of root.querySelectorAll('style,link[rel~="stylesheet" i]')) if (e instanceof HTMLElement) sheet(e);
    for (const e of root.querySelectorAll(HAS)) inline(e);
  }
  const mo = new MutationObserver((list) => {
    let lost = false;
    for (const m of list) {
      if (m.type === 'attributes') {
        const t = m.target;
        if (t.localName === 'link') sheet(t);
        else if (t.isConnected) inline(t);
        continue;
      }
      const s = m.type === 'characterData' ? m.target.parentNode : m.target;
      if (s?.localName === 'style') { if (s instanceof HTMLElement) sheet(s); continue; }
      for (const x of m.addedNodes) if (x.isConnected) scan(x);
      for (const x of m.removedNodes) if (src.has(x) && !x.isConnected) render(x);
      if (m.removedNodes.length) lost = true;
    }
    if (lost) {
      for (const [n, e] of [...src]) if (e.far && !n.isConnected) render(n);
      rescue();
    }
  });

  const isEditor = () => document.designMode === 'on' || document.body?.isContentEditable;

  function start() {
    if (on || isEditor()) return;
    on = true;
    const r = document.documentElement;
    r.setAttribute('data-ebn', '');
    base = document.createElement('style');
    base.id = 'ebn-base';
    base.textContent = baseCss(opt);
    (document.head || r).append(base);
    for (const [n, e] of [...src]) { render(n); if (e.live) watch(); }
    scan(r);
    mo.observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'bgcolor', 'fill', 'stroke', 'rel', 'href', 'media'] });
  }
  function stop() {
    if (!on) return;
    on = false;
    mo.disconnect();
    liveMo.disconnect();
    clearInterval(timer);
    timer = 0;
    base.remove();
    document.documentElement.removeAttribute('data-ebn');
    for (const e of src.values()) { e.copy?.remove(); e.copy = null; }
  }
  globalThis.EBN = {
    /* o : { active, pal, img } ; load(url) -> Promise<texte CSS> */
    set(o, load) {
      loader = load || loader;
      const newPal = PAL[o.pal] || PAL.anthracite;
      if (newPal !== P) {
        P = newPal;
        cache = new Map();
        if (on) {
          stop();
          for (const e of document.querySelectorAll(HAS)) seen.delete(e);
        }
      }
      opt = o;
      if (!o.active) stop();
      else if (!on) start();
      else base.textContent = baseCss(o);
    },
    convert
  };
})();
