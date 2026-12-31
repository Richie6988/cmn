/* Say my name — application 100 % statique, données dans data/names.js, état dans localStorage. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const N = window.NAMES || [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const letters = s => strip(s).replace(/[^a-z]/g, '');
/* Langue : choix enregistré, sinon celle du navigateur (français, sinon anglais). Clés de traduction = texte français (js/i18n.js). */
const LANG = (() => { try { const l = JSON.parse(localStorage.getItem('saymyname.v1') || '{}').lang; if (l === 'fr' || l === 'en') return l; } catch (e) { /* */ } return /^fr\b/i.test((navigator.languages || [])[0] || navigator.language || '') ? 'fr' : 'en'; })();
const DICT = LANG === 'fr' ? {} : (window.I18N || {})[LANG] || {};
const L = (s, ...v) => { let r = DICT[s] ?? s; v.forEach((x, i) => { r = r.split('{' + i + '}').join(x); }); return r; };
const LOC = LANG === 'fr' ? 'fr-FR' : /^en/i.test(navigator.language || '') ? navigator.language : 'en-GB';
document.documentElement.lang = LANG;
const fmt = n => Number(n).toLocaleString(LOC);
const many = n => LANG === 'fr' ? n > 1 : n !== 1;
const PL = (n, one, more, ...v) => L(many(n) ? more : one, fmt(n), ...v);
const Q = s => L('« {0} »', s);
const ori = o => LANG === 'fr' ? o : String(o).replace(/[^\/+]+/g, p => p.replace(p.trim(), L(p.trim())));
const fete = f => LANG === 'fr' ? f : String(f).replace(/[^\d\s]+$/, m => L(m));
const kg = w => LANG === 'fr' ? String(w).replace('.', ',') : String(w);
const MEAN = LANG === 'en' && window.MEAN_EN || {};
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lcFirst = s => !s || /^(Dieu|Yahvé|Allah|Seigneur|God|Yahweh|Lord|Christ|Easter|Christmas|June|Saint|Ireland|Alsatian|African|Arabic|Basque|Breton|English|French|German|Germanic|Hawaiian|Hispanic|Irish|Italian|Latin|Occitan|Portuguese|Provençal|Russian|Scandinavian|Spanish|Turkish|West|Welsh|Greek|Celtic|Roman|Slavic|Jewish|Jean|Marie|Pierre|Anne|Lou|Lili|Lilly|Lily|Léo|Marc|Mohamed|Fatima|François)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const G_LABEL = { F: L('Fille'), M: L('Garçon'), X: L('Mixte') };
const REL = { chr: L('Saint du calendrier'), bib: L('Biblique'), isl: L('Connotation musulmane'), hin: L('Hindoue'), myt: L('Mythologie') };
const ICON = {
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M5 16l4.5-5.5 3.5 3 6-7.5"/></svg>',
  explore: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
  swipe: '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="17" rx="3"/><path d="M3 7v10M21 7v10"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.4 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.8 0 6.1 3.8 4.7 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  lab: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  bets: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.4 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.8 0 6.1 3.8 4.7 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  say: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg>',
};
const TABS = [['swipe', L('Swipe')], ['explore', L('Explorer')], ['list', L('Ma liste')], ['lab', L('Labo')], ['bets', L('Paris')]];

/* Mascotte : une bulle de BD qui « dit » les prénoms. v = accessoires (b nœud, t mèche, w yeux rieurs, o bouche ronde, q point d'interrogation, s étincelles) */
function MASCOT(v = '', c = 'var(--pink)') {
  const o = 'stroke="#2B1D3F" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  return `<svg class="masc" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M40 22H60C78 22 88 32 88 49C88 66 78 76 60 76H42L25 90L29 73C19 69 12 61 12 49C12 32 22 22 40 22Z" fill="${c}" ${o}/>
    ${v.includes('t') ? `<path d="M47 22C43 11 54 5 60 12" fill="none" ${o}/>` : ''}
    ${v.includes('b') ? `<path d="M70 23L58 14V32ZM70 23L82 14V32Z" fill="#FFE27A" ${o}/><circle cx="70" cy="23" r="4" fill="#FFE27A" ${o}/>` : ''}
    ${v.includes('w') ? `<path d="M32 48Q38 41 44 48M56 48Q62 41 68 48" fill="none" ${o}/>` : '<circle cx="38" cy="47" r="4.6" fill="#2B1D3F"/><circle cx="62" cy="47" r="4.6" fill="#2B1D3F"/><circle cx="39.6" cy="45.4" r="1.5" fill="#fff"/><circle cx="63.6" cy="45.4" r="1.5" fill="#fff"/>'}
    <ellipse cx="28" cy="57" rx="5.5" ry="3.4" fill="#FF6F9F" opacity=".6"/><ellipse cx="72" cy="57" rx="5.5" ry="3.4" fill="#FF6F9F" opacity=".6"/>
    ${v.includes('o') ? '<ellipse cx="50" cy="59" rx="4" ry="5" fill="#2B1D3F"/>' : `<path d="M43 56Q50 64 57 56" fill="none" ${o}/>`}
    ${v.includes('q') ? '<path d="M83 8c0-5 9-5 9 0 0 4-5 4-5 8M87 22v.5" fill="none" stroke="#2B1D3F" stroke-width="4" stroke-linecap="round"/>' : ''}
    ${v.includes('s') ? `<path d="M92 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM8 16l1.6 4 4 1.6-4 1.6L8 27l-1.6-3.8-4-1.6 4-1.6z" fill="#FFE27A" stroke="#2B1D3F" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
  </svg>`;
}
/* Familles d'origines proposées dans le questionnaire */
const FAMS = [['latin', L('Latine & grecque')], ['hebr', L('Hébraïque')], ['germ', L('Germanique & nordique')], ['celte', L('Celte, bretonne & basque')], ['orient', L('Arabe, turque & perse')], ['world', L('Bout du monde')]];
const FAM_RE = { latin: /^(Latin|Grec|Italien|Espagnol|Portugais|Catalan|Occitan|Français)$/, hebr: /^(Hébraïque|Araméen|Babylonien)$/, germ: /^(Germanique|Scandinave|Anglo-Saxon|Slave)$/, celte: /^(Celte|Breton|Basque|Gaélique)$/, orient: /^(Arabe|Turc|Perse|Berbère)$/ };
const famOf = o => Object.keys(FAM_RE).find(k => FAM_RE[k].test(o)) || 'world';

/* ---------- Pré-calculs sur la base ---------- */
const byName = new Map(), byStrip = new Map(), groups = new Map(), ggroups = new Map(), fams = new Map();
const originCount = new Map();
N.forEach((x, i) => {
  x.i = i; x.s = strip(x.n); x.len = letters(x.n).length;
  x.op = x.o.split(/\s*[\/+]\s*/).map(s => s.trim()).filter(Boolean);
  x.po = x.op[0];
  x.fa = famOf(x.po);
  x.ms = strip(x.m); x.os = strip(x.o); x.gk = x.k + '|' + x.g;
  x.ms2 = LANG === 'fr' ? '' : strip(MEAN[x.m] || ''); x.os2 = LANG === 'fr' ? '' : strip(ori(x.o));
  byName.set(x.n, x); byStrip.set(x.s, x);
  if (!groups.has(x.k)) groups.set(x.k, []); groups.get(x.k).push(x);
  if (!ggroups.has(x.gk)) ggroups.set(x.gk, []); ggroups.get(x.gk).push(x);
  if (!fams.has(x.fam)) fams.set(x.fam, []); fams.get(x.fam).push(x);
  x.op.forEach(o => originCount.set(o, (originCount.get(o) || 0) + 1));
});
['F', 'M'].forEach(g => {
  N.filter(x => x.g === g || x.g === 'X').sort((a, b) => b.l - a.l).forEach((x, i) => { if (x.g === g || !x.rk) x.rk = i + 1; });
});
/* Familles de racine (Matthieu, Mathieu, Matthew, Mateo, Mahé…) : même famille dans la base, même sens et même début, ou « forme de … » */
const roots = new Map();
{
  const par = new Map(), find = a => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par.set(a, b); };
  const byFam = new Map(), byCore = new Map();
  const REF = /(?:forme|diminutif|variante|derive|feminin|masculin|hypocoristique|contraction|abreviation|equivalent|version)[^:;,.()]*?\bd(?:e |'|’)\s*([a-z][a-z-]+)/g;
  const simple = N.filter(x => !x.c); simple.forEach(x => par.set(x, x));
  simple.forEach(x => {
    if (byFam.has(x.fam)) join(x, byFam.get(x.fam)); else byFam.set(x.fam, x);
    let c = x.ms; if (c.includes(':')) c = c.slice(c.lastIndexOf(':') + 1); c = c.split(/[,;(]/)[0].replace(/[«»"]/g, '').trim();
    const key = c + '|' + x.k.slice(0, 3); if (c.length >= 4) { if (byCore.has(key)) join(x, byCore.get(key)); else byCore.set(key, x); }
    for (const m of x.ms.matchAll(REF)) { const y = byStrip.get(m[1]); if (y && !y.c) join(x, y); }
  });
  simple.forEach(x => { x.rt = find(x); if (!roots.has(x.rt)) roots.set(x.rt, []); roots.get(x.rt).push(x); });
  N.forEach(x => { if (x.c) x.rts = new Set(x.n.split(/[-\s]+/).map(p => (byStrip.get(strip(p)) || {}).rt).filter(Boolean)); });
}
function kin(x) {
  if (x.c) return N.filter(y => y !== x && y.c && y.rts.size === x.rts.size && [...y.rts].every(r => x.rts.has(r)));
  return [...(roots.get(x.rt) || []).filter(y => y !== x), ...N.filter(y => y.c && y.rts.has(x.rt))];
}
// popularité ramenée à l'essentiel : 3 niveaux
const lvl = x => x.l && x.rk <= 100 ? 3 : x.l >= 150 ? 2 : 1;
const lvlTxt = x => ['', x.t > 20000 ? L('Rétro') : L('Rare'), L('Discret'), L('Populaire')][lvl(x)];
const meter = lv => `<span class="meter" data-l="${lv}" aria-hidden="true"><i></i><i></i><i></i></span>`;
const popHTML = x => `<span class="popm">${meter(lvl(x))}${lvlTxt(x)}</span>`;
const ORIGINS = [...originCount.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
const findName = s => byName.get(s) || byStrip.get(strip(String(s).trim()));

/* ---------- État ---------- */
const KEY = 'saymyname.v1';
const DEFAULT_RULES = { gs: '', banLetters: '', banStart: '', banEnd: '', mustStart: '', noCompound: false, exFam: [], exRel: [], minLen: 0, maxLen: 0, pop: 'all', sameInitial: false, rhyme: false, sibInitial: false, sibEnd: false };
function fixRules(r) {
  const raw = r && typeof r === 'object' ? r : {};
  r = { ...DEFAULT_RULES, ...raw };
  if (typeof raw.gs !== 'string') r.gs = { F: 'FX', M: 'MX', X: 'X' }[raw.g] || ''; // ancien format : « fille » comprenait les mixtes
  r.gs = ['F', 'M', 'X'].filter(k => r.gs.includes(k)).join(''); if (r.gs.length === 3) r.gs = ''; delete r.g;
  const A = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  r.exFam = A(r.exFam).filter(k => FAMS.some(f => f[0] === k)); r.exRel = A(r.exRel).filter(k => k in REL);
  ['banLetters', 'banStart', 'banEnd', 'mustStart'].forEach(k => { r[k] = typeof r[k] === 'string' ? r[k].slice(0, 80) : ''; });
  ['minLen', 'maxLen'].forEach(k => { r[k] = Math.max(0, Math.min(15, +r[k] || 0)); });
  ['noCompound', 'sameInitial', 'rhyme', 'sibInitial', 'sibEnd'].forEach(k => { r[k] = !!r[k]; });
  if (!['all', 'top', 'notop', 'rare'].includes(r.pop)) r.pop = 'all';
  delete r.exOrigins; delete r.onlyOrigins;
  return r;
}
const newProfile = name => ({ name, likes: [], nopes: [], supers: [] });
let S = { rules: { ...DEFAULT_RULES }, profiles: { A: newProfile('Parent 1'), B: newProfile('Parent 2') }, active: 'A', duo: false, list: [], elo: {}, surname: '', pool: null, deckMode: 'mix', group: true, sort: 'recent', removed: [], votes: {}, me: '', onb: false, sibs: '', styleOn: true };
try { const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('prenomz.v1')); if (saved) S = { ...S, ...saved }; } catch (e) { /* état neuf */ }
{ const A = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  S.rules = fixRules(S.rules);
  S.list = A(S.list); S.removed = A(S.removed); S.onb = !!S.onb;
  if (!['recent', 'rare', 'az', 'random'].includes(S.sort)) S.sort = 'recent';
  if (!S.elo || typeof S.elo !== 'object') S.elo = {};
  if (S.pool && (typeof S.pool !== 'object' || !S.pool.id)) S.pool = null;
  if (S.pool) { S.pool.bets = Array.isArray(S.pool.bets) ? S.pool.bets.filter(b => b && typeof b === 'object') : []; S.pool.cands = A(S.pool.cands); }
  if (S.active !== 'B') S.active = 'A'; if (typeof S.surname !== 'string') S.surname = '';
  if (typeof S.sibs !== 'string') S.sibs = ''; S.styleOn = S.styleOn !== false; delete S.instOff;
  if (!S.profiles || typeof S.profiles !== 'object') S.profiles = {}; }
if (!Array.isArray(S.removed)) S.removed = []; if (!S.votes || typeof S.votes !== 'object') S.votes = {};
['A', 'B'].forEach(k => { const p = S.profiles[k] = { ...newProfile('Parent ' + (k === 'A' ? 1 : 2)), ...(S.profiles && S.profiles[k] || {}) }; ['likes', 'nopes', 'supers'].forEach(f => { if (!Array.isArray(p[f])) p[f] = []; }); });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* quota */ } };
const P = () => S.profiles[S.active];
const other = () => S.profiles[S.active === 'A' ? 'B' : 'A'];
const inList = n => S.list.includes(n);
const joinNames = a => a.length < 2 ? a.join('') : L('{0} et {1}', a.slice(0, -1).join(', '), a[a.length - 1]);

/* ---------- Fratrie : les prénoms des aînés ---------- */
let SIB = [];
function parseSibs() {
  const out = [];
  String(S.sibs || '').split(/[,;\/&+]+|\s+(?:et|and)\s+/i).map(s => s.trim()).filter(Boolean).forEach(t => {
    (findName(t) || !/\s/.test(t) ? [t] : t.split(/\s+/)).forEach(n => { const x = findName(n), l = letters(n); if (l && out.length < 6) out.push({ n: x ? x.n : n.charAt(0).toUpperCase() + n.slice(1), x, l }); });
  });
  SIB = out;
}
parseSibs();
const sibSeed = () => SIB.filter(s => s.x).map(s => s.x.n);
function sibInfo(x) {
  if (!SIB.length) return null;
  const l = letters(x.n), notes = [], who = f => SIB.filter(f).map(s => s.n);
  let a;
  if ((a = who(s => s.l === l || (s.x && (s.x.k === x.k || (!x.c && s.x.rt && s.x.rt === x.rt))))).length) notes.push([0, L('Même racine que {0}', joinNames(a))]);
  if ((a = who(s => s.l[0] === l[0])).length) notes.push([0, L('Même initiale que {0}', joinNames(a))]);
  if ((a = who(s => s.l.slice(-1) === l.slice(-1))).length) notes.push([0, L('Même dernière lettre que {0}', joinNames(a))]);
  if ((a = who(s => s.x && s.x.fa === x.fa)).length) notes.push([1, L('Même univers que {0} ({1})', joinNames(a), FAMS.find(f => f[0] === x.fa)[1])]);
  if (!notes.some(n => !n[0])) notes.push([1, L('Ça sonne bien ensemble')]);
  return { line: joinNames([...SIB.map(s => s.n), x.n]), notes };
}

/* ---------- Utilitaires UI ---------- */
let toastT;
function toast(msg, action, fn) {
  const t = $('#toast'); t.textContent = msg;
  if (action) { const b = document.createElement('button'); b.className = 'tact'; b.textContent = action; b.onclick = () => { t.classList.remove('on'); fn(); }; t.appendChild(b); }
  t.classList.toggle('long', msg.length > 60); t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), action ? 5000 : Math.max(2600, msg.length * 50));
}
const fmtDate = (d, opt) => d ? new Date(d + 'T12:00:00').toLocaleDateString(LOC, opt) : '';
/* Prononciation : fichier audio du prénom (lisible partout, Brave compris), sinon synthèse vocale du navigateur, et inversement */
const clip = n => 'audio/' + [...new TextEncoder().encode(n)].map(b => b.toString(16).padStart(2, '0')).join('') + '.mp3';
let AU = null, ttsDead = false;
const noSound = () => toast(L('Pas de son ? Vérifiez le volume et le mode silencieux.'));
function playClips(names, fail) {
  const q = names.filter(n => byName.has(n));
  if (!q.length || typeof Audio === 'undefined') return fail();
  if (!AU) AU = new Audio();
  let i = 0, failed = false;
  const bad = () => { if (!failed) { failed = true; fail(); } };
  const next = () => { if (i >= q.length) return; AU.src = clip(q[i++]); const p = AU.play(); if (p && p.catch) p.catch(e => { if (e.name !== 'AbortError') bad(); }); };
  AU.onended = () => setTimeout(next, 300);
  AU.onerror = bad;
  next();
}
function speak(texts, fail) {
  const ss = window.speechSynthesis;
  if (ttsDead || !ss || typeof SpeechSynthesisUtterance === 'undefined') return fail();
  const vs = ss.getVoices(), lc = s => s.toLowerCase().replace('_', '-');
  const v = vs.find(v => lc(v.lang) === lc(LOC)) || vs.find(v => lc(v.lang).startsWith(LANG));
  let started = false;
  const go = () => texts.forEach(t => { const u = new SpeechSynthesisUtterance(t); u.lang = LOC; u.rate = .9; try { if (v) u.voice = v; } catch (e) {} u.onstart = () => { started = true; }; ss.speak(u); });
  if (ss.speaking || ss.pending) { ss.cancel(); setTimeout(go, 150); } else go(); // Android ignore un speak() collé à cancel()
  if (ss.paused) ss.resume();
  // Brave et certains Android acceptent speak() sans jamais parler : on bascule sur l'audio
  setTimeout(() => { if (!started) { ttsDead = true; ss.cancel(); fail(); } }, 1800);
}
// names : prénoms de la base à lire en fichier audio ; sentence : le texte dit plus que les prénoms
function say(texts, names = [], sentence = false) {
  texts = [].concat(texts);
  if (AU) AU.pause();
  if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
  if (names.length && !sentence && !S.surname.trim()) playClips(names, () => speak(texts, noSound));
  else speak(texts, () => playClips(names, noSound));
}
const sayName = n => say(fullName(n), [n]);
function askName() {
  const p = P();
  if (/^Parent [12]$/.test(p.name)) {
    const v = (prompt(L('Votre prénom ? (vos proches sauront de qui vient le lien)'), '') || '').trim().slice(0, 30);
    if (v) { p.name = v; save(); renderProfileBtn(); }
  }
  return p.name;
}
const fullName = n => (n + ' ' + (S.surname || '')).trim();
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
const baseUrl = () => location.origin + location.pathname;
async function shareLink(url, text, title) {
  if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + '\n' + url); toast(L('Lien copié dans le presse-papiers 📋')); }
  catch (e) { prompt(L('Copiez ce lien :'), url); }
}

/* ---------- Règles de gestion ---------- */
const parseList = s => String(s || '').split(/[,;\s]+/).map(letters).filter(Boolean);
function vowelsEnd(s) { return /[aeiouy]$/.test(s); }
function passRules(x, r = S.rules) {
  if (r.gs && !r.gs.includes(x.g)) return false;
  const L = letters(x.n);
  if (r.banLetters) { for (const ch of letters(r.banLetters)) if (L.includes(ch)) return false; }
  if (r.banStart) { for (const e of parseList(r.banStart)) if (L.startsWith(e)) return false; }
  if (r.banEnd) { for (const e of parseList(r.banEnd)) if (L.endsWith(e)) return false; }
  if (r.mustStart) { const st = parseList(r.mustStart); if (st.length && !st.some(e => L.startsWith(e))) return false; }
  if (r.noCompound && x.c) return false;
  if (r.exFam.length && x.fa && r.exFam.includes(x.fa)) return false;
  if (r.exRel.length && x.rel.some(t => r.exRel.includes(t))) return false;
  const mn = r.maxLen ? Math.min(r.minLen, r.maxLen) : r.minLen, mx = r.maxLen ? Math.max(r.minLen, r.maxLen) : 0;
  if (mn && x.len < mn) return false;
  if (mx && x.len > mx) return false;
  if (r.pop === 'top' && x.rk > 100) return false;
  if (r.pop === 'notop' && x.rk <= 100) return false;
  if (r.pop === 'rare' && x.l >= 150) return false;
  const sn = letters(S.surname);
  if (sn) {
    if (r.sameInitial && L[0] === sn[0]) return false;
    if (r.rhyme && L.slice(-2) === sn.slice(-2)) return false;
  }
  for (const s of SIB) {
    if (s.l === L || (s.x && (s.x.k === x.k || (x.c ? x.rts.has(s.x.rt) : s.x.rt && s.x.rt === x.rt)))) return false;
    if (r.sibInitial && s.l[0] === L[0]) return false;
    if (r.sibEnd && s.l.slice(-1) === L.slice(-1)) return false;
  }
  return true;
}
function activeRuleCount() {
  const r = S.rules; let c = 0;
  ['banLetters', 'banStart', 'banEnd', 'mustStart'].forEach(k => r[k] && c++);
  if (r.gs) c++; if (r.noCompound) c++; c += r.exFam.length ? 1 : 0; c += r.exRel.length ? 1 : 0;
  if (r.minLen || r.maxLen) c++; if (r.pop !== 'all') c++; if (r.sameInitial) c++; if (r.rhyme) c++;
  if (SIB.length) c++; if (r.sibInitial) c++; if (r.sibEnd) c++;
  return c;
}

/* ---------- Harmonie prénom + nom ---------- */
const BAD_INI = LANG === 'fr' ? ['WC', 'PQ', 'QI', 'PD', 'FN', 'CC', 'BB', 'VD', 'QQ'] : ['BS', 'PP', 'PU', 'FU', 'BM', 'WC', 'BO', 'DD', 'VD'];
function syll(s) { s = letters(s); if (s.length > 3) s = s.replace(/e$/, ''); s = s.replace(/i([ae])(?=l|n|r|s|$)/g, 'i_$1'); return Math.max(1, (s.match(/[aeiouy]+/g) || []).length); }
const hCache = new Map();
function harmony(x) {
  const s = letters(S.surname); if (!s) return null;
  const ck = s + '|' + x.n; if (hCache.has(ck)) return hCache.get(ck);
  const res = harmony0(x, s); hCache.set(ck, res); return res;
}
function harmony0(x, s) {
  const f = letters(x.n); let score = 100; const notes = [];
  if (vowelsEnd(f) && /^[aeiouyh]/.test(s)) { score -= 15; notes.push(L('Hiatus : la voyelle finale bute sur le nom')); }
  else if (!vowelsEnd(f) && f.slice(-1) === s[0]) { score -= 10; notes.push(L('Les deux sons se collent à la jonction')); }
  if (f.slice(-2) === s.slice(-2)) { score -= 22; notes.push(L('Rime avec le nom de famille')); }
  if (s.includes(f) || f.includes(s)) { score -= 25; notes.push(L('Le prénom et le nom se répètent')); }
  const a = syll(f), b = syll(s);
  if (a >= 4 && b >= 3) { score -= 15; notes.push(L('Ensemble long à prononcer')); }
  if (a === 1 && b === 1) { score -= 10; notes.push(L('Un peu sec : deux syllabes uniques')); }
  if (a === b && a > 1) { score -= 6; notes.push(L('Même nombre de syllabes : rythme un peu plat')); }
  const ini = (f[0] + s[0]).toUpperCase();
  if (BAD_INI.includes(ini)) { score -= 12; notes.push(L('Initiales {0}. : gare aux surnoms', ini[0] + '.' + ini[1])); }
  if (f[0] === s[0]) notes.push(L('Allitération (même initiale) : effet signature'));
  if (!notes.length) notes.push(L('Enchaînement fluide, rythme contrasté 👌'));
  return { score: Math.max(5, Math.min(100, score)), notes };
}

/* ---------- Votre style : ce que disent vos oui et vos non ---------- */
const feats = x => { const e = letters(x.n).slice(-1), lv = lvl(x); return ['o' + x.fa, 'n' + (x.len <= 4 ? 's' : x.len <= 6 ? 'm' : 'l'), 'e' + (e === 'y' ? 'i' : /[aeiou]/.test(e) ? e : /[nm]/.test(e) ? 'n' : 'c'), 'p' + (lv === 1 && x.t > 20000 ? 'r' : lv), x.c ? 'c1' : 'c0']; };
const BASE = new Map(); N.forEach(x => { x.ft = feats(x); x.ft.forEach(f => BASE.set(f, (BASE.get(f) || 0) + 1 / N.length)); });
const TRAIT = { olatin: L('Latins & grecs'), ohebr: L('Hébraïques'), ogerm: L('Germaniques & nordiques'), ocelte: L('Celtes'), oorient: L('Arabes, turcs & perses'), oworld: L('Du bout du monde'), ns: L('Courts'), nl: L('Longs'), ea: L('En -a'), eo: L('En -o'), ei: L('En -i ou -y'), ee: L('En -e ou -é'), eu: L('En -u'), en: L('En -n'), ec: L('En consonne'), p3: L('Populaires'), p2: L('Discrets'), p1: L('Rares'), pr: L('Rétro'), c1: L('Composés') };
const ARCH = { p1: L('Pépite rare'), pr: L('Rétro chic'), p3: L("Dans l'air du temps"), p2: L('Discret & chic'), ns: L('Court & doux'), nl: L('Grand romantique'), olatin: L('Classique latin'), ohebr: L('Racines anciennes'), ogerm: L('Esprit nordique'), ocelte: L('Âme celte'), oorient: L("Soleil d'Orient"), oworld: L('Globe-trotter'), ea: L('Tout en douceur'), eo: L('Pétillant'), ei: L('Espiègle'), ee: L('Tout en finesse'), en: L('Bien ancré'), ec: L('Du caractère'), c1: L('Duo de prénoms') };
const judgedN = p => p.likes.length + p.supers.length + p.nopes.length;
const styleReady = (p, seed = 0) => p.likes.length + p.supers.length + seed >= 2 && judgedN(p) + seed * 4 >= 8;
function styleOf(p, seed = []) {
  const like = new Map(), nope = new Map(); let nl = 0, nn = 0;
  const add = (m, n, w) => { const x = findName(n); if (!x) return 0; x.ft.forEach(f => m.set(f, (m.get(f) || 0) + w)); return w; };
  p.likes.forEach(n => { nl += add(like, n, 1); }); p.supers.forEach(n => { nl += add(like, n, 2); }); seed.forEach(n => { nl += add(like, n, 1); });
  p.nopes.forEach(n => { nn += add(nope, n, 1); });
  const w = new Map(), a = 3;
  BASE.forEach((b, f) => w.set(f, Math.log(((like.get(f) || 0) + a * b) / (nl + a)) - Math.log(((nope.get(f) || 0) + a * b) / (nn + a))));
  return { w, like, nope, n: judgedN(p) + seed.length * 4 };
}
function traitsOf(m) {
  const pos = [], neg = [];
  m.w.forEach((v, f) => { if (!TRAIT[f]) return; if (v >= .4 && (m.like.get(f) || 0) >= 2) pos.push([f, v]); else if (v <= -.4 && (m.nope.get(f) || 0) >= 3) neg.push([f, v]); });
  pos.sort((a, b) => b[1] - a[1]); neg.sort((a, b) => a[1] - b[1]);
  const p = pos.slice(0, 4).map(a => a[0]);
  return { pos: p, neg: neg.slice(0, 3).map(a => a[0]), arch: ARCH[p.find(f => ARCH[f])] || L('Éclectique') };
}
// la pile : un peu de hasard, un peu de popularité, et de plus en plus votre style
function rankPool(pool) {
  const p = P(), seed = sibSeed(), m = S.styleOn && styleReady(p, seed.length) ? styleOf(p, seed) : null, k = m ? Math.min(1, (m.n - 6) / 30) * .6 : 0;
  const o = k && S.duo && styleReady(other()) ? styleOf(other()) : null; // à deux, le style de l'autre compte pour moitié
  const sc = x => { let s = 0; x.ft.forEach(f => { s += m.w.get(f) || 0; if (o) s += .5 * (o.w.get(f) || 0); }); return Math.max(-2, Math.min(2, s)); };
  // tirage pondéré (Efraimidis-Spirakis) : les prénoms connus d'abord, puis, à popularité égale, ceux qui vous ressemblent
  pool = pool.map(x => [x, Math.log(Math.random()) / (Math.pow(1 + Math.log10(x.l + 10), 12) * (k ? Math.exp(k * sc(x)) : 1))]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  // en mode duo, glisser en priorité les prénoms que l'autre parent a aimés (sans dire lesquels !)
  if (S.duo) { const ol = new Set([...other().likes, ...other().supers]); const a = pool.filter(x => ol.has(x.n)), b = pool.filter(x => !ol.has(x.n)); pool = []; while (a.length || b.length) { if (b.length) pool.push(...b.splice(0, 3)); if (a.length) pool.push(a.shift()); } }
  return pool;
}

/* ---------- Surnoms et test de la cour de récré ---------- */
const NICK = new Map(String(window.NICKS || '').split('|').filter(Boolean).map(s => { const [k, v] = s.split(':'); return [k, v ? v.split(',') : []]; }));
const DIMS = new Map(); // diminutifs déclarés dans la base (« diminutif de Louise »)
N.forEach(y => { const m = y.ms.match(/(?:diminutif|hypocoristique|forme courte)[^;:.]*/); if (!m) return; for (const w of m[0].matchAll(/\b([a-z][a-z-]{2,})\b/g)) { const x = byStrip.get(w[1]); if (x && x !== y && x.n.length > y.n.length) { if (!DIMS.has(x)) DIMS.set(x, []); DIMS.get(x).push(y.n); } } });
function nicks(x) {
  if (x.c) return [];
  if (NICK.has(x.s)) return NICK.get(x.s);
  const out = new Set(DIMS.get(x) || []);
  (fams.get(x.fam) || []).forEach(y => { if (y !== x && !y.c && y.len <= Math.min(5, x.len - 2) && letters(y.n).slice(0, 2) === letters(x.n).slice(0, 2) && (x.g === 'X' || y.g === x.g || y.g === 'X')) out.add(y.n); });
  return [...out].slice(0, 4);
}
const TEASE = LANG === 'fr' ? [[/ouille$/, 'nouille, andouille'], [/otte$/, 'carotte, crotte'], [/ette$/, 'crevette, pipette'], [/[^eu]ille$/, 'chenille, quille'], [/elle$/, 'poubelle, vaisselle'], [/ine$/, 'sardine, tartine'], [/oche$/, 'moche, cloche'], [/ouche$/, 'mouche, babouche'], [/oule$/, 'boule, poule'], [/a(?:ce|sse)$/, 'limace, grimace'], [/oire$/, 'passoire, baignoire'], [/(?:ique|ic|ik)$/, 'bourrique, moustique'], [/ules?$/, 'ridicule, pustule'], [/[^oe]us$/, 'minus, cactus'], [/ien$/, 'chien, vaurien'], [/on$/, 'cochon, cornichon'], [/(?:[^ie]in|ain|ein)$/, 'lapin, crétin'], [/ard?$/, 'canard, ringard'], [/(?:o|ot|aud|eau|ault?)$/, 'zéro, asticot'], [/oux?$/, 'pou, fou'], [/eux?$/, 'morveux, peureux'], [/ie$/, 'chipie']]
  : [[/arte?$/, 'fart'], [/(?:oo|ou|ew|ue)$/, 'poo'], [/(?:ick|ic|ik|ique)$/, 'sick, thick'], [/(?:elly|ellie|eli)$/, 'smelly, belly'], [/ig$/, 'pig'], [/(?:at|att|atte)$/, 'fat, rat'], [/(?:ummy|umi)$/, 'dummy'], [/ug$/, 'slug'], [/in[kc]$/, 'stink'], [/(?:ot|ott|otte)$/, 'snot'], [/ob$/, 'slob'], [/(?:oon|une)$/, 'baboon, goon'], [/ard$/, 'lard'], [/(?:ail|aile|ayle)$/, 'snail'], [/ope$/, 'dope'], [/esse?$/, 'mess'], [/(?:ary|arry|arie)$/, 'hairy, scary'], [/(?:ane|aine|ain)$/, 'pain, drain'], [/(?:ony|oni)$/, 'phony, bony'], [/(?:illy|illie|ili)$/, 'silly']];
function playground(x) {
  const s = letters(x.n), out = [], t = TEASE.find(([re]) => re.test(s));
  out.push(t ? [0, L('Peut rimer avec : {0}', t[1]), L('rime avec {0}', t[1].split(', ')[0])] : [1, L('Pas de rime moqueuse évidente')]);
  const k = x.g === 'X' ? 24 : 12, b = x.g === 'X' ? 660000 : 330000, pc = 1 - Math.pow(1 - x.l / b, k); // ~660 000 naissances par an en France, classes de 24
  out.push(pc >= .1 ? [0, L('Homonyme dans sa classe : environ 1 chance sur {0}', Math.round(1 / pc)), L('homonyme : 1 classe sur {0}', Math.round(1 / pc))] : [1, L('Peu de risque d’avoir un homonyme en classe')]);
  const sp = groups.get(x.k).length; if (sp >= 3) out.push([0, L('{0} orthographes : il faudra souvent l’épeler', sp), L('{0} orthographes', sp)]);
  return out;
}
const checksHTML = a => `<ul class="checks">${a.map(([ok, t]) => `<li class="${ok ? 'ok' : 'warn'}">${esc(t)}</li>`).join('')}</ul>`;

/* ---------- Historique des naissances (de 1900 à la dernière année publiée, par périodes de 5 ans) ---------- */
const A62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', LASTY = window.HIST_Y || 2021;
const BIN0 = i => 1900 + 5 * i, BIN1 = i => Math.min(BIN0(i) + 4, LASTY), binTxt = i => BIN0(i) === BIN1(i) ? String(BIN0(i)) : BIN0(i) + '-' + BIN1(i), binMid = i => (BIN0(i) + BIN1(i) + 1) / 2;
function histOf(x) {
  if (x.h !== undefined) return x.h;
  const s = (window.HIST || {})[x.n]; if (!s) return (x.h = null);
  const [pk, fy, gp, md, br, by, r21, sh] = s.split('|'), peak = +pk, pts = [...sh].map(c => A62.indexOf(c) / 61 * peak);
  return (x.h = { peak, first: +fy, girls: +gp, median: +md, best: +br, bestY: +by, r21: +r21, pts, peakI: pts.indexOf(Math.max(...pts)) });
}
const ord = (n, fem) => LANG === 'fr' ? (n === 1 ? (fem ? '1re' : '1er') : n + 'e') : n + ((n % 100 > 10 && n % 100 < 14) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function spark(h) { // mini-courbe pour la carte : tracé discret, période actuelle en couleur
  if (!h) return ''; const W = 64, H = 18, mx = Math.max(...h.pts) || 1, e = h.pts.length - 1, X = i => (i / e * (W - 4) + 2).toFixed(1), Y = v => (H - 2 - v / mx * (H - 4)).toFixed(1);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${h.pts.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/><circle cx="${X(e)}" cy="${Y(h.pts[e])}" r="2.6"/></svg>`;
}
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= v); }
function drawChart(fig, h, name) {
  const W = Math.max(260, Math.round(fig.clientWidth)), H = 220, m = { l: 46, r: 16, t: 28, b: 28 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  const ym = niceMax(h.peak), e = h.pts.length - 1, X = yr => m.l + (yr - 1900) / (LASTY + 1 - 1900) * iw, Y = v => m.t + ih - v / ym * ih, px = i => X(binMid(i));
  const line = h.pts.map((v, i) => (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const grid = [0, ym / 2, ym].map(v => `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('');
  const ticks = [1900, 1925, 1950, 1975, 2000, LASTY].map(y => `<text class="ax" x="${X(y + .5)}" y="${H - 8}" text-anchor="middle">${y}</text>`).join('');
  const pi = h.peakI, plx = Math.min(Math.max(px(pi), m.l + 40), W - m.r - 40);
  fig.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${grid}${ticks}
    <path class="ar" d="${line}L${px(e).toFixed(1)} ${Y(0)}L${px(0).toFixed(1)} ${Y(0)}Z"/><path class="ln" d="${line}"/>
    <circle class="pk" cx="${px(pi)}" cy="${Y(h.pts[pi])}" r="4.5"/><text class="pl" x="${plx}" y="${Math.max(12, Y(h.pts[pi]) - 11)}" text-anchor="middle">${L('Sommet {0}', binTxt(pi))}</text>
    <line class="hx" y1="${m.t}" y2="${m.t + ih}" visibility="hidden"/><circle class="hd" r="4.5" visibility="hidden"/></svg><div class="htip" hidden><b></b><span></span></div>`;
  const svg = fig.querySelector('svg'), hx = svg.querySelector('.hx'), hd = svg.querySelector('.hd'), tip = fig.querySelector('.htip');
  let cur = -1;
  const show = i => {
    cur = Math.max(0, Math.min(e, i)); const x = px(cur), y = Y(h.pts[cur]);
    hx.setAttribute('x1', x); hx.setAttribute('x2', x); hx.setAttribute('visibility', 'visible'); hd.setAttribute('cx', x); hd.setAttribute('cy', y); hd.setAttribute('visibility', 'visible');
    tip.firstChild.textContent = L('≈ {0} bébés par an', fmt(Math.round(h.pts[cur]))); tip.lastChild.textContent = binTxt(cur); tip.hidden = false;
    tip.style.left = Math.min(Math.max(x - tip.offsetWidth / 2, 0), W - tip.offsetWidth) + 'px'; tip.style.top = Math.max(0, y - tip.offsetHeight - 14) + 'px';
  };
  const hide = () => { cur = -1; hx.setAttribute('visibility', 'hidden'); hd.setAttribute('visibility', 'hidden'); tip.hidden = true; };
  const at = ev => { const r = svg.getBoundingClientRect(), yr = 1900 + ((ev.clientX - r.left) * W / r.width - m.l) / iw * (LASTY + 1 - 1900); return Math.round((yr - 1902.5) / 5); };
  svg.addEventListener('pointermove', e => show(at(e))); svg.addEventListener('pointerdown', e => show(at(e))); svg.addEventListener('pointerleave', hide);
  fig.onfocus = () => show(cur < 0 ? e : cur); fig.onblur = hide;
  fig.onkeydown = ev => { const d = { ArrowLeft: -1, ArrowRight: 1, Home: -99, End: 99 }[ev.key]; if (d) { ev.preventDefault(); show((cur < 0 ? e : cur) + d); } };
}
function openStats(name, back) { // back : ouvert depuis la fiche, la croix y ramène
  const x = findName(name), h = x && histOf(x); if (!h) return;
  const fem = h.girls >= 50, tr = trendOf(x);
  const tile = (k, v, sub = '') => `<div class="tile"><span class="tl">${k}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const tiles = [
    tile(L('Donné'), L('{0} fois', fmt(x.t)), L('depuis 1900')),
    tile(L('En {0}', LASTY), PL(x.l, '{0} bébé', '{0} bébés'), h.r21 ? (fem ? L('{0} des filles', ord(h.r21, 1)) : L('{0} des garçons', ord(h.r21))) : ''),
    tile(L('Au sommet'), binTxt(h.peakI), L('≈ {0} bébés par an', fmt(h.peak))),
    h.best ? tile(L('Meilleur rang'), ord(h.best, fem), L('en {0}', h.bestY)) : '',
    tile(L('Génération'), String(h.median), L('la moitié est née avant')),
    tile(L('Premières traces'), h.first <= 1900 ? L('déjà en 1900') : String(h.first)),
    tr ? tile(L('Tendance'), tr, L('sur 10 ans')) : '',
    h.girls >= 3 && h.girls <= 97 ? `<div class="tile wide"><span class="tl">${L('Filles / garçons')}</span><b>${h.girls} % / ${100 - h.girls} %</b><span class="seg2" aria-hidden="true"><i style="width:${h.girls}%"></i><i style="width:${100 - h.girls}%"></i></span></div>` : '',
  ].join('');
  $('#modalCard').innerHTML = `<button class="icon-btn close" ${back ? `data-open="${esc(x.n)}" aria-label="${L('Retour à la fiche de {0}', esc(x.n))}"` : `data-close aria-label="${L('Fermer')}"`}>✕</button>
    <div class="h-head"><small class="eyebrow">${L('Statistiques')}</small><h2>${L('{0} en chiffres', esc(x.n))}</h2></div>
    <div class="stats-body">
      <p class="muted">${L('Bébés par an en France, en moyenne sur 5 ans.')}</p>
      <figure class="hchart" id="hChart" tabindex="0" role="img" aria-label="${esc(L('Courbe des naissances de {0} de 1900 à {3} : sommet en {1}, environ {2} bébés par an.', x.n, binTxt(h.peakI), fmt(h.peak), LASTY))}"></figure>
      <div class="tiles">${tiles}</div>
      <details class="htable"><summary>${L('Voir les chiffres')}</summary><table><thead><tr><th>${L('Période')}</th><th>${L('Bébés par an')}</th></tr></thead><tbody>${h.pts.map((v, i) => `<tr><td>${binTxt(i)}</td><td>≈ ${fmt(Math.round(v))}</td></tr>`).join('')}</tbody></table></details>
    </div>
    <div class="d-actions"><button class="btn primary" data-open="${esc(x.n)}">${L('Voir la fiche de {0}', esc(x.n))}</button></div>`;
  openModal(); $('#modalCard').scrollTop = 0; drawChart($('#hChart'), h, x.n);
}

/* ---------- Navigation ---------- */
function renderNav() {
  const html = TABS.map(([id, label]) => `<button class="tab" data-tab="${id}">${ICON[id]}<span>${label}</span>${id === 'list' && S.list.length ? `<b class="cnt">${S.list.length}</b>` : ''}</button>`).join('');
  $('#tabs').innerHTML = html; $('#bottomnav').innerHTML = html;
  const cur = currentView();
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === cur));
}
const currentView = () => (location.hash.slice(1) || (S.onb ? 'swipe' : 'start'));
function show(view) {
  if (!$('#view-' + view) || view === 'shared') view = 'swipe';
  document.body.classList.toggle('wiz', view === 'start');
  if (view === 'start') renderWiz();
  if (view === 'explore' && exploreDirty) renderExplore();
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + view));
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === view));
  if (view === 'swipe') renderDeck();
  if (view === 'list') renderList();
  if (view === 'bets') renderBets();
  if (view === 'lab') prepLab();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
let sharedCtx = null;
function leaveShared(view) {
  sharedCtx = null;
  if (location.search) history.pushState(null, '', location.pathname + '#' + view);
  else if (location.hash !== '#' + view) { location.hash = view; return; }
  show(view);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { e.preventDefault(); leaveShared(t.dataset.tab); return; }
  if (e.target.closest('[data-rules]')) { e.preventDefault(); openRules(); return; }
  const a = e.target.closest('a[href^="#"]');
  if (a && location.search && a.getAttribute('href').length > 1) { e.preventDefault(); leaveShared(a.getAttribute('href').slice(1)); }
});
window.addEventListener('hashchange', () => { if (!location.search) show(currentView()); });
window.addEventListener('popstate', () => {
  if ($('#modal').classList.contains('on')) { closeModal(true); return; }
  if (location.search && handleParams()) return;
  sharedCtx = null; show(currentView());
});

function renderProfileBtn() {
  const b = $('#profileBtn');
  b.hidden = !S.duo;
  if (S.duoMode !== 'local') { b.title = L('Espace parents'); b.innerHTML = `<span class="dot a">${esc(P().name[0] || '?')}</span><span class="dot b duo2">${esc(other().name[0] || '?')}</span><span class="l">${L('À deux')}</span>`; return; }
  b.title = L('Changer de parent');
  b.innerHTML = `<span class="dot ${S.active === 'A' ? 'a' : 'b'}">${esc(P().name[0] || '?')}</span><span class="l">${esc(P().name)}</span>`;
}
$('#profileBtn').addEventListener('click', () => { if (S.duoMode !== 'local') return openDuo(); S.active = S.active === 'A' ? 'B' : 'A'; save(); renderProfileBtn(); toast(L("C'est au tour de {0} 👋", P().name)); deck = null; hideKin(); if (currentView() === 'swipe') renderDeck(); renderDuo(); });

/* ---------- Découvrir ---------- */
const ABC = 'abcdefghijklmnopqrstuvwxyz'.split('');
let results = [], shown = 0, randomOrder = null;
const PAGE = 60;
function computeResults() {
  const q = strip($('#q').value.trim());
  let r = N.filter(x => passRules(x) && (!q || x.s.includes(q) || x.os.includes(q) || x.ms.includes(q) || x.ms2.includes(q) || x.os2.includes(q)));
  const sorts = {
    recent: (a, b) => b.l - a.l || b.r - a.r,
    rare: (a, b) => (a.l < 5) - (b.l < 5) || a.l - b.l || b.t - a.t,
    az: (a, b) => a.n.localeCompare(b.n, LANG),
    random: (a, b) => randomOrder[a.i] - randomOrder[b.i],
  };
  if (S.sort === 'random' && !randomOrder) randomOrder = N.map(() => Math.random());
  r.sort(sorts[S.sort] || sorts.recent);
  if (q) r.sort((a, b) => (a.s.startsWith(q) ? 0 : a.s.includes(q) ? 1 : 2) - (b.s.startsWith(q) ? 0 : b.s.includes(q) ? 1 : 2));
  if (S.group) { const seen = new Set(); r = r.filter(x => !seen.has(x.gk) && seen.add(x.gk)); }
  return r;
}
function cardHTML(x) {
  const g = S.group ? ggroups.get(x.gk).filter(y => y !== x && passRules(y)) : [];
  return `<article class="ncard" data-g="${x.g}" data-n="${esc(x.n)}" tabindex="0" role="button" aria-label="${esc(x.n)}, ${G_LABEL[x.g].toLowerCase()}, ${esc(ori(x.o))} : ${esc(mean(x))}">
    <button class="heart ${inList(x.n) ? 'on' : ''}" data-heart="${esc(x.n)}" aria-pressed="${inList(x.n)}" aria-label="${inList(x.n) ? L('Retirer {0} de ma liste', esc(x.n)) : L('Ajouter {0} à ma liste', esc(x.n))}">${ICON.heart}</button>
    <div class="nm"><span>${esc(x.n)}</span></div>
    <div class="meta"><span class="pill g-${x.g}">${G_LABEL[x.g]}</span><span class="pill">${esc(ori(x.po))}</span></div>
    <div class="mean">${esc(mean(x))}</div>
    ${g.length ? `<div class="variants">+ ${esc(g.slice(0, 3).map(y => y.n).join(', '))}${g.length > 3 ? '…' : ''}</div>` : ''}
    <div class="foot">${popHTML(x)}<span>${L('Donné {0} fois', fmt(x.t))}</span></div>
  </article>`;
}
function renderExplore(reset = true) {
  if (reset) { results = computeResults(); shown = 0; $('#grid').innerHTML = ''; exploreDirty = false; }
  const slice = results.slice(shown, shown + PAGE); shown += slice.length;
  $('#grid').insertAdjacentHTML('beforeend', slice.map(cardHTML).join(''));
  const q = $('#q').value.trim();
  $('#resultCount').textContent = results.length ? (q ? PL(results.length, '{0} résultat pour « {1} »', '{0} résultats pour « {1} »', q) : PL(results.length, '{0} fiche', '{0} fiches') + (S.group ? L(', orthographes regroupées') : '')) : '';
  if (!results.length) $('#grid').innerHTML = `<div class="empty" style="grid-column:1/-1">${MASCOT('o', 'var(--lilac)')}<h3>${L('Aucun prénom')}</h3><p>${q ? L('Rien ne correspond à cette recherche avec vos critères.') : L('Aucun prénom ne passe vos critères.')}</p><div class="row center"><button class="btn soft" data-rules>${L('Assouplir mes critères')}</button><a class="btn" href="#lab">${L('Inventer un prénom')}</a></div></div>`;
}
new IntersectionObserver(es => { if (es[0].isIntersecting && shown < results.length && currentView() === 'explore') renderExplore(false); }, { rootMargin: '600px' }).observe($('#sentinel'));
let qT; $('#q').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => renderExplore(), 140); });
$('#groupToggle').addEventListener('change', e => { S.group = e.target.checked; save(); renderExplore(); });
const syncSort = () => $$('#sortSeg button').forEach(b => { b.classList.toggle('on', b.dataset.s === S.sort); b.setAttribute('aria-pressed', b.dataset.s === S.sort); });
$('#sortSeg').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; S.sort = b.dataset.s; randomOrder = null; save(); syncSort(); renderExplore(); });
$('#grid').addEventListener('click', e => {
  const h = e.target.closest('[data-heart]'); if (h) { e.stopPropagation(); toggleList(h.dataset.heart); syncHearts(); return; }
  const c = e.target.closest('.ncard'); if (c) openDetail(c.dataset.n);
});
$('#grid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ncard')) { e.preventDefault(); openDetail(e.target.dataset.n); } });

function removeFromList(n) {
  const i = S.list.indexOf(n); if (i < 0) return;
  S.list.splice(i, 1); if (!S.removed.includes(n)) S.removed.push(n); save(); renderNav(); syncHearts();
  if (typeof B !== 'undefined' && B && (B.cur.includes(n) || B.next.includes(n))) { B = null; renderBattle(); }
  if (currentView() === 'list') renderList();
  toast(L('{0} retiré de la liste', n), L('Annuler'), () => { S.list.splice(i, 0, n); S.removed = S.removed.filter(x => x !== n); save(); renderNav(); syncHearts(); if (currentView() === 'list') renderList(); });
}
function toggleList(n, force) {
  const has = inList(n);
  if (has && force !== true) { removeFromList(n); }
  else if (!has) { S.list.push(n); S.removed = S.removed.filter(x => x !== n); toast(L('{0} ajouté à la liste 💛', n)); }
  save(); renderNav();
}

/* ---------- Fiche détail ---------- */
function openDetail(name) {
  const x = findName(name); if (!x) return;
  const vars = groups.get(x.k).filter(y => y !== x);
  const kn = kin(x).filter(y => y.k !== x.k).sort((a, b) => b.l - a.l || b.t - a.t).slice(0, 24);
  const h = harmony(x), sb = sibInfo(x), nk = nicks(x), pg = playground(x), warn = pg.filter(c => !c[0]).length;
  const fe = x.g === 'F' ? 'fêtée le {0}' : x.g === 'X' ? 'fêté·e le {0}' : 'fêté le {0}';
  $('#modalCard').innerHTML = `
  <button class="icon-btn close" data-close aria-label="${L('Fermer')}">✕</button>
  <div class="d-head" data-g="${x.g}">
    <div class="meta"><span class="pill">${G_LABEL[x.g]}</span>${x.c ? `<span class="pill">${L('Composé')}</span>` : ''}</div>
    <h2 class="big" id="dName">${esc(x.n)}</h2>
    ${S.surname.trim() ? `<p class="full">${esc(fullName(x.n))}</p>` : ''}
    ${MASCOT(x.g === 'F' ? 'b' : x.g === 'M' ? 't' : 'bt', '#fff')}
  </div>
  <div class="d-body">
    <div class="d-sec"><h3>${L('Ce que ça veut dire')}</h3><p class="etym">${Q(esc(mean(x)))}</p></div>
    <div class="d-sec"><h3>${L('Origine')}</h3><p>${esc(ori(x.o))}${x.f ? ' · ' + L(fe, `<b>${esc(fete(x.f))}</b>`) : ''}</p>${x.rel.length ? `<p class="muted">${L('Connotation : {0}', x.rel.map(r => REL[r]).join(' · '))}</p>` : ''}</div>
    <div class="d-sec"><h3>${L('Popularité')}</h3><p class="pop-line">${popHTML(x)}<span>${L('Donné {0} fois en France', `<b>${fmt(x.t)}</b>`)}</span></p>${histOf(x) ? `<button class="btn soft sm hist-btn" data-stats="${esc(x.n)}">${spark(histOf(x))}<span>${L('Voir l’historique')}</span></button>` : ''}</div>
    ${vars.length ? `<div class="d-sec"><h3>${L('Autres orthographes')}</h3><div class="chips">${vars.map(v => `<button class="chip" data-open="${esc(v.n)}">${esc(v.n)}</button>`).join('')}</div></div>` : ''}
    ${kn.length ? `<div class="d-sec"><h3>${L('Même racine')}</h3><div class="chips">${kn.map(v => `<button class="chip" data-open="${esc(v.n)}">${esc(v.n)}</button>`).join('')}</div></div>` : ''}
    ${h ? `<div class="d-sec"><h3>${L('Avec {0}', esc(S.surname.trim()))}</h3><div class="harm"><div class="ring" style="--p:${h.score}"><b>${h.score}</b></div><ul>${h.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div></div>` : ''}
    ${sb ? `<div class="d-sec"><h3>${L('Avec la fratrie')}</h3><p class="sib-line"><b>${esc(sb.line)}</b><button class="icon-btn sm" id="dSib" aria-label="${L('Écouter la fratrie')}">${ICON.say}</button></p>${checksHTML(sb.notes)}</div>` : ''}
    <div class="d-sec"><h3>${L('Surnoms & cour de récré')} <span class="pill ${warn ? 'warn' : 'ok'}">${warn ? PL(warn, '{0} point de vigilance', '{0} points de vigilance') : L('Test réussi')}</span></h3>
      ${nk.length ? `<div class="chips nick"><span class="nk-l">${L('Surnoms probables')}</span>${nk.map(n => findName(n) ? `<button class="chip" data-open="${esc(n)}">${esc(n)}</button>` : `<span class="chip">${esc(n)}</span>`).join('')}</div>` : `<p class="muted">${x.len <= 5 ? L('Déjà court : pas de surnom évident.') : L('Pas de surnom évident.')}</p>`}
      ${checksHTML(pg)}</div>
  </div>
  <div class="d-actions">
    <button class="btn primary" id="dHeart"></button>
    <button class="btn soft" id="dSay">${ICON.say}<span>${L('Écouter')}</span></button>
    <button class="btn" id="dPhrase">${L('Une phrase')}</button>
    <button class="btn" id="dShare" aria-label="${L('Partager')}">${ICON.share}</button>
  </div>`;
  openModal();
  const hb = $('#dHeart'), setH = () => { hb.classList.toggle('on', inList(x.n)); hb.innerHTML = `${ICON.heart}<span>${inList(x.n) ? L('Dans ma liste') : L('Ajouter à ma liste')}</span>`; };
  if (sharedCtx && sharedCtx.names.includes(x.n)) { hb.innerHTML = `${ICON.heart}<span>${L('Je vote pour {0}', esc(x.n))}</span>`; hb.onclick = () => castVote(x.n); }
  else { setH(); hb.onclick = () => { toggleList(x.n); setH(); syncHearts(); }; }
  $('#dSay').onclick = () => sayName(x.n);
  if (sb) $('#dSib').onclick = () => say(sb.line, [...SIB.map(s => s.n), x.n], true);
  $('#dPhrase').onclick = () => { closeModal(); location.hash = 'lab'; setTimeout(() => { $('#phName').value = x.n; genPhrase(); }, 50); };
  $('#dShare').onclick = () => askName() && shareLink(baseUrl() + '?list=' + enc({ t: L('Coup de cœur'), n: [x.n], by: P().name }), L("{0} : {1} ({2}). Qu'en pensez-vous ?", x.n, Q(mean(x)), ori(x.o)), x.n);
}
function syncHearts() { $$('.heart[data-heart]').forEach(h => { const on = inList(h.dataset.heart); h.classList.toggle('on', on); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? L('Retirer {0} de ma liste', h.dataset.heart) : L('Ajouter {0} à ma liste', h.dataset.heart)); }); }
let lastFocus = null;
const BG = () => $$('header.topbar, main, footer, nav.bottomnav');
function trap(on) { BG().forEach(el => { if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); }); }
function openModal() {
  if (!$('#modal').classList.contains('on')) { lastFocus = document.activeElement; history.pushState({ modal: 1 }, '', location.href); }
  $('#modal').classList.add('on'); trap(true); setTimeout(() => { const c = $('#modalCard .close'); if (c) c.focus(); }, 30);
}
function closeModal(fromPop) {
  if (!$('#modal').classList.contains('on')) return;
  if (!fromPop && history.state && history.state.modal) { history.back(); return; }
  $('#modal').classList.remove('on'); trap(false); if (lastFocus && lastFocus.isConnected) lastFocus.focus();
}
$('#modal').addEventListener('click', e => {
  if (e.target.id === 'modal' || e.target.closest('[data-close]')) return closeModal();
  const st = e.target.closest('[data-stats]'); if (st) return openStats(st.dataset.stats, true);
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openDetail(o.dataset.open); $('#modalCard').scrollTop = 0; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = $('#modal.on #modalCard .close[data-open]'); if (b) return b.click(); closeModal(); closeRules(); } });

/* ---------- Critères : questionnaire de départ et tiroir ---------- */
const G_OPTS = [['F', L('Fille'), 'Maria, Jade…', 'b', 'var(--pink)'], ['M', L('Garçon'), 'Gabriel, Léo…', 't', 'var(--sky)'], ['X', L('Mixte'), 'Camille, Sacha…', 'bt', 'var(--lilac)'], ['all', L('Surprise !'), L('Tous les prénoms'), 'q', 'var(--butter)']];
const POPS = [['top', L("Dans l'air du temps"), L('Le top 100 actuel'), 3], ['notop', L('Pas trois dans la classe'), L('On évite le top 100'), 2], ['rare', L('Une vraie pépite'), L('Moins de 150 bébés par an'), 1], ['all', L('Peu importe'), L('Tout me va'), 0]];
const STEPS = [
  { id: 'g', bg: 'pink', q: L("C'est pour…"), hint: L('Un ou plusieurs choix : fille et mixte, par exemple.') },
  { id: 'sn', bg: 'butter', q: L('Votre nom de famille ?'), hint: L('Facultatif. Pour entendre le prénom en entier et éviter les rimes malheureuses.') },
  { id: 'sib', bg: 'lilac', q: L('Des frères et sœurs ?'), hint: L('Facultatif. On écarte leurs prénoms et ceux de même racine, et on s’inspire de leur style.') },
  { id: 'cp', bg: 'mint', q: L('Un prénom composé ?'), hint: L('Du genre Marie-Lou ou Jean-Baptiste.'), auto: 1 },
  { id: 'or', bg: 'sky', q: L('Quelles origines vous plaisent ?'), hint: L('Tout est gardé. Touchez pour retirer.') },
  { id: 'pp', bg: 'lilac', q: L('Populaire ou rare ?'), hint: L('Selon le nombre de bébés qui le reçoivent aujourd’hui.'), auto: 1 },
  { id: 'mn', bg: 'peach', q: L('Des petites manies ?'), hint: L('Facultatif. Touchez ce qui compte pour vous.') },
  { id: 'duo', bg: 'pink', q: L('Vous choisissez…'), hint: L('À deux, chacun swipe de son côté et seuls les prénoms aimés par les deux sont gardés.'), auto: 1, wiz: 1 },
];
const chipB = (cls, on, attr, label) => `<button class="chip ${cls} ${on ? 'on' : ''}" aria-pressed="${!!on}" ${attr}>${label}</button>`;
const optB = (attr, on, title, sub, art = '') => `<button class="opt ${on ? 'on' : ''}" aria-pressed="${!!on}" ${attr}>${art}<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const toggleIn = (a, v) => a.includes(v) ? a.filter(x => x !== v) : [...a, v];
function famEx(k) {
  const g = S.rules.gs;
  return N.filter(x => x.fa === k && !x.c && (!g || g.includes(x.g))).sort((a, b) => b.l - a.l || b.t - a.t).slice(0, 3).map(x => x.n).join(', ');
}
function stepBody(id) {
  const r = S.rules;
  if (id === 'g') return `<div class="opts g4">${G_OPTS.map(([v, t, sub, m, c]) => optB(`data-gs="${v}"`, v === 'all' ? !r.gs : r.gs.includes(v), t, sub, MASCOT(m, c))).join('')}</div>`;
  if (id === 'sn') return `<input class="big-in" data-in="surname" value="${esc(S.surname)}" placeholder="${L('ex : Martin')}" autocomplete="family-name" aria-label="${L('Nom de famille')}">
    <div class="chips">${chipB('neg', r.sameInitial, 'data-t="sameInitial"', L('Pas la même initiale'))}${chipB('neg', r.rhyme, 'data-t="rhyme"', L('Pas de rime avec le nom'))}</div>`;
  if (id === 'sib') return `<input class="big-in" data-in="sibs" value="${esc(S.sibs)}" placeholder="${L('ex : Louise, Paul')}" autocomplete="off" aria-label="${L('Prénoms des frères et sœurs')}">
    <div class="chips">${chipB('neg', r.sibInitial, 'data-t="sibInitial"', L('Pas la même initiale'))}${chipB('neg', r.sibEnd, 'data-t="sibEnd"', L('Pas la même dernière lettre'))}</div>`;
  if (id === 'cp') return `<div class="opts">${optB('data-k="noCompound" data-v="1"', r.noCompound, L('Non, un seul prénom'), 'Lou, Jules, Inès…')}${optB('data-k="noCompound" data-v=""', !r.noCompound, L('Pourquoi pas'), 'Marie-Lou, Jean-Baptiste…')}</div>`;
  if (id === 'or') return `<div class="opts g3 fam">${FAMS.map(([k, t]) => optB(`data-fam="${k}"`, !r.exFam.includes(k), t, famEx(k))).join('')}</div>
    <h3 class="sub-q">${L('Éviter une connotation religieuse ?')}</h3><p class="muted" style="color:inherit;opacity:.8;margin:0">${L("Indicatif, d'après l'étymologie et le calendrier des saints.")}</p>
    <div class="chips">${Object.entries(REL).map(([k, l]) => chipB('neg', r.exRel.includes(k), `data-rel="${k}"`, l)).join('')}</div>`;
  if (id === 'pp') return `<div class="opts">${POPS.map(([v, t, sub, lv]) => optB(`data-k="pop" data-v="${v}"`, r.pop === v, t, sub, lv ? meter(lv) : '')).join('')}</div>`;
  if (id === 'mn') {
    const grid = (k, attr, label) => { const on = new Set(parseList(r[k])); return `<div class="lgrid-w"><h4>${label}${on.size ? ` <small>${[...on].map(c => c.toUpperCase()).join(', ')}</small>` : ''}</h4><div class="lgrid" role="group" aria-label="${label}">${ABC.map(c => `<button class="lt ${on.has(c) ? 'on' : ''}" aria-pressed="${on.has(c)}" ${attr}="${c}">${c.toUpperCase()}</button>`).join('')}</div></div>`; };
    const sel = (k, label) => `<label>${label}<select data-in="${k}">${[0, ...Array.from({ length: 13 }, (_, i) => i + 3)].map(n => `<option value="${n}" ${+r[k] === n ? 'selected' : ''}>${n || L('libre')}</option>`).join('')}</select></label>`;
    return `<div class="lgrid-w"><h4>${L('Nombre de lettres')}</h4><div class="form-row len-row">${sel('minLen', L('Au moins'))}${sel('maxLen', L('Au plus'))}</div></div>
    ${grid('banStart', 'data-ls', L('Ne commence pas par'))}${grid('banEnd', 'data-le', L('Ne finit pas par'))}
    <div class="form-row"><label>${L('Lettres interdites partout')}<input data-in="banLetters" value="${esc(r.banLetters)}" placeholder="${L('ex : y, k')}" maxlength="20"></label>${r.mustStart ? `<label>${L('Doit commencer par')}<input data-in="mustStart" value="${esc(r.mustStart)}" maxlength="20"></label>` : ''}</div>`;
  }
  if (id === 'duo') {
    const nm = k => /^Parent [12]$/.test(S.profiles[k].name) ? '' : esc(S.profiles[k].name);
    return `<div class="opts">${optB('data-duo="0"', !S.duo, L('Seul·e'), L('Je fais ma sélection'), MASCOT('', 'var(--butter)'))}${optB('data-duo="1"', S.duo, L('À deux'), L('On swipe chacun, on garde les matchs'), MASCOT('w', 'var(--mint)'))}</div>
    ${S.duo ? `<div class="chips">${chipB('pos', S.duoMode !== 'local', 'data-dm="remote"', L('Chacun sur son téléphone'))}${chipB('pos', S.duoMode === 'local', 'data-dm="local"', L('Sur le même téléphone'))}</div>
    <div class="form-row"><label>${L('Votre prénom')}<input data-in="nameA" value="${nm('A')}" placeholder="Parent 1" maxlength="30"></label><label>${L("L'autre parent")}<input data-in="nameB" value="${nm('B')}" placeholder="Parent 2" maxlength="30"></label></div>` : ''}`;
  }
  return '';
}
// un même gestionnaire pour le questionnaire et le tiroir
const attrSel = b => 'button' + Object.entries(b.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(v)}"]`).join('');
function onCtl(e) {
  const b = e.target.closest('button[data-ls],button[data-le],button[data-k],button[data-gs],button[data-fam],button[data-rel],button[data-t],button[data-q],button[data-duo],button[data-dm]'); if (!b) return;
  const r = S.rules, d = b.dataset;
  if (d.k) r[d.k] = d.k === 'noCompound' ? !!d.v : d.v;
  else if (d.ls || d.le) { const k = d.ls ? 'banStart' : 'banEnd', c = d.ls || d.le, l = parseList(r[k]); r[k] = (l.includes(c) ? l.filter(x => x !== c) : [...l, c]).join(', '); }
  else if (d.gs) { const s = ['F', 'M', 'X'].filter(k => k === d.gs ? !r.gs.includes(k) : r.gs.includes(k)).join(''); r.gs = d.gs === 'all' || s.length === 3 ? '' : s; }
  else if (d.dm) { S.duoMode = d.dm; renderProfileBtn(); }
  else if (d.fam) { r.exFam = toggleIn(r.exFam, d.fam); if (r.exFam.length === FAMS.length) { r.exFam = r.exFam.filter(k => k !== d.fam); return toast(L('Gardez au moins une origine')); } }
  else if (d.rel) r.exRel = toggleIn(r.exRel, d.rel);
  else if (d.t) r[d.t] = !r[d.t];
  else if (d.duo) { S.duo = d.duo === '1'; deck = null; renderProfileBtn(); }
  const sec = b.closest('[data-step]'), sel = attrSel(b);
  sec.innerHTML = stepBody(sec.dataset.step);
  const nb = sec.querySelector(sel); if (nb) nb.focus({ preventScroll: true });
  if (sec.dataset.step === 'g') $$('[data-step="or"]').forEach(o => { o.innerHTML = stepBody('or'); });
  rulesChanged(); if (sec.closest('#wizBody')) nextLabel();
  if (sec.closest('#wizBody') && STEPS[wizI] && (STEPS[wizI].auto && (d.k || d.duo === '0') || d.gs === 'all')) { clearTimeout(autoT); autoT = setTimeout(() => { wizI++; renderWiz(); }, 380); }
}
function onIn(e) {
  const t = e.target, k = t.dataset.in; if (!k) return;
  if (k === 'surname') { S.surname = t.value.slice(0, 40); hCache.clear(); }
  else if (k === 'sibs') { S.sibs = t.value.slice(0, 80); parseSibs(); }
  else if (k === 'nameA' || k === 'nameB') { const id = k.slice(-1); S.profiles[id].name = t.value.trim().slice(0, 30) || 'Parent ' + (id === 'A' ? 1 : 2); renderProfileBtn(); }
  else if (k === 'minLen' || k === 'maxLen') S.rules[k] = +t.value || 0;
  else S.rules[k] = t.value;
  rulesChanged(false); nextLabel();
}

/* Questionnaire */
let wizI = 0, autoT;
function nextLabel() {
  const st = STEPS[wizI]; if (!st) return;
  const empty = (st.id === 'sn' && !S.surname.trim()) || (st.id === 'sib' && !S.sibs.trim()) || (st.id === 'mn' && !S.rules.minLen && !S.rules.maxLen && !S.rules.banLetters.trim() && !S.rules.banStart.trim() && !S.rules.banEnd.trim() && !S.rules.mustStart.trim());
  $('#wizNext').textContent = wizI === STEPS.length - 1 ? L('Voir mes prénoms') : empty ? L('Passer') : L('Suivant');
}
function doneHTML() {
  const pool = N.filter(x => passRules(x)), seen = new Set();
  if (!pool.length) return `<div class="wiz-done" id="wizDone" tabindex="-1">${MASCOT('o', 'var(--lilac)')}<h1>${L('Oups, aucun prénom…')}</h1><p class="wiz-hint">${L('Vos critères sont un peu trop stricts. On en retire un ?')}</p><button class="btn primary lg" data-wiz="0">${L('Revoir mes réponses')}</button></div>`;
  const pick = shuffle(pool.filter(x => x.l >= 20 || pool.length < 40)).filter(x => !seen.has(x.gk) && seen.add(x.gk)).slice(0, 7);
  return `<div class="wiz-done" id="wizDone" tabindex="-1">${MASCOT('ws', 'var(--pink)')}
    <h1>${PL(pool.length, '{0} prénom<br>rien que pour vous', '{0} prénoms<br>rien que pour vous')}</h1>
    <div class="bubbles">${pick.map(x => `<span class="bub" data-g="${x.g}">${esc(x.n)}</span>`).join('')}</div>
    <p class="wiz-hint">${L('Je vous les présente un par un : à droite si vous aimez, à gauche sinon.')}${S.duo ? ' ' + (S.duoMode === 'local' ? L('Ensuite, passez le téléphone à {0}.', esc(S.profiles.B.name)) : L('Ensuite, envoyez vos choix à {0} : il ou elle swipe sur son téléphone.', esc(S.profiles.B.name))) : ''}</p>
    <div class="row center"><button class="btn primary lg" data-go="swipe">${L("C'est parti !")}</button>${S.duo && S.duoMode !== 'local' ? `<button class="btn soft lg" data-send>${sendLbl()}</button>` : `<button class="btn" data-go="explore">${L('Voir toute la liste')}</button>`}</div>
    <p class="muted">${L('Vous pourrez changer vos critères à tout moment.')}</p></div>`;
}
function renderWiz() {
  clearTimeout(autoT);
  const done = wizI >= STEPS.length, st = STEPS[Math.min(wizI, STEPS.length - 1)];
  document.body.style.setProperty('--wbg', `var(--${done ? 'butter' : st.bg})`);
  $('#wizDots').innerHTML = STEPS.map((x, i) => `<i class="${i < wizI ? 'ok' : i === wizI ? 'cur' : ''}"></i>`).join('');
  $('#wizBack').style.visibility = wizI ? 'visible' : 'hidden';
  $('#wizSkip').style.visibility = done ? 'hidden' : 'visible';
  $('#wizFoot').hidden = done;
  $('#wizBody').innerHTML = done ? doneHTML() : `${wizI === 0 ? `<div class="hello">${MASCOT('', 'var(--butter)')}<p>${L('Coucou ! {0} petites questions et je vous trouve des prénoms sur mesure.', STEPS.length)}</p></div>` : ''}
    <p class="wiz-n">${L('Question {0} sur {1}', wizI + 1, STEPS.length)}</p>
    <h1 id="wizQ" tabindex="-1">${st.q}</h1><p class="wiz-hint">${st.hint}</p>
    <div class="wiz-ctl" data-step="${st.id}">${stepBody(st.id)}</div>`;
  nextLabel(); refreshCount(true);
  const f = $(done ? '#wizDone' : '#wizQ'); if (f) f.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
$('#wizBody').addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { S.onb = true; save(); location.hash = go.dataset.go; return; }
  const w = e.target.closest('[data-wiz]'); if (w) { wizI = +w.dataset.wiz; renderWiz(); return; }
  onCtl(e);
});
$('#wizBody').addEventListener('input', onIn);
$('#wizBody').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('#wizNext').click(); } });
$('#wizNext').addEventListener('click', () => { wizI++; renderWiz(); });
$('#wizBack').addEventListener('click', () => { if (wizI) wizI--; renderWiz(); });
$('#wizSkip').addEventListener('click', () => { wizI = STEPS.length; renderWiz(); });

/* Barre de résumé des critères */
let ruleN = N.length, cntT;
function critItems() {
  const r = S.rules, it = [r.gs ? [...r.gs].map(k => G_LABEL[k]).join(L(' ou ')) : L('Fille ou garçon')];
  if (r.noCompound) it.push(L('Sans composé'));
  if (r.exFam.length) it.push(PL(FAMS.length - r.exFam.length, '{0} origine sur {1}', '{0} origines sur {1}', FAMS.length));
  if (r.exRel.length) it.push(r.exRel.length === Object.keys(REL).length ? L('Sans connotation religieuse') : PL(r.exRel.length, '{0} connotation évitée', '{0} connotations évitées'));
  if (r.pop !== 'all') it.push({ top: L('Top 100'), notop: L('Hors top 100'), rare: L('Rares') }[r.pop]);
  const mn = r.maxLen ? Math.min(r.minLen, r.maxLen) : r.minLen, mx = r.maxLen ? Math.max(r.minLen, r.maxLen) : 0;
  if (mn || mx) it.push(mn && mx ? (mn === mx ? L('{0} lettres', mn) : L('{0} à {1} lettres', mn, mx)) : mn ? L('{0} lettres et +', mn) : L('{0} lettres max', mx));
  const bl = [...new Set(letters(r.banLetters))]; if (bl.length) it.push(L('Sans {0}', bl.join(', ')));
  if (r.banStart.trim()) it.push(L('Ne commence pas par {0}', parseList(r.banStart).map(c => c.toUpperCase()).join(', ')));
  if (r.banEnd.trim()) it.push(L('Ne finit pas par {0}', parseList(r.banEnd).map(c => '-' + c).join(', ')));
  if (r.mustStart.trim()) it.push(L('Commence par {0}', parseList(r.mustStart).join(', ')));
  if (S.surname.trim()) it.push('… ' + S.surname.trim());
  if (SIB.length) it.push(L('Fratrie : {0}', SIB.map(s => s.n).join(', ')));
  return it;
}
function renderCrit() {
  const html = `<div class="crit-in"><b class="crit-n">${fmt(ruleN)}</b><span class="crit-l">${many(ruleN) ? L('prénoms') : L('prénom')}</span><span class="crit-tags">${critItems().map(t => `<span>${esc(t)}</span>`).join('')}</span><button class="btn soft sm" data-rules>${L('Modifier')}</button></div>`;
  $$('[data-crit]').forEach(el => { el.innerHTML = html; });
}
function refreshCount(now) {
  clearTimeout(cntT);
  const run = () => {
    ruleN = N.reduce((c, x) => c + passRules(x), 0); const t = fmt(ruleN);
    $$('[data-count]').forEach(el => { el.textContent = t; });
    $('.wiz-count').classList.toggle('zero', !ruleN);
    $('#applyRules').textContent = ruleN ? PL(ruleN, 'Voir le prénom', 'Voir les {0} prénoms') : L('Aucun prénom…');
    const c = activeRuleCount(), b = $('#rulesBadge'); b.hidden = !c; b.textContent = c;
    renderCrit();
  };
  if (now) run(); else cntT = setTimeout(run, 90);
}

/* Tiroir : les mêmes questions sur une seule page */
let rulesFocus = null;
function renderRules() {
  $('#rulesBody').innerHTML = STEPS.filter(x => !x.wiz).map(x => `<section class="rule"><h3>${x.q}</h3><p class="muted">${x.hint}</p><div data-step="${x.id}">${stepBody(x.id)}</div></section>`).join('')
    + `<p style="text-align:center;margin-top:20px"><button class="link" id="redoWiz">${L('Refaire le questionnaire depuis le début')}</button></p>`;
}
function openRules() { if (currentView() === 'start') return; rulesFocus = document.activeElement; renderRules(); refreshCount(true); $('#rulesDrawer').classList.add('on'); trap(true); setTimeout(() => { const c = $('#rulesDrawer [data-close]'); if (c) c.focus(); }, 60); }
function closeRules() { if (!$('#rulesDrawer').classList.contains('on')) return; $('#rulesDrawer').classList.remove('on'); trap(false); (rulesFocus && rulesFocus.isConnected ? rulesFocus : $('#rulesBtn')).focus(); }
$('#rulesDrawer').addEventListener('click', e => {
  if (e.target.id === 'rulesDrawer' || e.target.closest('[data-close]')) return closeRules();
  if (e.target.closest('#redoWiz')) { closeRules(); wizI = 0; location.hash = 'start'; return; }
  onCtl(e);
});
$('#rulesBody').addEventListener('input', onIn);
$('#resetRules').addEventListener('click', () => { S.rules = fixRules({}); rulesChanged(); renderRules(); toast(L('Critères effacés')); });
let rcT, exploreDirty = true;
function rulesChanged(now = true) {
  save(); deck = null; exploreDirty = true; refreshCount(now); hideKin();
  clearTimeout(rcT); rcT = setTimeout(() => { const v = currentView(); if (v === 'explore') renderExplore(); if (v === 'swipe') renderDeck(); }, now ? 0 : 250);
}

/* ---------- Swipe ---------- */
let deck = null, swHist = [];
function buildDeck() {
  const p = P(); const judged = [...p.likes, ...p.nopes, ...p.supers]; const seen = new Set(judged);
  const seenG = new Set(S.group ? judged.map(n => (findName(n) || {}).gk).filter(Boolean) : []);
  let pool = N.filter(x => passRules(x) && !seen.has(x.n) && !seenG.has(x.gk));
  if (S.group) { const g = new Set(); pool = pool.filter(x => !g.has(x.gk) && g.add(x.gk)); }
  return rankPool(pool).map(x => x.n);
}
// garde la carte du dessus, re-trie le reste
function reshuffle() { const top = deck && deck[0]; deck = buildDeck(); if (top && deck.includes(top)) deck = [top, ...deck.filter(n => n !== top)]; }
function rerankDeck() { if (!deck || deck.length < 5 || !S.styleOn) return; deck = [...deck.slice(0, 2), ...rankPool(deck.slice(2).map(findName).filter(Boolean)).map(x => x.n)]; }
const trendOf = x => { if (x.r < 30) return ''; const q = x.l / (x.r / 10); return q >= 1.3 ? L('en hausse ↗') : q <= .75 ? L('en baisse ↘') : L('stable →'); };
const mark = ok => `<i class="mk ${ok ? 'ok' : 'warn'}" aria-hidden="true">${ok ? '✓' : '!'}</i>`;
// tout ce qu'il faut savoir, du plus utile au moins utile (les dernières lignes s'effacent si la place manque)
function factsHTML(x) {
  const rows = [], row = (k, v, c = '') => rows.push(`<div class="fr ${c}"><dt>${k}</dt><dd>${v}</dd></div>`), tr = trendOf(x);
  row(L('Popularité'), `${popHTML(x)}${tr ? `<span class="trend"> · ${tr}</span>` : ''}<small>${spark(histOf(x))}${x.l ? L('{0} bébés en {1}', fmt(x.l), LASTY) : L('Moins de 3 bébés en {0}', LASTY)} · ${L('{0} au total', fmt(x.t))}</small>`, 'pop');
  const sb = sibInfo(x); if (sb) { const w = sb.notes.find(n => !n[0]); row(L('Fratrie'), mark(!w) + esc(w ? w[1] : sb.line), 'wrap'); }
  const h = harmony(x); if (h) row(L('Avec {0}', esc(S.surname.trim())), `<b>${h.score}</b>/100 · ${esc(h.notes[0])}`, 'wrap');
  const nk = nicks(x); if (nk.length) row(L('Surnoms'), esc(nk.slice(0, 3).join(', ')));
  if (x.f) row(L('Fête'), esc(fete(x.f)));
  const warns = playground(x).filter(c => !c[0]); row(L('Récré'), mark(!warns.length) + esc(warns.length ? warns.map(c => c[2]).join(' · ') : L('Rien à signaler')), 'wrap');
  const v = ggroups.get(x.gk).filter(y => y !== x); if (v.length) row(L('Orthographes'), esc(v.slice(0, 3).map(y => y.n).join(', ')) + (v.length > 3 ? '…' : ''));
  const seen = new Set([x.k]), kn = (x.c ? kin(x) : kin(x).filter(y => !y.c)).sort((a, b) => b.l - a.l || b.t - a.t).filter(y => !seen.has(y.k) && seen.add(y.k));
  if (kn.length) row(L('Même racine'), esc(kn.slice(0, 3).map(y => y.n).join(', ')) + (kn.length > 3 ? ` <small class="more">+${kn.length - 3}</small>` : ''));
  return `<dl class="sc-facts">${rows.join('')}</dl>`;
}
function fitCard(card) { // si la carte déborde : sens sur 2 lignes, popularité sur 1 ligne, puis on retire les lignes du bas
  const f = card && card.querySelector('.sc-facts'); if (!f) return;
  const cs = getComputedStyle(card), lim = () => card.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth) + 1;
  const low = () => Math.max(...[...f.lastElementChild.children].map(e => e.getBoundingClientRect().bottom));
  if (low() > lim()) card.classList.add('tight');
  const ps = f.querySelector('.pop small'); if (ps && low() > lim()) ps.remove();
  while (f.children.length > 1 && low() > lim()) f.lastElementChild.remove();
}
function scardHTML(x, cls) {
  return `<div class="scard ${cls}" data-g="${x.g}" data-n="${esc(x.n)}" ${cls ? 'aria-hidden="true"' : `tabindex="0" aria-roledescription="${L('carte')}" aria-label="${esc(x.n)}, ${esc(ori(x.o))}, ${esc(mean(x))}. ${esc(lvlTxt(x))}. ${L('Flèche droite : oui, gauche : non.')}"`}>
    <div class="stamp yes">${L('Oui !')}</div><div class="stamp no">${L('Non')}</div><div class="stamp sup">${L('Coup de cœur')}</div>
    <div class="sc-top"><span class="pill g-${x.g}">${G_LABEL[x.g]}</span><span class="pill">${esc(ori(x.o))}</span>${!cls && histOf(x) ? `<button class="sc-stats" data-stats="${esc(x.n)}" aria-label="${L('Statistiques de {0}', esc(x.n))}">${ICON.chart}<span>${L('Stats')}</span></button>` : ''}</div>
    <div class="sc-mid"><div class="big"><span>${esc(x.n)}</span></div>
    <p class="mean">${Q(esc(mean(x)))}</p></div>
    ${cls ? '' : factsHTML(x)}
  </div>`;
}
function renderDeck() {
  if (!deck) deck = buildDeck();
  const el = $('#deck');
  const top = deck.slice(0, 3).map(findName).filter(Boolean);
  if (!top.length) { el.innerHTML = `<div class="empty">${MASCOT('w', 'var(--mint)')}<h3>${L('Vous avez tout vu !')}</h3><p>${L('Plus aucun prénom avec ces critères. Assouplissez-les ou départagez votre liste.')}</p><div class="row center"><a class="btn primary" href="#list">${L('Voir ma liste')}</a><button class="btn" data-rules>${L('Mes critères')}</button><button class="btn" data-hist="nopes">${L('Revoir mes non')}</button></div></div>`; $('#swipeSub').textContent = ''; renderDuo(); renderStyle(); return; }
  el.innerHTML = top.map((x, i) => scardHTML(x, ['', 'behind', 'behind2'][i])).reverse().join('');
  const topCard = el.querySelector('.scard:not(.behind):not(.behind2)'); fitCard(topCard); bindDrag(topCard);
  $('#swipeSub').innerHTML = (S.duo && S.duoMode === 'local' ? L('Au tour de {0}', `<b>${esc(P().name)}</b>`) + ' · ' : '') + PL(deck.length, '{0} prénom à découvrir', '{0} prénoms à découvrir') + ` <button class="info-btn" data-why aria-label="${L('Pourquoi ce nombre ?')}">?</button>`;
  renderDuo(); renderStyle();
}
function bindDrag(card) {
  if (!card) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false;
  const st = { yes: card.querySelector('.stamp.yes'), no: card.querySelector('.stamp.no'), sup: card.querySelector('.stamp.sup') };
  card.addEventListener('pointerdown', e => { if (e.target.closest('[data-stats]')) return; drag = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
  card.addEventListener('pointermove', e => {
    if (!drag) return; dx = e.clientX - sx; dy = e.clientY - sy;
    card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 18}deg)`;
    card.classList.toggle('drag-yes', dx > 60); card.classList.toggle('drag-no', dx < -60);
    st.yes.style.opacity = Math.max(0, dx / 110); st.no.style.opacity = Math.max(0, -dx / 110); st.sup.style.opacity = Math.max(0, -dy / 120 - Math.abs(dx) / 200);
  });
  const end = () => {
    if (!drag) return; drag = false; card.style.transition = '';
    if (dx > 110) decide('like'); else if (dx < -110) decide('nope'); else if (dy < -170 && Math.abs(dx) < 70) decide('super');
    else { card.style.transform = ''; card.classList.remove('drag-yes', 'drag-no'); Object.values(st).forEach(s => s.style.opacity = 0); if (Math.abs(dx) < 5 && Math.abs(dy) < 5) openDetail(card.dataset.n); }
    dx = dy = 0;
  };
  card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
let busy = false;
function decide(action) {
  if (busy || !deck || !deck.length) return;
  busy = true; setTimeout(() => { busy = false; }, 300);
  if (navigator.vibrate) try { navigator.vibrate(action === 'super' ? [10, 40, 10] : 10); } catch (e) { }
  const card = $('#deck .scard:not(.behind):not(.behind2)'); const n = deck[0];
  if (card) {
    card.style.transition = 'transform .35s ease, opacity .35s';
    const tx = action === 'like' ? 600 : action === 'nope' ? -600 : 0, ty = action === 'super' ? -700 : 40;
    card.style.transform = `translate(${tx}px,${ty}px) rotate(${tx / 20}deg)`; card.style.opacity = 0;
    card.querySelector(action === 'like' ? '.stamp.yes' : action === 'nope' ? '.stamp.no' : '.stamp.sup').style.opacity = 1;
  }
  const p = P(); const rec = { n, action, prof: S.active, added: false };
  if (action === 'nope') p.nopes.push(n);
  if (action === 'nope') offerKin(n); else hideKin();
  if (action !== 'nope') {
    (action === 'super' ? p.supers : p.likes).push(n);
    const o = other(); const matched = S.duo && (o.likes.includes(n) || o.supers.includes(n));
    if (!inList(n)) { S.list.push(n); S.removed = S.removed.filter(x => x !== n); rec.added = true; }
    if (matched) setTimeout(() => matchPop(n), 300);
    else if (S.duo && S.duoMode !== 'local' && (p.likes.length + p.supers.length) % 15 === 0) toast(L('Envoyez vos choix à {0} pour découvrir vos favoris absolus', other().name), L('Envoyer'), sendLikes);
  }
  swHist.push(rec); if (swHist.length > 50) swHist.shift();
  deck.shift(); if (judgedN(p) % 4 === 0) rerankDeck(); save(); renderNav();
  $('#swipeLive').textContent = L('{0} : {1}.', n, { like: L('oui'), nope: L('non'), super: L('coup de cœur') }[action]) + ' ' + PL(deck.length, '{0} restant.', '{0} restants.');
  setTimeout(renderDeck, 260);
}
function undo() {
  const h = swHist.pop(); if (!h) return toast(L('Rien à annuler'));
  hideKin();
  if (h.batch) { // une famille écartée d'un coup
    const p = S.profiles[h.prof]; p.nopes = p.nopes.filter(x => !h.batch.includes(x));
    const top = deck && deck[0]; deck = buildDeck(); if (top) deck = [top, ...deck.filter(n => n !== top)];
    save(); renderDeck(); return toast(PL(h.batch.length, '{0} prénom revient dans la pile', '{0} prénoms reviennent dans la pile'));
  }
  const p = S.profiles[h.prof];['likes', 'nopes', 'supers'].forEach(k => p[k] = p[k].filter(x => x !== h.n));
  if (h.added) S.list = S.list.filter(x => x !== h.n);
  if (S.active !== h.prof) { S.active = h.prof; deck = null; toast(L('Retour au tour de {0}', P().name)); }
  if (!deck) deck = buildDeck();
  deck = [h.n, ...deck.filter(x => x !== h.n)]; save(); renderNav(); renderProfileBtn(); renderDeck(); renderDuo();
}
/* Après un « non » : proposer d'écarter d'un coup les prénoms de la même racine */
let kinCtx = null;
function offerKin(n) {
  const x = findName(n); if (!x) return hideKin();
  const p = P(), judged = new Set([...p.likes, ...p.nopes, ...p.supers, ...S.list]);
  const jg = new Set(S.group ? [...judged].map(m => (findName(m) || {}).gk).filter(Boolean) : []);
  const groupsK = new Map();
  kin(x).filter(y => passRules(y) && !judged.has(y.n) && !jg.has(y.gk)).sort((a, b) => b.l - a.l || b.t - a.t)
    .forEach(y => { const k = S.group ? y.gk : y.n; if (!groupsK.has(k)) groupsK.set(k, []); groupsK.get(k).push(y.n); });
  if (!groupsK.size) return hideKin();
  const same = k => { const y = findName(groupsK.get(k)[0]); return x.g === 'X' || y.g === x.g || y.g === 'X'; };
  kinCtx = { n: x.n, groups: groupsK, sel: new Set([...groupsK.keys()].filter(same)) };
  renderKin();
}
function hideKin() { kinCtx = null; const b = $('#kinBox'); if (b) { b.hidden = true; b.innerHTML = ''; } }
function renderKin(focusKey) {
  const k = kinCtx, b = $('#kinBox'); if (!k) return hideKin();
  const c = [...k.sel].reduce((t, g) => t + k.groups.get(g).length, 0);
  b.innerHTML = `<p class="kin-t"><b>${L('Pas {0} ?', esc(k.n))}</b> ${L('Écartez aussi les prénoms de la même racine :')}</p>
    <div class="chips">${[...k.groups].map(([g, ns]) => chipB('neg', k.sel.has(g), `data-kin="${esc(g)}"`, esc(ns[0]) + (ns.length > 1 ? ` <small>${esc(ns.slice(1, 4).join(', '))}${ns.length > 4 ? '…' : ''}</small>` : ''))).join('')}</div>
    <div class="row"><button class="btn primary sm" id="kinGo" ${c ? '' : 'disabled'}>${c ? PL(c, 'Écarter ce prénom', 'Écarter ces {0} prénoms') : L('Rien à écarter')}</button><button class="link" id="kinNo">${L('Non merci')}</button></div>`;
  b.hidden = false; if (innerWidth < 1100) b.style.top = Math.round($('.topbar').getBoundingClientRect().bottom + 8) + 'px';
  if (focusKey) { const f = b.querySelector(`[data-kin="${CSS.escape(focusKey)}"]`); if (f) f.focus({ preventScroll: true }); }
}
function dismissKin() {
  const k = kinCtx; if (!k || !k.sel.size) return;
  const names = [...k.sel].flatMap(g => k.groups.get(g)), p = P();
  names.forEach(n => { if (!p.nopes.includes(n)) p.nopes.push(n); });
  swHist.push({ batch: names, prof: S.active }); if (swHist.length > 50) swHist.shift();
  const gks = new Set(names.map(n => findName(n).gk));
  if (deck) deck = deck.filter(n => !names.includes(n) && !(S.group && gks.has((findName(n) || {}).gk)));
  save(); hideKin(); renderDeck();
  toast(PL(names.length, '{0} prénom écarté', '{0} prénoms écartés'), L('Annuler'), undo);
}
$('#kinBox').addEventListener('click', e => {
  const c = e.target.closest('[data-kin]');
  if (c && kinCtx) { const s = kinCtx.sel, g = c.dataset.kin; if (s.has(g)) s.delete(g); else s.add(g); return renderKin(g); }
  if (e.target.closest('#kinNo')) return hideKin();
  if (e.target.closest('#kinGo')) dismissKin();
});
function matchPop(n) {
  const x = findName(n); const d = document.createElement('div'); d.className = 'match-pop';
  d.innerHTML = `<div class="in" role="dialog" aria-label="${L("C'est un match")}">${MASCOT('ws', '#fff')}<h2>${L('Favori absolu !')}</h2><p>${L('{0} et {1} aiment tous les deux', esc(S.profiles.A.name), esc(S.profiles.B.name))}</p><div class="nm">${esc(n)}</div>${x ? `<p>${Q(esc(mean(x)))}</p>` : ''}<button class="btn">${L('Continuer')}</button></div>`;
  document.body.appendChild(d); confetti(); d.querySelector('button').focus();
  d.addEventListener('click', () => d.remove());
}
$('#deck').addEventListener('click', e => { const b = e.target.closest('[data-stats]'); if (b) openStats(b.dataset.stats); });
$$('.deck-actions [data-cap]').forEach(b => { b.dataset.cap = L(b.dataset.cap); });
$('#likeBtn').addEventListener('click', () => decide('like'));
$('#nopeBtn').addEventListener('click', () => decide('nope'));
$('#superBtn').addEventListener('click', () => decide('super'));
$('#undoBtn').addEventListener('click', undo);
$('#sayBtn').addEventListener('click', () => deck && deck[0] && sayName(deck[0]));
document.addEventListener('keydown', e => {
  if (currentView() !== 'swipe' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('#modal').classList.contains('on')) return;
  const k = { ArrowRight: 'like', ArrowLeft: 'nope', ArrowUp: 'super' }[e.key];
  if (k) { e.preventDefault(); decide(k); } else if (e.key === 'ArrowDown') { e.preventDefault(); undo(); }
});

function matches() { const A = S.profiles.A, B = S.profiles.B; const b = new Set([...B.likes, ...B.supers]); return [...new Set([...A.likes, ...A.supers])].filter(n => b.has(n)); }
function renderDuo() {
  const A = S.profiles.A, B = S.profiles.B;
  $('#duoBox').innerHTML = `
    <div class="row" style="justify-content:space-between"><div><h3 style="margin:0">${L('Choisir à deux')}</h3><p class="muted" style="margin:4px 0 0">${L('Chacun garde ses j’aime dans sa liste. Un prénom aimé par vous deux devient un favori absolu, et la battle se joue entre favoris absolus.')}</p></div>
    <label class="switch"><input type="checkbox" id="duoToggle" ${S.duo ? 'checked' : ''}><span></span>${S.duo ? L('Activé') : L('Désactivé')}</label></div>
    ${S.duo && S.duoMode !== 'local' ? `<div class="duo-remote">
      <p>${L('Chacun swipe sur son téléphone. Envoyez vos choix à {0} par message : il ou elle les ouvre, swipe à son tour et vous renvoie les siens.', `<b>${esc(other().name)}</b>`)}</p>
      <p class="muted">${other().likes.length + other().supers.length ? L("{0} vous a envoyé {1} j'aime.", esc(other().name), other().likes.length + other().supers.length) : L("{0} ne vous a encore rien envoyé.", esc(other().name))}</p>
      <div class="row"><span class="pill tag">💞 ${PL(matches().length, '{0} favori absolu', '{0} favoris absolus')}</span>
      <button class="btn primary sm" data-send>${sendLbl()}</button>
      <button class="btn ghost sm" data-hist>${L('Revoir mes choix')}</button>
      <button class="link" data-dm-set="local">${L('Vous êtes sur le même téléphone ?')}</button></div></div>` : S.duo ? `<div class="duo-grid">
      ${['A', 'B'].map(k => { const p = S.profiles[k]; return `<div class="who ${S.active === k ? 'on' : ''}" data-who="${k}"><input value="${esc(p.name)}" data-pname="${k}" aria-label="${L('Nom du parent')}"><small>${L("{0} j'aime · {1} non", p.likes.length + p.supers.length, p.nopes.length)} · ${S.active === k ? `<b>${L('à vous de jouer')}</b>` : L('toucher pour passer la main')}</small></div>`; }).join('')}
    </div>
    <div class="row"><span class="pill tag">💞 ${PL(matches().length, '{0} favori absolu', '{0} favoris absolus')}</span>
      <button class="btn ghost sm" data-hist>${L('Revoir mes choix')}</button>
      <button class="link" data-dm-set="remote">${L('Chacun sur son téléphone ?')}</button></div>` : `<div class="row" style="margin-top:12px"><button class="btn ghost sm" data-hist>${L('Revoir mes choix')}</button></div>`}`;
  const t = $('#duoToggle'); t.onchange = () => { S.duo = t.checked; save(); reshuffle(); renderProfileBtn(); renderDeck(); };
  $$('[data-who]').forEach(w => w.addEventListener('click', e => { if (e.target.tagName === 'INPUT') return; S.active = w.dataset.who; save(); deck = null; hideKin(); renderProfileBtn(); renderDeck(); }));
  $$('[data-pname]').forEach(i => i.addEventListener('change', () => { S.profiles[i.dataset.pname].name = i.value.trim() || 'Parent ' + (i.dataset.pname === 'A' ? 1 : 2); save(); renderProfileBtn(); renderDuo(); }));
  $$('[data-dm-set]', $('#duoBox')).forEach(b => b.onclick = () => { S.duoMode = b.dataset.dmSet; save(); renderProfileBtn(); renderDeck(); });
}
const otherNm = () => /^Parent [12]$/.test(other().name) ? '' : other().name;
const sendLbl = () => P().likes.length + P().supers.length ? L('Envoyer mes choix à {0}', esc(other().name)) : otherNm() ? L('Inviter {0}', esc(otherNm())) : L("Inviter l'autre parent");
function sendLikes() {
  { askName(); const p = P(), n = p.likes.length + p.supers.length; shareLink(baseUrl() + '?duo=' + enc({ from: p.name, to: /^Parent [12]$/.test(other().name) ? '' : other().name, l: p.likes.slice(-400), s: p.supers.slice(-100), r: S.rules, sn: S.surname, sb: S.sibs }), n ? L('{0} a swipé ses prénoms préférés. Ouvre ce lien, swipe à ton tour et découvre vos favoris absolus 💞', p.name) : L('{0} t’invite à choisir le prénom de bébé ensemble 💞 Ouvre ce lien et swipe de ton côté : les prénoms aimés par vous deux deviendront vos favoris absolus.', p.name), L('Choisissons le prénom ensemble')); }
}
document.addEventListener('click', e => { if (e.target.closest('[data-golist]')) setTimeout(() => { location.hash = 'list'; }, 80); if (e.target.closest('[data-send]')) sendLikes(); else if (e.target.closest('[data-why]')) whyCount(); });
function whyCount() {
  const all = N.filter(x => passRules(x)).length, p = P(), seen = new Set([...p.likes, ...p.nopes, ...p.supers]), judged = N.filter(x => passRules(x) && seen.has(x.n)).length;
  toast(L('{0} prénoms correspondent à vos critères.', fmt(all)) + ' ' + (judged ? PL(judged, 'Vous en avez déjà vu {0}.', 'Vous en avez déjà vu {0}.') + ' ' : '') + (S.group ? L('Les orthographes voisines (Léa, Lea…) sont réunies sur une seule carte : il en reste {0} à découvrir.', fmt(deck ? deck.length : 0)) : L('Il en reste {0} à découvrir.', fmt(deck ? deck.length : 0))));
}

/* ---------- Espace parents : inviter, renvoyer ses choix, suivre les favoris absolus ---------- */
function openDuo() {
  const o = other(), got = o.likes.length + o.supers.length, m = matches(), nm = k => /^Parent [12]$/.test(S.profiles[k].name) ? '' : esc(S.profiles[k].name);
  const me = S.active, ot = me === 'A' ? 'B' : 'A';
  $('#modalCard').innerHTML = `<button class="icon-btn close" data-close aria-label="${L('Fermer')}">✕</button>
    <div class="h-head"><small class="eyebrow">${L('Espace parents')}</small><h2>${L('Choisir à deux')}</h2></div>
    <div class="duo-sheet">
      <div class="form-row"><label>${L('Votre prénom')}<input data-dname="${me}" value="${nm(me)}" placeholder="Parent 1" maxlength="30"></label><label>${L("L'autre parent")}<input data-dname="${ot}" value="${nm(ot)}" placeholder="Parent 2" maxlength="30"></label></div>
      <button class="btn primary lg wide" data-send>${sendLbl()}</button>
      <ol class="duo-steps"><li>${L('Envoyez le lien à {0} (SMS, WhatsApp…).', `<b>${esc(otherNm() || L("l'autre parent"))}</b>`)}</li><li>${L('Il ou elle swipe sur son téléphone, avec vos critères, puis vous renvoie son lien.')}</li><li>${L('Les prénoms aimés par vous deux deviennent des favoris absolus, et la battle se joue entre eux.')}</li></ol>
      <div class="duo-stat"><span>${got ? L("{0} vous a envoyé {1} j'aime.", esc(o.name), got) + (S.duoAt ? ' ' + L('Dernier envoi le {0}.', esc(new Date(S.duoAt).toLocaleDateString(LOC, { day: 'numeric', month: 'long' }))) : '') : L("{0} ne vous a encore rien envoyé.", esc(otherNm() || L("L'autre parent")))}</span><b>💞 ${PL(m.length, '{0} favori absolu', '{0} favoris absolus')}</b></div>
      <p class="muted">${L('Renvoyez le lien après une série de swipes : il transmet toujours vos derniers choix.')}</p>
    </div>
    <div class="d-actions"><button class="btn ghost" data-close data-golist>${L('Voir ma liste')}</button><button class="link" data-dm-set="local">${L('Vous êtes sur le même téléphone ?')}</button></div>`;
  openModal();
  $$('[data-dname]', $('#modalCard')).forEach(i => i.addEventListener('change', () => { const k = i.dataset.dname; S.profiles[k].name = i.value.trim().slice(0, 30) || 'Parent ' + (k === 'A' ? 1 : 2); save(); renderProfileBtn(); renderDuo(); const b = $('#modalCard [data-send]'); if (b) b.innerHTML = sendLbl(); }));
  $$('[data-dm-set]', $('#modalCard')).forEach(b => b.onclick = () => { S.duoMode = b.dataset.dmSet; save(); closeModal(); renderProfileBtn(); renderDuo(); if (currentView() === 'swipe') renderDeck(); toast(L("C'est au tour de {0} 👋", P().name)); });
}

/* ---------- Revoir mes choix ---------- */
let histTab = 'likes', histQ = '';
function openHistory(tab) {
  histTab = tab || 'likes'; histQ = '';
  $('#modalCard').innerHTML = `<button class="icon-btn close" data-close aria-label="${L('Fermer')}">✕</button>
    <div class="h-head"><h2 id="histT">${S.duo ? L('Les choix de {0}', esc(P().name)) : L('Mes choix')}</h2><p class="muted">${L('Changez d’avis quand vous voulez. Un prénom remis dans la pile reviendra plus tard.')}</p>
    <div class="seg" id="histSeg" role="group" aria-label="${L('Filtrer')}"></div>
    <div class="search sm"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="histQ" type="search" placeholder="${L('Chercher un prénom')}" aria-label="${L('Chercher un prénom')}" autocomplete="off"></div></div>
    <div class="h-list" id="histList"></div>`;
  openModal(); renderHistory();
}
function renderHistory(fk) {
  const p = P(), tabs = [['likes', L("J'aime"), p.likes], ['supers', L('Coups de cœur'), p.supers], ['nopes', L('Non'), p.nopes]];
  $('#histSeg').innerHTML = tabs.map(([k, t, a]) => `<button data-ht="${k}" class="${histTab === k ? 'on' : ''}" aria-pressed="${histTab === k}">${t} <b>${a.length}</b></button>`).join('');
  const q = strip(histQ.trim()), all = p[histTab].slice().reverse().filter(n => !q || strip(n).includes(q)), list = all.slice(0, 120);
  const cur = { likes: 'like', supers: 'super', nopes: 'nope' }[histTab];
  const act = (n, k, ic, lab) => `<button class="icon-btn hb hb-${k}${k === cur ? ' on' : ''}" data-mv="${k}" data-n="${esc(n)}" aria-pressed="${k === cur}" title="${lab}" aria-label="${lab} : ${esc(n)}">${ic}</button>`;
  $('#histList').innerHTML = (list.length ? list.map(n => { const x = findName(n); return `<div class="hrow"><div class="info"><button class="nm" data-open="${esc(n)}">${esc(n)}</button><small>${x ? esc(mean(x)) : ''}</small></div>
    <div class="hacts">${act(n, 'like', ICON.heart, L("J'aime"))}${act(n, 'super', '★', L('Coup de cœur'))}${act(n, 'nope', '✕', L('Non'))}${act(n, 'forget', '↺', L('Remettre dans la pile'))}</div></div>`; }).join('')
    + (all.length > list.length ? `<p class="muted">${PL(all.length - list.length, '+ {0} autre : cherchez-le par son nom.', '+ {0} autres : cherchez-les par leur nom.')}</p>` : '')
    : `<p class="muted h-empty">${q ? L('Aucun prénom trouvé.') : L('Rien ici pour l’instant.')}</p>`)
    + (histTab === 'nopes' && p.nopes.length && !q ? `<div class="row center"><button class="btn ghost sm" id="histReset">${L('Remettre tous les « non » dans la pile')}</button></div>` : '');
  const f = fk && ($(`#histList [data-mv="${fk[1]}"][data-n="${CSS.escape(fk[0])}"]`) || $('#histList .hb') || $(`#histSeg [data-ht="${histTab}"]`)); if (f) f.focus({ preventScroll: true });
}
function moveChoice(n, to) {
  const p = P(); ['likes', 'nopes', 'supers'].forEach(k => { p[k] = p[k].filter(x => x !== n); });
  if (to === 'like') p.likes.push(n); else if (to === 'super') p.supers.push(n); else if (to === 'nope') p.nopes.push(n);
  if (to === 'like' || to === 'super') { if (!inList(n)) { S.list.push(n); S.removed = S.removed.filter(x => x !== n); } }
  else S.list = S.list.filter(x => x !== n);
  swHist = swHist.filter(h => h.n !== n && !(h.batch && h.batch.includes(n)));
  hideKin(); reshuffle(); save(); renderNav();
  const v = currentView(); if (v === 'swipe') renderDeck(); if (v === 'list') renderList();
  toast({ like: L('{0} passe en « J’aime »', n), super: L('{0} passe en coup de cœur', n), nope: L('{0} passe en « Non »', n), forget: L('{0} revient dans la pile', n) }[to]);
}
$('#modal').addEventListener('click', e => {
  const t = e.target.closest('[data-mv],[data-ht],#histReset'); if (!t) return;
  if (t.dataset.ht) { histTab = t.dataset.ht; return renderHistory([null, null]); }
  if (t.id === 'histReset') { const p = P(); if (!confirm(L('Remettre les {0} « non » de {1} dans la pile ?', p.nopes.length, p.name))) return; p.nopes = []; swHist = swHist.filter(h => !h.batch); hideKin(); reshuffle(); save(); if (currentView() === 'swipe') renderDeck(); renderHistory([null, null]); return toast(L('Tous les « non » reviennent dans la pile')); }
  if (t.dataset.mv === { likes: 'like', supers: 'super', nopes: 'nope' }[histTab]) return;
  moveChoice(t.dataset.n, t.dataset.mv); renderHistory([t.dataset.n, t.dataset.mv]);
});
$('#modal').addEventListener('input', e => { if (e.target.id === 'histQ') { histQ = e.target.value; renderHistory(); } });
document.addEventListener('click', e => { const h = e.target.closest('[data-hist]'); if (h) openHistory(h.dataset.hist); });

/* ---------- Carte « Votre style » ---------- */
function renderStyle() {
  const el = $('#styleBox'); if (!el) return;
  const p = P(), seed = sibSeed(), done = judgedN(p) + seed.length * 4;
  if (!styleReady(p, seed.length)) {
    const need = Math.max(0, 8 - done), msg = need ? PL(need, 'Encore {0} prénom à trier pour le découvrir.', 'Encore {0} prénoms à trier pour le découvrir.') : L('Dites oui à quelques prénoms pour le découvrir.');
    el.innerHTML = `<div class="st-head">${MASCOT('q', 'var(--lilac)')}<div><small>${L('Votre style')}</small><p class="st-wait">${msg}</p><div class="st-bar" aria-hidden="true"><i style="width:${Math.min(100, done / 8 * 100)}%"></i></div></div></div>`;
    return;
  }
  const t = traitsOf(styleOf(p, seed)), o = S.duo && styleReady(other()) ? traitsOf(styleOf(other())) : null, both = o ? t.pos.filter(f => o.pos.includes(f)) : [];
  const chips = (a, c) => `<div class="chips">${a.map(f => `<span class="chip ${c}">${TRAIT[f]}</span>`).join('')}</div>`;
  el.innerHTML = `<div class="st-head">${MASCOT('s', 'var(--lilac)')}<div><small>${S.duo ? L('Le style de {0}', esc(p.name)) : L('Votre style')}</small><h3>${esc(t.arch)}</h3></div></div>
    ${t.pos.length ? `<p class="st-l">${L('Vous craquez pour')}</p>${chips(t.pos, 'st-pos')}` : `<p class="muted">${L('Des goûts variés : continuez, le portrait va s’affiner.')}</p>`}
    ${t.neg.length ? `<p class="st-l">${L('Moins votre truc')}</p>${chips(t.neg, 'st-neg')}` : ''}
    ${o ? `<p class="st-l">${L('En commun avec {0}', esc(other().name))}</p>${both.length ? chips(both, 'st-both') : `<p class="muted">${L('Pas encore de point commun net.')}</p>`}` : ''}
    ${seed.length ? `<p class="muted">${L('Inspiré aussi de {0}.', esc(joinNames(seed)))}</p>` : ''}
    <div class="row st-foot"><label class="switch"><input type="checkbox" id="styleOn" ${S.styleOn ? 'checked' : ''}><span></span>${L('Proposer selon mon style')}</label><button class="btn soft sm" id="styleShare">${ICON.share}<span>${L('Partager')}</span></button></div>`;
  el.dataset.arch = t.arch; el.dataset.tr = t.pos.map(f => TRAIT[f]).join(', ');
}
$('#styleBox').addEventListener('change', e => { if (e.target.id !== 'styleOn') return; S.styleOn = e.target.checked; save(); reshuffle(); renderDeck(); toast(S.styleOn ? L('La pile suit votre style') : L('La pile revient au hasard')); });
$('#styleBox').addEventListener('click', e => { if (!e.target.closest('#styleShare')) return; const el = $('#styleBox'); shareLink(baseUrl(), L('Mon style de prénoms : {0} ({1}). Et vous ?', el.dataset.arch, el.dataset.tr), 'Say my name'); });

// ancienne version installable : retirer son service worker et son cache s'ils existent encore
try { if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {}); if (window.caches) caches.keys().then(ks => ks.filter(k => k.startsWith('smn-')).forEach(k => caches.delete(k))).catch(() => {}); } catch (e) { /* bac à sable */ }

/* ---------- Liste & battle ---------- */
const elo = n => S.elo[n] || 1000;
function renderList() {
  const el = $('#shortlist');
  const fav = new Set(S.duo ? matches() : []), bp = battlePool();
  $('#battleBtn').hidden = bp.length < 2; $('#battleBtn').textContent = S.duo ? L('Battle des favoris absolus') : L('Lancer la battle'); $('#shareListBtn').hidden = !S.list.length;
  $('#duoListBox').hidden = !S.duo;
  if (S.duo) $('#duoListBox').innerHTML = `<div>${MASCOT('w', 'var(--mint)')}</div><div><b>${PL(fav.size, '{0} favori absolu', '{0} favoris absolus')}</b><p class="muted">${fav.size >= 2 ? L('Aimés par {0} et {1}. La battle se joue entre eux.', esc(S.profiles.A.name), esc(S.profiles.B.name)) : L('Un prénom aimé par vous deux devient un favori absolu. Il en faut 2 pour lancer la battle.')}</p>${S.duoMode !== 'local' ? `<button class="btn soft sm" data-send>${sendLbl()}</button>` : ''}</div>`;
  if (!S.list.length) { el.innerHTML = `<div class="empty">${MASCOT('o', 'var(--pink)')}<h3>${L('Votre liste est vide')}</h3><p>${L("Swipez à droite ou touchez le cœur d'un prénom pour l'ajouter ici.")}</p><a class="btn primary" href="#swipe">${L('Commencer à swiper')}</a></div>`; $('#battleArea').innerHTML = ''; return; }
  const played = Object.keys(S.elo).length > 0, isSup = n => S.profiles.A.supers.includes(n) || S.profiles.B.supers.includes(n);
  const items = S.list.slice().sort((a, b) => fav.has(b) - fav.has(a) || (played ? 0 : isSup(b) - isSup(a)) || elo(b) - elo(a)); // favoris absolus, puis coups de cœur
  const liked = (k, n) => S.profiles[k].likes.includes(n) || S.profiles[k].supers.includes(n);
  el.innerHTML = `<div class="slist">${items.map((n, i) => {
    const x = findName(n); const sup = S.profiles.A.supers.includes(n) || S.profiles.B.supers.includes(n);
    return `<div class="sitem"><div class="rank ${played ? 'r' + (i + 1) : ''}" aria-hidden="true">${played ? i + 1 : sup ? '★' : ''}</div>
      <div class="info"><button class="nm" data-open-d="${esc(n)}">${esc(n)}</button>${fav.has(n) ? `<span class="abs">💞 ${L('Favori absolu')}</span>` : ''}<small>${x ? esc(ori(x.o) + ' · ' + mean(x)) : L('Inventé dans le Labo')}</small>${(S.votes[n] || []).length ? `<span class="votes">👍 ${PL(S.votes[n].length, '{0} vote', '{0} votes')} : ${esc(S.votes[n].join(', '))}</span>` : ''}</div>
      ${S.duo ? `<div class="who-likes">${liked('A', n) ? `<span class="dot a" title="${esc(S.profiles.A.name)}">${esc(S.profiles.A.name[0])}</span>` : ''}${liked('B', n) ? `<span class="dot b" title="${esc(S.profiles.B.name)}">${esc(S.profiles.B.name[0])}</span>` : ''}</div>` : ''}
      <button class="icon-btn" data-say="${esc(n)}" title="${L('Écouter')}" aria-label="${L('Écouter {0}', esc(n))}">${ICON.say}</button><button class="icon-btn" data-rm="${esc(n)}" title="${L('Retirer')}" aria-label="${L('Retirer {0}', esc(n))}">✕</button></div>`;
  }).join('')}</div>${played ? `<p class="muted" style="margin-top:12px">${L('Classés d’après vos battles.')}</p>` : ''}`;
}
$('#shortlist').addEventListener('click', e => {
  const t = e.target.closest('[data-rm],[data-say],[data-open-d]'); if (!t) return;
  if (t.dataset.rm) { removeFromList(t.dataset.rm); }
  else if (t.dataset.say) sayName(t.dataset.say);
  else if (findName(t.dataset.openD)) openDetail(t.dataset.openD);
});
let B = null;
function battlePool() { if (!S.duo) return S.list; const m = new Set(matches()); return S.list.filter(n => m.has(n)); }
function startBattle() {
  const src = battlePool();
  if (src.length < 2) return toast(S.duo ? L('Il faut au moins 2 favoris absolus pour la battle') : L('Il faut au moins 2 prénoms dans la liste'));
  const pool = shuffle(src).slice(0, 64);
  if (src.length > 64) toast(L('Battle limitée aux 64 premiers tirés au sort'));
  B = { cur: pool, next: [], i: 0, done: 0, total: pool.length - 1 };
  renderBattle(); $('#battleArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function roundLabel(n) { return n <= 2 ? L('Finale') : n <= 4 ? L('Demi-finales') : n <= 8 ? L('Quarts de finale') : n <= 16 ? L('Huitièmes de finale') : n <= 32 ? L('Seizièmes de finale') : L('Premier tour'); }
function renderBattle() {
  const a = $('#battleArea'); if (!B) { a.innerHTML = ''; return; }
  if (B.i >= B.cur.length - 1) { // fin du tour (bye éventuel)
    if (B.i === B.cur.length - 1) B.next.push(B.cur[B.i]);
    if (B.next.length === 1) {
      const w = B.next[0], x = findName(w);
      a.innerHTML = `<div class="battle champion">${MASCOT('ws', 'var(--butter)')}<div><span class="round-lbl">${L('Grand·e gagnant·e')}</span></div><div class="nm">${esc(w)}</div><p class="sub" style="margin:6px auto 16px">${x ? Q(esc(mean(x))) : ''}</p>
        <div class="row center"><button class="btn primary" id="bAgain">${L('Rejouer')}</button><button class="btn soft" id="bSay">${ICON.say}<span>${esc(fullName(w))}</span></button><button class="btn" id="bShare">${L('Partager le vainqueur')}</button></div></div>`;
      confetti(); $('#bAgain').onclick = startBattle; $('#bSay').onclick = () => sayName(w);
      $('#bShare').onclick = () => shareLink(baseUrl() + '?list=' + enc({ t: L('Vainqueur de notre battle'), n: [w, ...S.list.filter(n => n !== w)], by: P().name }), L('🏆 {0} remporte notre battle de prénoms !', w), L('Battle de prénoms'));
      return;
    }
    B.cur = shuffle(B.next); B.next = []; B.i = 0;
  }
  const [l, r] = [B.cur[B.i], B.cur[B.i + 1]]; const xl = findName(l), xr = findName(r);
  a.innerHTML = `<div class="battle"><div class="round-lbl">${roundLabel(B.cur.length)} · ${L('duel {0}/{1}', B.done + 1, B.total)}</div>
    <h3 style="margin-top:6px">${L('Lequel préférez-vous ?')}</h3>
    <div class="versus"><button class="fighter" data-win="${esc(l)}"><span class="nm">${esc(l)}</span><small>${xl ? esc(mean(xl)) : L('Inventé dans le Labo')}</small></button><div class="vs">VS</div><button class="fighter" data-win="${esc(r)}"><span class="nm">${esc(r)}</span><small>${xr ? esc(mean(xr)) : L('Inventé dans le Labo')}</small></button></div>
    <div class="row center"><button class="btn sm" id="bListen">${ICON.say}<span>${L('Écouter les deux')}</span></button><button class="btn ghost sm" id="bStop">${L('Arrêter')}</button></div>
    <div class="progress"><i style="width:${(B.done / B.total) * 100}%"></i></div></div>`;
  $$('[data-win]', a).forEach(b => b.onclick = () => duel(b.dataset.win, b.dataset.win === l ? r : l));
  $('#bListen').onclick = () => say([fullName(l), L('ou bien, ') + fullName(r)], [l, r]);
  $('#bStop').onclick = () => { B = null; renderBattle(); };
  const ff = $('.fighter', a); if (ff) ff.focus({ preventScroll: true });
}
function duel(w, lo) {
  const ea = 1 / (1 + 10 ** ((elo(lo) - elo(w)) / 400));
  S.elo[w] = Math.round(elo(w) + 32 * (1 - ea)); S.elo[lo] = Math.round(elo(lo) - 32 * (1 - ea)); save();
  B.next.push(w); B.i += 2; B.done++; renderBattle(); renderList();
}
$('#battleBtn').addEventListener('click', startBattle);
$('#shareListBtn').addEventListener('click', () => {
  if (!S.list.length) return toast(L('Votre liste est vide'));
  askName();
  const top = S.list.slice().sort((a, b) => elo(b) - elo(a));
  shareLink(baseUrl() + '?list=' + enc({ t: L('Notre shortlist de prénoms'), n: top, by: S.duo ? S.profiles.A.name + ' & ' + S.profiles.B.name : P().name }), L('Voici notre shortlist ({0} prénoms) — votez pour votre préféré ! 👶', top.length), L('Notre shortlist'));
});

/* ---------- Labo : générateur de prénoms ---------- */
const STYLES = {
  all: [L('Toutes origines'), /./], latin: [L('Latin & grec'), /Latin|Grec|Italien|Espagnol|Portugais/], celte: [L('Celte & breton'), /Celte|Breton|Gaélique|Irlandais|Gallois/],
  nord: [L('Germanique & nordique'), /Germanique|Scandinave|Anglo|Slave|Nordique/], orient: [L('Arabe, turc & perse'), /Arabe|Turc|Perse|Berbère/],
  hebr: [L('Hébraïque & biblique'), /Hébra|Araméen/], world: [L('Bout du monde'), /Japonais|Hawaïen|Sanskrit|Chinois|Mandingue|Amérindien|Basque|Égyptien|Africain/],
};
let labReady = false;
function prepLab() {
  if (labReady) return; labReady = true;
  $('#genStyle').innerHTML = Object.entries(STYLES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
  const gs = S.rules.gs; if (gs.includes('F') !== gs.includes('M')) $('#genG').value = gs.includes('F') ? 'F' : 'M'; else if (gs === 'X') $('#genG').value = 'X';
  $('#phList').innerHTML = N.slice(0, 600).map(x => `<option value="${esc(x.n)}">`).join('');
  if (S.list.length && !$('#phName').value) $('#phName').value = S.list[0];
}
const allStrip = new Set(N.map(x => letters(x.n)));
const allArr = [...allStrip];
const BADW = new Set('monde chaine maine sole son ass car her this ame mane rite horte aloi ement alone martian ranche ste den ant mel nick rol pute con cul bite merde gros nul mort laid sale sang moche connard salope pipi caca crotte fesse nichon zizi pet rot bouse vomi tache bete folle fou idiot debile cochon vache truie porc rat ver puce pou'.split(' '));
const BADSUB = ['pute', 'merde', 'cul', 'bite', 'conn', 'salop', 'caca', 'pipi', 'zizi', 'crott', 'nichon', 'vomi', 'mort', 'sang'];
function genOk(L, g) {
  if (BADW.has(L) || BADSUB.some(b => L.includes(b))) return false;
  if (/(.)\1\1|aa|ii|uu|[bcdfgjkmpqtvwxz]{3}|[^aeiouy]{3,}$|sea|mail|ck$|ee$|ff$|thee|nck/.test(L)) return false;
  if ((L.match(/[aeiouy]+/g) || []).length < 2) return false;
  if (allArr.some(r => r !== L && L.length <= 5 && (r.startsWith(L) || r.endsWith(L)))) return false; // morceau d'un vrai prénom (Phie, Danie)
  if (g === 'F' && /(ck|k|rd|rt|ic|ius|us|on|ard|ert|bert|o)$/.test(L) && !/(lon|ion)$/.test(L)) return false;
  if (g === 'M' && /(ine|enne|ane|ette|elle|ssa|ia|ie|ina|ella|ise|ette|nne)$/.test(L)) return false;
  return true;
}
function markovGen(g, style, start, len) {
  const re = STYLES[style][1];
  let train = N.filter(x => !x.c && (g === 'X' || x.g === g || x.g === 'X') && re.test(x.o));
  if (train.length < 40) train = N.filter(x => !x.c && (g === 'X' || x.g === g || x.g === 'X'));
  const ord = train.length > 200 ? 3 : 2;
  const model = new Map();
  train.forEach(x => {
    const w = '^'.repeat(ord) + x.n.toLowerCase().replace(/[^a-zàâäçéèêëîïôöùûüÿæœ]/g, '') + '$';
    const weight = 1 + Math.log10(x.t + 1);
    for (let i = 0; i + ord < w.length; i++) {
      const k = w.slice(i, i + ord), c = w[i + ord];
      if (!model.has(k)) model.set(k, new Map()); const m = model.get(k); m.set(c, (m.get(c) || 0) + weight);
    }
  });
  const [mn, mx] = { short: [3, 5], mid: [5, 7], long: [7, 10] }[len];
  const pre = start.toLowerCase().replace(/[^a-zàâäçéèêëîïôöùûüÿæœ]/g, '');
  const out = new Set(), res = [];
  for (let tries = 0; tries < 6000 && res.length < 12; tries++) {
    let w = '^'.repeat(ord) + pre, ok = true;
    while (true) {
      const m = model.get(w.slice(-ord)); if (!m) { ok = false; break; }
      let tot = 0; m.forEach(v => tot += v); let r = Math.random() * tot, c = '$';
      for (const [ch, v] of m) { r -= v; if (r <= 0) { c = ch; break; } }
      if (c === '$') break; w += c; if (w.length > ord + mx + 1) { ok = false; break; }
    }
    const name = w.slice(ord); const L = letters(name);
    if (!ok || L.length < mn || L.length > mx || allStrip.has(L) || out.has(L) || !genOk(L, g)) continue;
    const cand = name[0].toUpperCase() + name.slice(1);
    if (!passRules({ n: cand, g, c: 0, op: [], rel: [], fa: '', len: L.length, rk: 999, l: 0 }, { ...S.rules, g: 'all', pop: 'all', exFam: [], exRel: [] })) continue;
    out.add(L); res.push(cand);
  }
  return res.map(n => {
    const W = letters(n); let bp = null, bs = null, lp = 1, ls = 1;
    train.forEach(x => {
      const y = letters(x.n); let p = 0; while (p < y.length && y[p] === W[p]) p++;
      let s = 0; while (s < y.length && y[y.length - 1 - s] === W[W.length - 1 - s]) s++;
      if (p > lp || (p === lp && bp && x.t > bp.t)) { lp = p; bp = x; }
      if (s > ls || (s === ls && bs && x.t > bs.t)) { ls = s; bs = x; }
    });
    let insp = L('Une sonorité 100 % inédite');
    const short = m => lcFirst(String(m).split(/[;:(]/)[0].replace(/[«»"“”]/g, '').trim());
    if (bp && bs && bp !== bs) insp = L('Mi-{0}, mi-{1}', bp.n, bs.n);
    else if (bp || bs) { const z = bp || bs; insp = L('Cousin de {0} — {1}', z.n, Q(short(mean(z)))); }
    return { n: n.replace(/^Mae/, 'Maë').replace(/^Noe(?=[^l])/, 'Noé'), insp };
  });
}
$('#genBtn').addEventListener('click', () => {
  const g = $('#genG').value, st = $('#genStyle').value, pre = $('#genStart').value.trim(), len = $('#genLen').value;
  let r = markovGen(g, st, pre, len), relaxed = [];
  if (r.length < 4 && pre) { r = r.concat(markovGen(g, st, '', len)).slice(0, 12); relaxed.push(L('début libre')); }
  if (r.length < 4 && st !== 'all') { r = r.concat(markovGen(g, 'all', pre, len)).slice(0, 12); relaxed.push(L('toutes origines')); }
  if (relaxed.length && r.length) toast(L('Peu de résultats : contraintes assouplies ({0})', relaxed.join(', ')));
  $('#genOut').innerHTML = r.length ? r.map(x => `<button class="gen-chip ${inList(x.n) ? 'on' : ''}" data-gen="${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(x.insp)}</small></button>`).join('') + `<p class="muted">${L("Touchez un prénom pour l'écouter et l'ajouter à votre liste. Aucun ne figure parmi nos {0} prénoms.", fmt(N.length))}</p>`
    : `<p class="muted">${L('Aucun prénom trouvé avec ces contraintes (et vos règles). Essayez un autre début ou une autre longueur.')}</p>`;
});
$('#genOut').addEventListener('click', e => { const b = e.target.closest('[data-gen]'); if (!b) return; toggleList(b.dataset.gen); b.classList.toggle('on', inList(b.dataset.gen)); sayName(b.dataset.gen); });

/* ---------- Labo : générateur de phrases ---------- */
// Adjectifs [masculin, féminin] pour l'acrostiche
const ADJ = {
  a: [['Audacieux', 'Audacieuse'], ['Attachant', 'Attachante'], ['Aventurier', 'Aventurière'], ['Adorable', 'Adorable']], b: [['Bienveillant', 'Bienveillante'], ['Brillant', 'Brillante'], ['Bavard', 'Bavarde'], ['Bondissant', 'Bondissante']],
  c: [['Curieux', 'Curieuse'], ['Câlin', 'Câline'], ['Courageux', 'Courageuse'], ['Créatif', 'Créative']], d: [['Doux', 'Douce'], ['Drôle', 'Drôle'], ['Déterminé', 'Déterminée'], ['Dynamique', 'Dynamique']],
  e: [['Espiègle', 'Espiègle'], ['Éclatant', 'Éclatante'], ['Enjoué', 'Enjouée'], ['Émerveillé', 'Émerveillée']], f: [['Fougueux', 'Fougueuse'], ['Farceur', 'Farceuse'], ['Fidèle', 'Fidèle'], ['Formidable', 'Formidable']],
  g: [['Généreux', 'Généreuse'], ['Gourmand', 'Gourmande'], ['Gracieux', 'Gracieuse'], ['Gai', 'Gaie']], h: [['Heureux', 'Heureuse'], ['Honnête', 'Honnête'], ['Habile', 'Habile'], ['Hardi', 'Hardie']],
  i: [['Inventif', 'Inventive'], ['Intrépide', 'Intrépide'], ['Imaginatif', 'Imaginative'], ['Irrésistible', 'Irrésistible']], j: [['Joyeux', 'Joyeuse'], ['Jovial', 'Joviale'], ['Juste', 'Juste'], ['Joueur', 'Joueuse']],
  k: [['Kaléidoscopique', 'Kaléidoscopique'], ['Karatéka en herbe', 'Karatéka en herbe']], l: [['Lumineux', 'Lumineuse'], ['Loyal', 'Loyale'], ['Libre', 'Libre'], ['Léger', 'Légère']],
  m: [['Malicieux', 'Malicieuse'], ['Merveilleux', 'Merveilleuse'], ['Magique', 'Magique'], ['Mignon', 'Mignonne']], n: [['Naturel', 'Naturelle'], ['Noble', 'Noble'], ['Nature', 'Nature'], ['Nonchalant', 'Nonchalante']],
  o: [['Optimiste', 'Optimiste'], ['Original', 'Originale'], ['Ouvert', 'Ouverte'], ['Obstiné', 'Obstinée']], p: [['Pétillant', 'Pétillante'], ['Passionné', 'Passionnée'], ['Paisible', 'Paisible'], ['Patient', 'Patiente']],
  q: [['Questionneur', 'Questionneuse'], ['Quasi parfait', 'Quasi parfaite']], r: [['Rieur', 'Rieuse'], ['Rayonnant', 'Rayonnante'], ['Rêveur', 'Rêveuse'], ['Rebelle', 'Rebelle']],
  s: [['Souriant', 'Souriante'], ['Sensible', 'Sensible'], ['Solaire', 'Solaire'], ['Sage', 'Sage']], t: [['Tendre', 'Tendre'], ['Têtu', 'Têtue'], ['Taquin', 'Taquine'], ['Tonique', 'Tonique']],
  u: [['Unique', 'Unique'], ['Utopiste', 'Utopiste'], ['Universel', 'Universelle']], v: [['Vif', 'Vive'], ['Vaillant', 'Vaillante'], ['Volontaire', 'Volontaire'], ['Velouté', 'Veloutée']],
  w: [['Wouah !', 'Wouah !']], x: [['eXtraordinaire', 'eXtraordinaire'], ['eXquis', 'eXquise']], y: [['Yéyé', 'Yéyé'], ['Youpi !', 'Youpi !']], z: [['Zen', 'Zen'], ['Zélé', 'Zélée'], ['Zygomatique', 'Zygomatique']],
};
const SIGNS = ['Bélier', 'Taureau', 'Gémeaux', 'Cancer', 'Lion', 'Vierge', 'Balance', 'Scorpion', 'Sagittaire', 'Capricorne', 'Verseau', 'Poissons'];
const JOBS = [['astronaute-pâtissier', 'astronaute-pâtissière'], ["chef d'orchestre de robots", "cheffe d'orchestre de robots"], ["président d'un pays imaginaire", "présidente d'un pays imaginaire"], ['champion du monde de chatouilles', 'championne du monde de chatouilles'], ['inventeur de nouvelles couleurs', 'inventrice de nouvelles couleurs'], ['explorateur des fonds marins', 'exploratrice des fonds marins'], ['architecte de cabanes', 'architecte de cabanes'], ['DJ de berceuses', 'DJ de berceuses'], ['vétérinaire pour licornes', 'vétérinaire pour licornes'], ['designer de trottinettes volantes', 'designer de trottinettes volantes']];
// accords d'origine : [masculin, féminin singulier, féminin pluriel]
const ORIG_ACC = { grec: ['grec', 'grecque', 'grecques'], latin: ['latin', 'latine', 'latines'], espagnol: ['espagnol', 'espagnole', 'espagnoles'], italien: ['italien', 'italienne', 'italiennes'], breton: ['breton', 'bretonne', 'bretonnes'], celte: ['celte', 'celte', 'celtes'], germanique: ['germanique', 'germanique', 'germaniques'], 'hébraïque': ['hébraïque', 'hébraïque', 'hébraïques'], arabe: ['arabe', 'arabe', 'arabes'], turc: ['turc', 'turque', 'turques'], perse: ['perse', 'perse', 'perses'], slave: ['slave', 'slave', 'slaves'], scandinave: ['scandinave', 'scandinave', 'scandinaves'], 'anglo-saxon': ['anglo-saxon', 'anglo-saxonne', 'anglo-saxonnes'], basque: ['basque', 'basque', 'basques'], occitan: ['occitan', 'occitane', 'occitanes'], japonais: ['japonais', 'japonaise', 'japonaises'], français: ['français', 'française', 'françaises'], berbère: ['berbère', 'berbère', 'berbères'], 'araméen': ['araméen', 'araméenne', 'araméennes'], hawaïen: ['hawaïen', 'hawaïenne', 'hawaïennes'], chinois: ['chinois', 'chinoise', 'chinoises'], 'égyptien': ['égyptien', 'égyptienne', 'égyptiennes'], babylonien: ['babylonien', 'babylonienne', 'babyloniennes'], gaélique: ['gaélique', 'gaélique', 'gaéliques'] };
const og = (o, i) => o.toLowerCase().split(/\s*[\/+]\s*/).map(p => (ORIG_ACC[p] || [p, p, p])[i]).join(' et ');
const deN = n => /^[aeiouyhâàéèêëîïôœ]/i.test(n) ? "d'" + n : 'de ' + n;
const clean1 = m => String(m).replace(/[«»"“”]/g, '').replace(/\s+/g, ' ').trim();
const mean = x => clean1(String(MEAN[x.m] || x.m).replace(/«\s*([^»]+?)\s*»/g, '‘$1’').replace(/"([^"]+)"/g, '‘$1’'));
function genPhrase() {
  if (LANG === 'en') return genPhraseEN();
  const raw = $('#phName').value.trim(); if (!raw) return toast(L('Tapez un prénom'));
  const x = findName(raw); const n = x ? x.n : raw.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('-');
  const G = x ? x.g : 'X';
  const e = (m, f) => G === 'F' ? f : G === 'M' ? m : `${m}·${f.slice(m.length) || 'e'}`;
  const m = x ? lcFirst(clean1(x.m)) : '';
  const fn = fullName(n); const tone = $('#phTone').value; const year = new Date().getFullYear();
  const job = () => { const j = rnd(JOBS); return G === 'M' ? j[0] : G === 'F' ? j[1] : rnd(j); };
  const known = !!x;
  const T = {
    fairepart: known ? [
      `Il était une fois un prénom qui voulait dire « ${m} »…\nNous avons l'immense bonheur de vous présenter ${fn}, ${e('arrivé', 'arrivée')} pour illuminer nos jours (et nos nuits).`,
      `${fn} est là ! 💫\nD'origine ${og(x.o, 1)}, son prénom signifie « ${m} ». Ça tombe bien : c'est exactement ce que nous ressentons.`,
      `Après neuf mois de suspense et ${fmt(Math.floor(Math.random() * 800 + 200))} débats sur le prénom, le verdict est tombé : bienvenue, ${fn} !`,
    ] : [
      `${fn} est là ! 💫\nUn prénom inventé rien que pour ${e('lui', 'elle')}, qui n'existe nulle part ailleurs.`,
      `Après neuf mois de suspense, le verdict est tombé : bienvenue, ${fn} ! Un prénom unique, comme toi.`,
    ],
    toast: known ? [
      `Levons nos verres à ${n} ! Que ton prénom, qui veut dire « ${m} », soit une promesse tenue chaque jour. Santé !`,
      `À ${n} : ${x.t > 1000 ? `${fmt(x.t)} personnes l'ont porté avant toi depuis 1900, mais ` : ''}tu es ${e('unique', 'unique')} au monde pour nous. Tchin !`,
      `On dit qu'un prénom façonne un destin. Alors à toi, ${n} : « ${m} »… tu as déjà tout bon.`,
    ] : [`Levons nos verres à ${n}, ${e('le premier', 'la première')} à porter ce prénom ! Santé !`],
    horo: [
      `Horoscope ${deN(n)} — ${rnd(SIGNS)} ascendant Biberon : ${known ? `journée placée sous le signe de « ${m} »` : 'journée placée sous le signe de la nouveauté'}. Vénus conseille une sieste stratégique vers 14 h.`,
      `${n}, les astres sont formels : ${known ? `tes origines ${og(x.o, 2)} t'apportent` : 'ton prénom inédit t’apporte'} charisme et appétit. Chiffre porte-bonheur : ${Math.floor(Math.random() * 9) + 1}. Couleur : doudou.`,
    ],
    future: [
      `En ${year + 30}, ${fn} sera ${job()}. ${e('Interviewé', 'Interviewée')}, ${n} déclarera : « ${known ? `Mon prénom veut dire “${m}”, je n'avais pas le choix.` : 'Mes parents ont inventé mon prénom, alors j’ai inventé mon métier.'} »`,
      `Dans 30 ans, sur LinkedIn : « ${fn} — ${job()} · ${e('ex-bébé le plus mignon', 'ex-bébé la plus mignonne')} de ${year} ».`,
    ],
    park: [`« ${n.toUpperCase()} ! On ne mange PAS le sable ! »\n— Testé au parc : ${syll(n) <= 2 ? 'court et percutant, il porte loin 📣' : 'un peu long à crier, mais tellement chic 🎩'}`,
      `« ${n}, viens mettre ton manteau ! » … « ${n} ? » … « ${n.toUpperCase()} ! »\nVerdict : ${syll(n) <= 2 ? 'efficace dès le premier appel.' : 'idéal pour les parents à la voix qui porte.'}`],
    pitch: [
      `🚀 ${n}, la pépite ${known ? og(x.o, 1) : 'maison'} du berceau. Proposition de valeur : ${known ? `« ${m} »` : 'un prénom que personne d’autre n’a'}. ${x ? `Traction : ${lvlTxt(x).toLowerCase()}. ` : ''}Levée de fonds : 3 tétines et un doudou.`,
      `${n}, the next big thing. Product-market fit validé par deux parents et quatre grands-parents. Feuille de route : marcher (T3), parler (T4), négocier le dessert (${year + 2}).`,
    ],
  };
  if (tone === 'acro') {
    const used = new Set(); const fi = G === 'F' ? 1 : G === 'M' ? 0 : -1;
    const lines = [...n].map(ch => {
      if (ch === '-' || ch === ' ') return '';
      const k = strip(ch); const opts = (ADJ[k] || [['Épatant', 'Épatante']]).filter(w => !used.has(w[0]));
      const pair = rnd(opts.length ? opts : ADJ[k] || [['Épatant', 'Épatante']]); used.add(pair[0]);
      const w = fi < 0 ? (pair[0] === pair[1] ? pair[0] : pair[0] + '·' + (pair[1].slice(pair[0].length) || 'e')) : pair[fi];
      return strip(w[0]) === k ? `<b>${esc(w[0].toUpperCase())}</b>${esc(w.slice(1))}` : `<b>${esc(ch.toUpperCase())}</b> — ${esc(w)}`;
    });
    $('#phOut').innerHTML = '<div class="acro">' + lines.join('<br>') + '</div>' + `<button class="btn soft sm copy" id="phCopy">${L('Copier')}</button>`;
  } else {
    $('#phOut').innerHTML = esc(rnd(T[tone])) + `<button class="btn soft sm copy" id="phCopy">${L('Copier')}</button>`;
  }
  phCopy();
}
function phCopy() { $('#phCopy').onclick = () => { const b = $('#phCopy'), t = $('#phOut').innerText.slice(0, -b.innerText.length).trim(); navigator.clipboard?.writeText(t).then(() => toast(L('Copié ✨'))); }; }
/* Version anglaise du générateur de phrases */
const ADJ_EN = { a: ['Adventurous', 'Adorable', 'Amazing', 'Artistic'], b: ['Bright', 'Brave', 'Bubbly', 'Bold'], c: ['Curious', 'Cheerful', 'Cuddly', 'Clever'], d: ['Daring', 'Delightful', 'Dreamy', 'Determined'], e: ['Energetic', 'Enchanting', 'Easygoing', 'Eager'], f: ['Funny', 'Fearless', 'Friendly', 'Fabulous'], g: ['Gentle', 'Generous', 'Giggly', 'Graceful'], h: ['Happy', 'Honest', 'Helpful', 'Hopeful'], i: ['Imaginative', 'Inventive', 'Inspiring', 'Irresistible'], j: ['Joyful', 'Jolly', 'Jazzy', 'Just'], k: ['Kind', 'Kooky', 'Keen'], l: ['Lovely', 'Loyal', 'Lively', 'Luminous'], m: ['Mischievous', 'Marvellous', 'Magical', 'Merry'], n: ['Noble', 'Nimble', 'Natural', 'Nifty'], o: ['Optimistic', 'Original', 'Open-hearted', 'Outgoing'], p: ['Playful', 'Passionate', 'Peaceful', 'Patient'], q: ['Quirky', 'Quick-witted'], r: ['Radiant', 'Resourceful', 'Rebellious', 'Remarkable'], s: ['Sunny', 'Sweet', 'Sensitive', 'Spirited'], t: ['Tender', 'Thoughtful', 'Tenacious', 'Terrific'], u: ['Unique', 'Upbeat', 'Unstoppable'], v: ['Vivid', 'Valiant', 'Vibrant'], w: ['Witty', 'Wonderful', 'Warm', 'Wild'], x: ['eXtraordinary', 'eXuberant'], y: ['Youthful', 'Yay!'], z: ['Zany', 'Zesty', 'Zen'] };
const SIGNS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const JOBS_EN = [['a pastry-chef astronaut', 'Pastry-chef astronaut'], ['the conductor of a robot orchestra', 'Robot orchestra conductor'], ['president of an imaginary country', 'President of an imaginary country'], ['world tickling champion', 'World tickling champion'], ['an inventor of new colours', 'Inventor of new colours'], ['a deep-sea explorer', 'Deep-sea explorer'], ['a treehouse architect', 'Treehouse architect'], ['a lullaby DJ', 'Lullaby DJ'], ['a unicorn vet', 'Unicorn vet'], ['a flying-scooter designer', 'Flying-scooter designer']];
function genPhraseEN() {
  const raw = $('#phName').value.trim(); if (!raw) return toast(L('Tapez un prénom'));
  const x = findName(raw); const n = x ? x.n : raw.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('-');
  const G = x ? x.g : 'X', known = !!x;
  const pr = G === 'F' ? 'her' : G === 'M' ? 'him' : 'them';
  const m = x ? lcFirst(mean(x)) : '', oe = x ? ori(x.o).replace(/\s*[\/+]\s*/g, ' and ') : '';
  const fn = fullName(n), tone = $('#phTone').value, year = new Date().getFullYear(), job = rnd(JOBS_EN), up = n.toUpperCase();
  const T = {
    fairepart: known ? [
      `Once upon a time there was a name that meant “${m}”…\nWe are overjoyed to introduce ${fn}, here to light up our days (and nights).`,
      `${fn} is here! 💫\nOf ${oe} origin, the name means “${m}”. Fitting: that's exactly how we feel.`,
      `After nine months of suspense and ${fmt(Math.floor(Math.random() * 800 + 200))} debates about the name, the verdict is in: welcome, ${fn}!`,
    ] : [`${fn} is here! 💫\nA name invented just for ${pr}, found nowhere else.`, `After nine months of suspense, the verdict is in: welcome, ${fn}! A one-of-a-kind name, just like you.`],
    toast: known ? [
      `Let's raise our glasses to ${n}! May your name, which means “${m}”, be a promise kept every day. Cheers!`,
      `To ${n}: ${x.t > 1000 ? `${fmt(x.t)} people have carried it before you, but ` : ''}you're one of a kind to us. Cheers!`,
      `They say a name shapes a destiny. So here's to you, ${n}: “${m}”… you've already got it right.`,
    ] : [`Let's raise our glasses to ${n}, the very first to carry this name! Cheers!`],
    horo: [
      `${n}'s horoscope — ${rnd(SIGNS_EN)} with Bottle rising: ${known ? `a day under the sign of “${m}”` : 'a day under the sign of novelty'}. Venus recommends a strategic nap around 2 pm.`,
      `${n}, the stars are clear: ${known ? `your ${oe} roots bring you` : 'your brand-new name brings you'} charisma and appetite. Lucky number: ${Math.floor(Math.random() * 9) + 1}. Lucky colour: blankie.`,
    ],
    future: [
      `In ${year + 30}, ${fn} will be ${job[0]}. In an interview, ${n} will say: “${known ? `My name means ‘${m}’, I had no choice.` : 'My parents invented my name, so I invented my job.'}”`,
      `30 years from now, on LinkedIn: “${fn} — ${job[1]} · cutest baby of ${year}”.`,
    ],
    park: [`“${up}! We do NOT eat sand!”\n— Playground-tested: ${syll(n) <= 2 ? 'short and punchy, it carries far 📣' : 'a bit long to shout, but so classy 🎩'}`,
      `“${n}, come and put your coat on!” … “${n}?” … “${up}!”\nVerdict: ${syll(n) <= 2 ? 'works on the first call.' : 'ideal for parents with a booming voice.'}`],
    pitch: [
      `🚀 ${n}, the cradle's ${known ? oe : 'home-grown'} gem. Value proposition: ${known ? `“${m}”` : 'a name nobody else has'}. ${x ? `Traction: ${lvlTxt(x).toLowerCase()}. ` : ''}Funding round: 3 dummies and a cuddly toy.`,
      `${n}, the next big thing. Product-market fit validated by two parents and four grandparents. Roadmap: walking (Q3), talking (Q4), negotiating dessert (${year + 2}).`,
    ],
  };
  if (tone === 'acro') {
    const used = new Set();
    const lines = [...n].map(ch => {
      if (ch === '-' || ch === ' ') return '';
      const k = strip(ch), all = ADJ_EN[k] || ['Wonderful'], opts = all.filter(w => !used.has(w)), w = rnd(opts.length ? opts : all); used.add(w);
      return strip(w[0]) === k ? `<b>${esc(w[0].toUpperCase())}</b>${esc(w.slice(1))}` : `<b>${esc(ch.toUpperCase())}</b> — ${esc(w)}`;
    });
    $('#phOut').innerHTML = '<div class="acro">' + lines.join('<br>') + '</div>' + `<button class="btn soft sm copy" id="phCopy">${L('Copier')}</button>`;
  } else $('#phOut').innerHTML = esc(rnd(T[tone])) + `<button class="btn soft sm copy" id="phCopy">${L('Copier')}</button>`;
  phCopy();
}
$('#phBtn').addEventListener('click', genPhrase);

/* ---------- Paris entre amis ---------- */
function betScore(b, rv) {
  let s = 0; const det = [];
  const bn = findName(b.name), rn = findName(rv.name);
  if (strip(b.name) === strip(rv.name)) { s += 50; det.push(L('prénom exact +50')); }
  else if (bn && rn && bn.k === rn.k) { s += 35; det.push(L('même son +35')); }
  else if (letters(b.name)[0] === letters(rv.name)[0]) { s += 10; det.push(L('bonne initiale +10')); }
  if (b.date && rv.date) { const d = Math.abs((new Date(b.date + 'T12:00:00') - new Date(rv.date + 'T12:00:00')) / 864e5); const p = Math.max(0, Math.round(30 - 3 * d)); if (p) { s += p; det.push(L('date +{0}', p)); } }
  if (b.weight && rv.weight) { const p = Math.max(0, Math.round(20 - 40 * Math.abs(b.weight - rv.weight))); if (p) { s += p; det.push(L('poids +{0}', p)); } }
  const tb = (b.date && rv.date ? Math.abs(new Date(b.date) - new Date(rv.date)) / 864e5 : 99) * 10 + (b.weight && rv.weight ? Math.abs(b.weight - rv.weight) : 9);
  return { s, det, tb };
}
function betFormHTML(pool, prefix) {
  return `<div class="field"><span>${L('Votre prénom')}</span><input id="${prefix}Who" placeholder="${L('ex : Tata Sophie')}" maxlength="40"></div>
    <div class="field"><span>${L('Votre pronostic de prénom')}</span><input id="${prefix}Name" list="${prefix}Cands" placeholder="${L('Choisir ou taper')}" maxlength="40"><datalist id="${prefix}Cands">${(pool.cands || []).map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
    ${pool.cands && pool.cands.length ? `<div class="cand">${pool.cands.map(c => `<button class="chip" data-pick="${prefix}" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
    <div class="form-row"><label>${L('Date de naissance')}<input type="date" id="${prefix}Date" min="${esc(pool.due ? shiftDate(pool.due, -60) : '')}" max="${esc(pool.due ? shiftDate(pool.due, 45) : '')}"></label><label>${L('Poids (kg)')}<input type="text" inputmode="decimal" id="${prefix}Weight" placeholder="${L('ex : 3,4')}" maxlength="5"></label></div>${pool.due ? `<p class="muted" style="margin:-4px 0 8px">${L('Terme prévu le {0}', fmtDate(pool.due, { day: 'numeric', month: 'long' }))}</p>` : ''}
    <div class="field"><span>${L('Gage / mise (pour le fun)')}</span><input id="${prefix}Stake" placeholder="${L('ex : 1 resto, 10 couches, une nuit de baby-sitting')}" maxlength="60"></div>`;
}
function shiftDate(d, days) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + days); return x.toISOString().slice(0, 10); }
function readBet(prefix) {
  const who = $('#' + prefix + 'Who').value.trim(), name = $('#' + prefix + 'Name').value.trim();
  if (!who || !name) { toast(L('Indiquez au moins votre prénom et votre pronostic')); return null; }
  const raw = $('#' + prefix + 'Weight').value.trim().replace(',', '.');
  let weight = raw ? parseFloat(raw) : null;
  if (weight && weight > 100) weight = weight / 1000; // saisi en grammes
  if (raw && (!weight || weight < 1 || weight > 6.5)) { toast(L('Poids attendu entre 1 et 6,5 kg (ex : 3,4)')); $('#' + prefix + 'Weight').focus(); return null; }
  return { who, name, date: $('#' + prefix + 'Date').value, weight: weight ? Math.round(weight * 100) / 100 : null, stake: $('#' + prefix + 'Stake').value.trim(), ts: Date.now() };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { $('#' + b.dataset.pick + 'Name').value = b.dataset.v; $$(`[data-pick="${b.dataset.pick}"]`).forEach(x => { x.classList.toggle('on', x === b); x.classList.add('pick'); x.setAttribute('aria-pressed', x === b); }); } });
function renderBets() {
  const el = $('#betsArea'); const pool = S.pool;
  if (!pool) {
    const c = S.list.slice().sort((a, b) => elo(b) - elo(a)).slice(0, 8);
    el.innerHTML = `<div class="card-soft" style="max-width:640px"><h3>${L('Créer le tableau des paris')}</h3>
      <div class="field"><span>${L('Titre')}</span><input id="pTitle" value="${esc(S.surname.trim() ? L('Le bébé {0}', S.surname.trim()) : L('Le bébé de la famille'))}" maxlength="60"></div>
      <div class="field"><span>${L('Date prévue du terme')}</span><input type="date" id="pDue"></div>
      <div class="field"><span>${L('Prénoms proposés aux parieurs (facultatif, séparés par des virgules)')}</span><input id="pCands" value="${esc(c.join(', '))}" placeholder="${L('Laissez vide pour garder le mystère')}"></div>
      <label class="switch" style="margin:8px 0 14px"><input type="checkbox" id="pDecoy" checked><span></span>${L('Ajouter 3 leurres pour brouiller les pistes 😏')}</label>
      <button class="btn primary wide" id="pCreate">${L('Créer et inviter les copains')}</button></div>`;
    $('#pCreate').onclick = () => {
      let cands = parseNames($('#pCands').value);
      if ($('#pDecoy').checked && cands.length) { const dec = shuffle(N.filter(x => x.l > 300 && !cands.includes(x.n) && (x.g === (findName(cands[0]) || {}).g))).slice(0, 3).map(x => x.n); cands = shuffle([...cands, ...dec]); }
      S.pool = { id: Math.random().toString(36).slice(2, 10), title: $('#pTitle').value.trim() || L('Le bébé'), due: $('#pDue').value, cands, bets: [], reveal: null };
      save(); renderBets(); toast(L('Tableau créé ! Partagez le lien 🎉'));
    };
    return;
  }
  const rv = pool.reveal;
  const ranked = pool.bets.map(b => ({ ...b, ...(rv ? betScore(b, rv) : { s: 0, det: [], tb: 0 }) })).sort((a, b) => rv ? b.s - a.s || a.tb - b.tb : a.ts - b.ts);
  ranked.forEach((b, i) => { b.rank = i && ranked[i - 1].s === b.s && ranked[i - 1].tb === b.tb ? ranked[i - 1].rank : i + 1; });
  const counts = {}; pool.bets.forEach(b => counts[b.name] = (counts[b.name] || 0) + 1);
  const fav = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  el.innerHTML = `<div class="bets-grid">
    <div class="card-soft"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(pool.title)}</h3><span class="pill">${PL(pool.bets.length, '{0} pari', '{0} paris')}</span></div>
      ${pool.due ? `<p class="muted">${L('Terme prévu le {0}', fmtDate(pool.due, { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : ''}
      ${fav && !rv ? `<p>${L('🔥 Favori des parieurs : {0} ({1})', `<b>${esc(fav[0])}</b>`, PL(fav[1], '{0} vote', '{0} votes'))}</p>` : ''}
      ${rv ? `<div class="podium">${[1, 0, 2].map(i => ranked[i] ? `<div class="p${Math.min(ranked[i].rank, 3)}"><span>${['🥇', '🥈', '🥉'][Math.min(ranked[i].rank, 3) - 1]}</span><b>${esc(ranked[i].who)}</b><small>${L('{0} pts', ranked[i].s)}</small></div>` : '').join('')}</div>` : ''}
      ${ranked.length ? ranked.map(b => `<div class="bet-row"><div>${rv ? `<b>${b.rank}.</b> ` : ''}${L('{0} parie sur {1}', `<b>${esc(b.who)}</b>`, `<b>${esc(b.name)}</b>`)}<br><small>${b.date ? fmtDate(b.date) : L('date ?')} · ${b.weight ? kg(b.weight) + ' kg' : L('poids ?')}${b.stake ? ' · ' + L('mise : {0}', esc(b.stake)) : ''}${rv ? ' · ' + b.det.join(', ') : ''}</small></div>${rv ? `<span class="score">${b.s}</span>` : `<button class="icon-btn" data-delbet="${b.ts}" aria-label="${L('Supprimer')}">✕</button>`}</div>`).join('') : `<p class="muted">${L("Aucun pari pour l'instant. Envoyez le lien d'invitation !")}</p>`}
      ${!rv ? `<details style="margin-top:14px"><summary class="btn ghost sm">${L('+ Ajouter un pari sur ce téléphone')}</summary>${betFormHTML(pool, 'h')}<button class="btn primary wide" id="hAdd">${L('Enregistrer le pari')}</button></details>` : ''}
    </div>
    <div style="display:grid;gap:20px;align-content:start">
      <div class="card-soft"><h3>${L('Inviter les copains')}</h3><p class="muted">${L('Ils ouvrent le lien, font leur pronostic et vous renvoient leur pari en un clic.')}</p><button class="btn primary wide" id="pInvite">${L("Partager le lien d'invitation")}</button>
        <p class="muted" style="margin-top:14px">${L('Un pari reçu par message ? Ouvrez simplement son lien, ou collez-le ici :')}</p><div class="row"><input id="pImport" placeholder="${L('Coller le lien du pari')}" style="flex:1;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px"><button class="btn soft sm" id="pImportBtn">${L('Importer')}</button></div></div>
      <div class="card-soft"><h3>${rv ? L('Révélé !') : L('Le grand jour')}</h3>
        ${rv ? `<p>${L("C'est {0} !", `<b>${esc(rv.name)}</b>${rv.weight ? ', ' + kg(rv.weight) + ' kg' : ''}${rv.date ? ', ' + L('né·e le {0}', fmtDate(rv.date)) : ''}`)}</p><button class="btn soft sm" id="pShareRes">${L('Partager le classement')}</button> <button class="btn ghost sm" id="pUnreveal">${L('Annuler la révélation')}</button>` :
      `<p class="muted">${L("Saisissez la vérité pour calculer le classement : prénom exact 50 pts, même son 35, initiale 10, date jusqu'à 30, poids jusqu'à 20.")}</p>
        <div class="field"><span>${L('Prénom')}</span><input id="rName" placeholder="${L('Le vrai prénom')}"></div><div class="form-row"><label>${L('Date')}<input type="date" id="rDate"></label><label>${L('Poids (kg)')}<input type="number" step="0.01" id="rWeight"></label></div><button class="btn primary wide" id="pReveal">${L('Révéler et classer')}</button>`}
        <button class="btn ghost sm" id="pReset" style="margin-top:12px">${L('Supprimer ce tableau')}</button></div>
    </div></div>`;
  $$('[data-delbet]', el).forEach(b => b.onclick = () => { pool.bets = pool.bets.filter(x => String(x.ts) !== b.dataset.delbet); save(); renderBets(); });
  const ha = $('#hAdd'); if (ha) ha.onclick = () => { const b = readBet('h'); if (b) { const i = pool.bets.findIndex(x => strip(x.who) === strip(b.who)); if (i >= 0) pool.bets[i] = b; else pool.bets.push(b); save(); renderBets(); toast(L('Pari enregistré 🎲')); } };
  $('#pInvite').onclick = () => shareLink(baseUrl() + '?bet=' + enc({ id: pool.id, t: pool.title, due: pool.due, c: pool.cands }), L('🎲 {0} : à vous de parier sur le prénom, la date et le poids !', pool.title), pool.title);
  $('#pImportBtn').onclick = () => { const v = $('#pImport').value; const m = v.match(/betr=([\w-]+)/); if (!m) return toast(L('Lien de pari invalide')); importBet(m[1]); };
  const r = $('#pReveal'); if (r) r.onclick = () => { const name = $('#rName').value.trim(); if (!name) return toast(L('Indiquez le prénom')); pool.reveal = { name, date: $('#rDate').value, weight: parseFloat($('#rWeight').value) || null }; save(); renderBets(); confetti(); };
  const u = $('#pUnreveal'); if (u) u.onclick = () => { pool.reveal = null; save(); renderBets(); };
  const sr = $('#pShareRes'); if (sr) sr.onclick = () => shareLink(baseUrl(), L("🎉 {0} s'appelle {1} !", pool.title, rv.name) + '\n' + L('🏆 Classement des paris :') + '\n' + ranked.slice(0, 10).map(b => `${b.rank}. ${b.who} — ${L('{0} pts', b.s)} (${b.name})${b.stake ? ' · ' + L('mise : {0}', b.stake) : ''}`).join('\n') + (ranked[0] && ranked[0].stake ? '\n' + L('🎁 {0} remporte : {1}', ranked[0].who, ranked[0].stake) : ''), pool.title);
  $('#pReset').onclick = () => { if (confirm(L('Supprimer le tableau et tous les paris ?'))) { S.pool = null; save(); renderBets(); } };
}
const parseNames = s => String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(x => (findName(x) || {}).n || x).slice(0, 15);
function importBet(code) {
  try {
    const b = dec(code);
    if (!S.pool) return toast(L('Ce pari est destiné au téléphone qui a créé le tableau des paris'));
    if (S.pool.id !== b.id) return toast(L('Ce pari concerne un autre tableau'));
    if (S.pool.reveal) return toast(L('Trop tard : les résultats sont déjà révélés (pari de {0} refusé)', String(b.who).slice(0, 40)));
    const who = String(b.who || '').slice(0, 40); if (!who || !b.name) throw new Error('bet');
    const w = +b.weight; const bet = { who, name: String(b.name).slice(0, 40), date: /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : '', weight: w >= 1 && w <= 6.5 ? w : null, stake: String(b.stake || '').slice(0, 60), ts: +b.ts || Date.now() };
    const i = S.pool.bets.findIndex(x => strip(x.who) === strip(who));
    if (i >= 0) { if (S.pool.bets[i].ts === bet.ts) return toast(L('Pari déjà enregistré')); S.pool.bets[i] = bet; toast(L('Pari de {0} mis à jour 🔄', who)); }
    else { S.pool.bets.push(bet); toast(L('Pari de {0} ajouté 🎲', who)); }
    save(); renderBets();
  } catch (e) { toast(L('Lien de pari illisible')); }
}

/* ---------- Pages partagées (liens) ---------- */
function castVote(n) {
  const ctx = sharedCtx || {};
  let me = S.me || (/^Parent [12]$/.test(P().name) ? '' : P().name);
  if (!me) { me = (prompt(L('Votre prénom, pour que les parents sachent qui a voté :'), '') || '').trim().slice(0, 30); if (!me) return; }
  S.me = me; save();
  shareLink(baseUrl() + '?vote=' + enc({ n, by: me, t: ctx.t || '' }), L('👍 {0} vote pour {1} !', me, n) + (ctx.by ? ' ' + L('(pour {0})', ctx.by) : '') + ' ' + L('Ouvrez le lien pour enregistrer mon vote.'), L('Mon vote'));
  toast(ctx.by ? L('Vote pour {0} prêt à être envoyé à {1} 💌', n, ctx.by) : L('Vote pour {0} prêt à être envoyé 💌', n));
}
function sharedView(html) { $('#view-shared').innerHTML = html; $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-shared')); $$('.tab').forEach(t => t.classList.remove('on')); }
function handleParams() {
  const p = new URLSearchParams(location.search); const clean = () => history.replaceState(null, '', location.pathname + location.hash);
  try {
    if (p.has('vote')) {
      const d = dec(p.get('vote')); clean();
      const n = String(d.n || '').slice(0, 40), by = String(d.by || L('Un proche')).slice(0, 30);
      if (!n) throw new Error('vote');
      const v = S.votes[n] = Array.isArray(S.votes[n]) ? S.votes[n] : [];
      Object.keys(S.votes).forEach(k => { if (k !== n) S.votes[k] = S.votes[k].filter(x => x !== by); }); // un vote par personne
      if (!v.includes(by)) v.push(by);
      if (!inList(n)) S.list.push(n);
      save(); renderNav(); location.hash = 'list'; show('list'); toast(L('👍 {0} a voté pour {1} !', by, n)); confetti();
      return true;
    }
    if (p.has('list')) {
      const d = dec(p.get('list')); const names = (Array.isArray(d.n) ? d.n : []).slice(0, 60).map(String);
      if (!names.length) throw new Error('list');
      sharedCtx = { t: d.t || '', by: d.by || '', names };
      const card = n => { const x = findName(n); const btn = `<button class="btn primary vote-btn" data-vote="${esc(x ? x.n : n)}" aria-label="${L('Je vote pour {0}', esc(x ? x.n : n))}">${ICON.heart}<span>${L('Je vote')}</span></button>`;
        return x ? cardHTML(x).replace(/<button class="heart[^]*?<\/button>/, '').replace(/<\/article>$/, btn + '</article>') : `<article class="ncard" data-g="X"><div class="nm">${esc(n)}</div><div class="mean">${L('Inventé dans le Labo')}</div>${btn}</article>`; };
      sharedView(`<div class="shared-hero">${MASCOT('b', 'var(--pink)')}<p><span class="pill">${L('Envoyé par {0}', esc(d.by || L('un proche')))}</span></p><h2 style="margin-top:12px">${esc(d.t || L('Une liste de prénoms'))}</h2><p class="sub" style="margin:0 auto 16px">${d.by ? L('Touchez un prénom pour découvrir son sens et son histoire, puis votez pour votre préféré : votre vote sera envoyé à {0}.', esc(d.by)) : L('Touchez un prénom pour découvrir son sens et son histoire, puis votez pour votre préféré : votre vote sera envoyé aux parents.')}</p></div>
        <div class="grid" id="shGrid">${names.map(card).join('')}</div>
        <div class="row" style="justify-content:center;margin-top:26px"><button class="btn ghost" id="shImport">${L('Garder ces prénoms pour moi')}</button><button class="btn ghost" id="shExplore">${L("Découvrir l'application")}</button></div>`);
      $('#shImport').onclick = () => { names.forEach(n => { if (!inList(n)) S.list.push(n); }); save(); renderNav(); toast(PL(names.length, '{0} prénom ajouté à votre liste', '{0} prénoms ajoutés à votre liste')); leaveShared('list'); };
      $('#shExplore').onclick = () => leaveShared(S.onb ? 'swipe' : 'start');
      $('#shGrid').addEventListener('click', e => {
        const v = e.target.closest('[data-vote]'); if (v) { e.stopPropagation(); return castVote(v.dataset.vote); }
        const c = e.target.closest('.ncard'); if (c && c.dataset.n) openDetail(c.dataset.n);
      });
      $('#shGrid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ncard')) { e.preventDefault(); openDetail(e.target.dataset.n); } });
      return true;
    }
    if (p.has('duo')) {
      const d = dec(p.get('duo')); const ok = n => typeof n === 'string' && n.length < 40;
      const likes = Array.isArray(d.l) ? d.l.filter(ok) : [], supers = Array.isArray(d.s) ? d.s.filter(ok) : [];
      clean();
      // l'autre parent est importé dans le profil B (ou A si B est le profil actif) ; ses choix remplacent les précédents
      const slot = S.active === 'A' ? 'B' : 'A'; const prof = S.profiles[slot];
      prof.name = String(d.from || prof.name).slice(0, 30); prof.likes = [...new Set(likes)]; prof.supers = [...new Set(supers)];
      if (d.to && /^Parent [12]$/.test(P().name)) P().name = String(d.to).slice(0, 30);
      let adopted = false;
      if (!S.onb && d.r && typeof d.r === 'object') { S.rules = fixRules(d.r); if (typeof d.sn === 'string') S.surname = d.sn.slice(0, 40); if (typeof d.sb === 'string') { S.sibs = d.sb.slice(0, 80); parseSibs(); } S.onb = adopted = true; hCache.clear(); refreshCount(true); exploreDirty = true; }
      S.duo = true; S.duoMode = 'remote'; if (likes.length + supers.length) S.duoAt = Date.now(); const m = matches(); m.forEach(n => { if (!inList(n) && !S.removed.includes(n)) S.list.push(n); }); save();
      const total = likes.length + supers.length;
      if (!total) {
        sharedView(`<div class="shared-hero">${MASCOT('ws', 'var(--pink)')}<h2>${L('{0} vous invite à choisir le prénom ensemble 💞', esc(prof.name))}</h2><p class="sub" style="margin:0 auto 20px">${L('Swipez de votre côté, sur votre téléphone. Les prénoms que vous aimez tous les deux deviendront vos favoris absolus.')}${adopted ? ' ' + L('Ses critères ont été repris pour vous.') : ''}</p>
        <div class="row" style="justify-content:center"><a class="btn primary" href="#swipe">${L('Commencer à swiper')}</a></div></div>`);
        renderProfileBtn(); renderNav(); deck = null; return true;
      }
      sharedView(`<div class="shared-hero">${MASCOT('ws', 'var(--mint)')}<h2>${L("{0} vous a envoyé {1} j'aime", esc(prof.name), total)}${supers.length ? PL(supers.length, ' dont {0} coup de cœur ⭐', ' dont {0} coups de cœur ⭐') : ''}</h2><p class="sub" style="margin:0 auto 20px">${m.length ? L('Vous avez déjà {0} : {1}', `<b>${PL(m.length, '{0} favori absolu', '{0} favoris absolus')}</b>`, esc(m.slice(0, 8).join(', ')) + (m.length > 8 ? '…' : '')) : L("Aucun match pour l'instant : swipez à votre tour, ses préférés apparaîtront dans votre pile (sans vous dire lesquels 🤫).")}${adopted ? ' ' + L('Ses critères ont été repris pour vous.') : ''}</p>
        <div class="row" style="justify-content:center"><a class="btn primary" href="#swipe">${L('Swiper à mon tour')}</a><a class="btn soft" href="#list">${L('Voir la liste')}</a></div></div>`);
      renderProfileBtn(); renderNav(); deck = null; if (m.length) confetti();
      return true;
    }
    if (p.has('betr')) { const code = p.get('betr'); clean(); location.hash = 'bets'; show('bets'); importBet(code); return true; }
    if (p.has('bet')) {
      const d = dec(p.get('bet')); const pool = { cands: (d.c || []).map(String), due: d.due || '' };
      sharedView(`<div class="card-soft" style="max-width:560px;margin:10px auto">${MASCOT('q', 'var(--butter)')}<h2>${esc(d.t || L('Les paris sont ouverts'))}</h2><p class="sub">${L('Devinez le prénom, la date de naissance et le poids. Les parents vous classeront le grand jour !')}</p>
        ${betFormHTML(pool, 'f')}<button class="btn primary wide" id="fSend">${L('Envoyer mon pari aux parents')}</button><p class="muted" style="margin-top:10px">${L('Votre pari part sous forme de lien, par le canal de votre choix (SMS, WhatsApp…).')}</p></div>`);
      $('#fSend').onclick = async () => { const b = readBet('f'); if (!b) return; await shareLink(baseUrl() + '?betr=' + enc({ id: d.id, ...b }), L('🎲 Mon pari pour {0} : {1}', d.t, b.name) + (b.weight ? ', ' + kg(b.weight) + ' kg' : '') + (b.date ? ', ' + fmtDate(b.date) : '') + '. ' + L("Ouvrez le lien pour l'enregistrer !"), L('Mon pari'));
        $('#fSend').insertAdjacentHTML('afterend', `<p class="card-soft" style="margin-top:12px">${L('✅ Pari prêt : {0}', `<b>${esc(b.name)}</b>${b.date ? ', ' + fmtDate(b.date) : ''}${b.weight ? ', ' + kg(b.weight) + ' kg' : ''}`)}. ${L("S'il n'est pas parti, touchez de nouveau le bouton. Vous pouvez le modifier et le renvoyer : seul le dernier compte.")}</p>`); };
      return true;
    }
  } catch (e) { toast(L('Ce lien de partage semble abîmé')); clean(); }
  return false;
}

/* ---------- Confettis ---------- */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('#confetti'), ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#FF9EC0', '#9FD3FF', '#C9B5FF', '#FFE27A', '#9DE6C9', '#FF6F9F'];
  const ps = Array.from({ length: 160 }, () => ({ x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 4, c: rnd(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  let f = 0; (function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if (++f < 160) requestAnimationFrame(tick); else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- Démarrage ---------- */
// textes fixes de index.html (clé = texte français)
if (LANG !== 'fr') {
  document.title = L(document.title);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) { const v = t.nodeValue.trim(); if (v && DICT[v]) t.nodeValue = t.nodeValue.replace(v, DICT[v]); }
  $$('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && DICT[v]) el.setAttribute(a, DICT[v]); }));
}
{ const to = LANG === 'fr' ? 'en' : 'fr', b = $('#langBtn');
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg><span>${to.toUpperCase()}</span>`;
  b.lang = to; b.setAttribute('aria-label', to === 'en' ? 'English' : 'Français'); b.title = to === 'en' ? 'English' : 'Français';
  b.addEventListener('click', () => { S.lang = to; save(); if (currentView() === 'start') sessionStorage.setItem('smnWiz', wizI); location.reload(); }); }
{ const sw = sessionStorage.getItem('smnWiz'); if (sw !== null) { wizI = Math.min(+sw || 0, STEPS.length); sessionStorage.removeItem('smnWiz'); } }
$('#brandMark').innerHTML = MASCOT('', 'var(--pink)');
$('#groupToggle').checked = S.group; syncSort();
renderNav(); renderProfileBtn(); refreshCount(true);
if (!handleParams()) show(currentView());
})();
