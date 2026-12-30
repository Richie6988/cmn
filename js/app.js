/* Prénomz — application 100 % statique, données dans data/names.js, état dans localStorage. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const N = window.NAMES || [];
const DEC = window.NAMES_DECADES || [];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const letters = s => strip(s).replace(/[^a-z]/g, '');
const fmt = n => Number(n).toLocaleString('fr-FR');
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lcFirst = s => !s || /^(Dieu|Yahvé|Allah|Seigneur)\b/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const G_LABEL = { F: 'Fille', M: 'Garçon', X: 'Mixte' };
const REL = { chr: 'Saint du calendrier', bib: 'Biblique', isl: 'Connotation musulmane', hin: 'Hindoue', myt: 'Mythologie' };
const ICON = {
  explore: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
  swipe: '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="17" rx="3"/><path d="M3 7v10M21 7v10"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.4 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.8 0 6.1 3.8 4.7 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  lab: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  bets: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2"/><circle cx="15.5" cy="15.5" r="1.2"/><circle cx="12" cy="12" r="1.2"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.3 3.4 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.8 0 6.1 3.8 4.7 7.2C19.5 16.4 12 21 12 21z"/></svg>',
};
const TABS = [['explore', 'Découvrir'], ['swipe', 'Swipe'], ['list', 'Ma liste'], ['lab', 'Labo'], ['bets', 'Paris']];

/* ---------- Pré-calculs sur la base ---------- */
const byName = new Map(), byStrip = new Map(), groups = new Map(), ggroups = new Map(), fams = new Map();
const originCount = new Map();
N.forEach((x, i) => {
  x.i = i; x.s = strip(x.n); x.len = letters(x.n).length;
  x.op = x.o.split(/\s*[\/+]\s*/).map(s => s.trim()).filter(Boolean);
  x.po = x.op[0];
  x.d2 = x.d.slice(); x.d2[x.d2.length - 1] = x.d[x.d.length - 1] * 5; // 2020-21 extrapolé sur la décennie
  x.tr = ((x.d[12] * 5 + 50) / (x.d[10] + 50)) * Math.min(1, x.l / 150);
  x.ms = strip(x.m); x.os = strip(x.o); x.gk = x.k + '|' + x.g;
  byName.set(x.n, x); byStrip.set(x.s, x);
  if (!groups.has(x.k)) groups.set(x.k, []); groups.get(x.k).push(x);
  if (!ggroups.has(x.gk)) ggroups.set(x.gk, []); ggroups.get(x.gk).push(x);
  if (!fams.has(x.fam)) fams.set(x.fam, []); fams.get(x.fam).push(x);
  x.op.forEach(o => originCount.set(o, (originCount.get(o) || 0) + 1));
});
['F', 'M'].forEach(g => {
  N.filter(x => x.g === g || x.g === 'X').sort((a, b) => b.l - a.l).forEach((x, i) => { if (x.g === g || !x.rk) x.rk = i + 1; });
});
N.forEach(x => {
  x.tags = [];
  if (x.rk <= 50 && x.l > 0) x.tags.push('Top 50');
  if (x.d[11] / Math.max(x.d[10], 1) >= 1.8 && x.d[11] >= 1500) x.tags.push('En plein boom');
  if (x.y < 1965 && (x.d[12] * 5) / Math.max(x.d[10], 1) > 1.25 && x.l > 60) x.tags.push('Retour en grâce');
  if (Math.min(...x.d.slice(0, 12)) >= 2500) x.tags.push('Intemporel');
  if (x.l < 80) x.tags.push('Pépite rare');
});
const ORIGINS = [...originCount.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
const findName = s => byName.get(s) || byStrip.get(strip(String(s).trim()));

/* ---------- État ---------- */
const KEY = 'prenomz.v1';
const DEFAULT_RULES = { g: 'all', banLetters: '', banEnd: '', mustStart: '', noCompound: false, exOrigins: [], onlyOrigins: [], exRel: [], minLen: 0, maxLen: 0, pop: 'all', sameInitial: false, rhyme: false };
const newProfile = name => ({ name, likes: [], nopes: [], supers: [] });
let S = { rules: { ...DEFAULT_RULES }, profiles: { A: newProfile('Parent 1'), B: newProfile('Parent 2') }, active: 'A', duo: false, list: [], elo: {}, surname: '', pool: null, deckMode: 'mix', group: true, sort: 'recent', removed: [], votes: {}, me: '' };
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) S = { ...S, ...saved, rules: { ...DEFAULT_RULES, ...(saved.rules || {}) } }; } catch (e) { /* état neuf */ }
{ const A = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  if (!S.rules || typeof S.rules !== 'object') S.rules = { ...DEFAULT_RULES };
  S.list = A(S.list); S.removed = A(S.removed);
  ['exOrigins', 'onlyOrigins', 'exRel'].forEach(k => S.rules[k] = A(S.rules[k]));
  ['banLetters', 'banEnd', 'mustStart'].forEach(k => { if (typeof S.rules[k] !== 'string') S.rules[k] = ''; });
  ['minLen', 'maxLen'].forEach(k => S.rules[k] = +S.rules[k] || 0);
  if (!S.elo || typeof S.elo !== 'object') S.elo = {};
  if (S.pool && (typeof S.pool !== 'object' || !S.pool.id)) S.pool = null;
  if (S.pool) { S.pool.bets = Array.isArray(S.pool.bets) ? S.pool.bets.filter(b => b && typeof b === 'object') : []; S.pool.cands = A(S.pool.cands); }
  if (S.active !== 'B') S.active = 'A'; if (typeof S.surname !== 'string') S.surname = '';
  if (!S.profiles || typeof S.profiles !== 'object') S.profiles = {}; }
if (!Array.isArray(S.removed)) S.removed = []; if (!S.votes || typeof S.votes !== 'object') S.votes = {};
['A', 'B'].forEach(k => { const p = S.profiles[k] = { ...newProfile('Parent ' + (k === 'A' ? 1 : 2)), ...(S.profiles && S.profiles[k] || {}) }; ['likes', 'nopes', 'supers'].forEach(f => { if (!Array.isArray(p[f])) p[f] = []; }); });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* quota */ } };
const P = () => S.profiles[S.active];
const other = () => S.profiles[S.active === 'A' ? 'B' : 'A'];
const inList = n => S.list.includes(n);

/* ---------- Utilitaires UI ---------- */
let toastT;
function toast(msg, action, fn) {
  const t = $('#toast'); t.textContent = msg;
  if (action) { const b = document.createElement('button'); b.className = 'tact'; b.textContent = action; b.onclick = () => { t.classList.remove('on'); fn(); }; t.appendChild(b); }
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), action ? 5000 : 2600);
}
const fmtDate = (d, opt) => d ? new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', opt) : '';
function say(text) {
  if (!('speechSynthesis' in window)) return toast('La synthèse vocale n\'est pas disponible sur ce navigateur');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = .9;
  const v = speechSynthesis.getVoices().find(v => /^fr/i.test(v.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function askName() {
  const p = P();
  if (/^Parent [12]$/.test(p.name)) {
    const v = (prompt('Votre prénom ? (vos proches sauront de qui vient le lien)', '') || '').trim().slice(0, 30);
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
  try { await navigator.clipboard.writeText(text + '\n' + url); toast('Lien copié dans le presse-papiers 📋'); }
  catch (e) { prompt('Copiez ce lien :', url); }
}

function spark(d, w = 96, h = 30) {
  const max = Math.max(...d, 1), step = w / (d.length - 1);
  const pts = d.map((v, i) => [i * step, h - 2 - (v / max) * (h - 6)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path class="a" d="${line} L${w} ${h} L0 ${h}Z"/><path class="l" d="${line}"/></svg>`;
}

/* ---------- Règles de gestion ---------- */
const parseList = s => String(s || '').split(/[,;\s]+/).map(letters).filter(Boolean);
function vowelsEnd(s) { return /[aeiouy]$/.test(s); }
function passRules(x, r = S.rules) {
  if (r.g !== 'all' && x.g !== r.g && x.g !== 'X') return false;
  const L = letters(x.n);
  if (r.banLetters) { for (const ch of letters(r.banLetters)) if (L.includes(ch)) return false; }
  if (r.banEnd) { for (const e of parseList(r.banEnd)) if (L.endsWith(e)) return false; }
  if (r.mustStart) { const st = parseList(r.mustStart); if (st.length && !st.some(e => L.startsWith(e))) return false; }
  if (r.noCompound && x.c) return false;
  if (r.exOrigins.length && r.exOrigins.includes(x.po)) return false;
  if (r.onlyOrigins && r.onlyOrigins.length && !x.op.some(o => r.onlyOrigins.includes(o))) return false;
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
  return true;
}
function activeRuleCount() {
  const r = S.rules; let c = 0;
  ['banLetters', 'banEnd', 'mustStart'].forEach(k => r[k] && c++);
  if (r.noCompound) c++; c += r.exOrigins.length ? 1 : 0; c += (r.onlyOrigins || []).length ? 1 : 0; c += r.exRel.length ? 1 : 0;
  if (r.minLen || r.maxLen) c++; if (r.pop !== 'all') c++; if (r.sameInitial) c++; if (r.rhyme) c++;
  return c;
}

/* ---------- Harmonie prénom + nom ---------- */
function syll(s) { s = letters(s); if (s.length > 3) s = s.replace(/e$/, ''); s = s.replace(/i([ae])(?=l|n|r|s|$)/g, 'i_$1'); return Math.max(1, (s.match(/[aeiouy]+/g) || []).length); }
const hCache = new Map();
function harmony(x) {
  const s = letters(S.surname); if (!s) return null;
  const ck = s + '|' + x.n; if (hCache.has(ck)) return hCache.get(ck);
  const res = harmony0(x, s); hCache.set(ck, res); return res;
}
function harmony0(x, s) {
  const f = letters(x.n); let score = 100; const notes = [];
  if (vowelsEnd(f) && /^[aeiouyh]/.test(s)) { score -= 15; notes.push('Hiatus : la voyelle finale bute sur le nom'); }
  else if (!vowelsEnd(f) && f.slice(-1) === s[0]) { score -= 10; notes.push('Les deux sons se collent à la jonction'); }
  if (f.slice(-2) === s.slice(-2)) { score -= 22; notes.push('Rime avec le nom de famille'); }
  if (s.includes(f) || f.includes(s)) { score -= 25; notes.push('Le prénom et le nom se répètent'); }
  const a = syll(f), b = syll(s);
  if (a >= 4 && b >= 3) { score -= 15; notes.push('Ensemble long à prononcer'); }
  if (a === 1 && b === 1) { score -= 10; notes.push('Un peu sec : deux syllabes uniques'); }
  if (a === b && a > 1) { score -= 6; notes.push('Même nombre de syllabes : rythme un peu plat'); }
  const ini = (f[0] + s[0]).toUpperCase();
  if (['WC', 'PQ', 'QI', 'PD', 'FN', 'CC', 'BB', 'VD', 'QQ'].includes(ini)) { score -= 12; notes.push(`Initiales ${ini[0]}.${ini[1]}. : gare aux surnoms`); }
  if (f[0] === s[0]) notes.push('Allitération (même initiale) : effet signature');
  if (!notes.length) notes.push('Enchaînement fluide, rythme contrasté 👌');
  return { score: Math.max(5, Math.min(100, score)), notes };
}

/* ---------- Navigation ---------- */
function renderNav() {
  const html = TABS.map(([id, label]) => `<button class="tab" data-tab="${id}">${ICON[id]}<span>${label}</span>${id === 'list' && S.list.length ? `<b class="cnt">${S.list.length}</b>` : ''}</button>`).join('');
  $('#tabs').innerHTML = html; $('#bottomnav').innerHTML = html;
  const cur = currentView();
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === cur));
}
const currentView = () => (location.hash.slice(1) || 'explore');
function show(view) {
  if (!$('#view-' + view) || view === 'shared') view = 'explore';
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
  b.innerHTML = `<span class="dot ${S.active === 'A' ? 'a' : 'b'}">${esc(P().name[0] || '?')}</span><span class="l">${esc(P().name)}</span>`;
}
$('#profileBtn').addEventListener('click', () => { S.active = S.active === 'A' ? 'B' : 'A'; save(); renderProfileBtn(); toast(`C'est au tour de ${P().name} 👋`); deck = null; if (currentView() === 'swipe') renderDeck(); renderDuo(); });

/* ---------- Découvrir ---------- */
const QUICK = [
  ['Pas de « a »', () => letters(S.rules.banLetters).includes('a'), () => { S.rules.banLetters = letters(S.rules.banLetters).includes('a') ? S.rules.banLetters.replace(/[aàâä]/gi, '') : S.rules.banLetters + 'a'; }],
  ['Pas de finale en -a', () => parseList(S.rules.banEnd).includes('a'), () => { const l = parseList(S.rules.banEnd); S.rules.banEnd = (l.includes('a') ? l.filter(x => x !== 'a') : [...l, 'a']).join(', '); }],
  ['Pas de prénom composé', () => S.rules.noCompound, () => { S.rules.noCompound = !S.rules.noCompound; }],
  ['Sans connotation religieuse', () => Object.keys(REL).every(k => S.rules.exRel.includes(k)), () => { S.rules.exRel = Object.keys(REL).every(k => S.rules.exRel.includes(k)) ? [] : Object.keys(REL); }],
  ['Court (≤ 5 lettres)', () => S.rules.maxLen === 5, () => { if (S.rules.maxLen === 5) { S.rules.maxLen = S.rules.prevMax || 0; } else { S.rules.prevMax = S.rules.maxLen; S.rules.maxLen = 5; if (S.rules.minLen > 5) S.rules.minLen = 0; } }],
  ['Hors top 100', () => S.rules.pop === 'notop', () => { S.rules.pop = S.rules.pop === 'notop' ? 'all' : 'notop'; }],
];
function renderQuick() {
  $('#quickChips').innerHTML = QUICK.map((q, i) => `<button class="chip neg ${q[1]() ? 'on' : ''}" aria-pressed="${q[1]()}" data-q="${i}">${q[0]}</button>`).join('');
  const c = activeRuleCount(); const b = $('#rulesBadge'); b.hidden = !c; b.textContent = c;
}
$('#quickChips').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; QUICK[b.dataset.q][2](); rulesChanged(); });

let results = [], shown = 0, randomOrder = null;
const PAGE = 60;
function computeResults() {
  const q = strip($('#q').value.trim());
  let r = N.filter(x => passRules(x) && (!q || x.s.includes(q) || x.os.includes(q) || x.ms.includes(q)));
  const sorts = {
    recent: (a, b) => b.l - a.l || b.r - a.r,
    trend: (a, b) => b.tr - a.tr,
    rare: (a, b) => (a.l < 5) - (b.l < 5) || a.l - b.l || b.t - a.t,
    total: (a, b) => b.t - a.t,
    az: (a, b) => a.n.localeCompare(b.n, 'fr'),
    harmony: (a, b) => ((harmony(b) || {}).score || 0) - ((harmony(a) || {}).score || 0) || b.l - a.l,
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
  const tag = x.tags.find(t => t !== 'Pépite rare') || x.tags[0];
  return `<article class="ncard" data-g="${x.g}" data-n="${esc(x.n)}" tabindex="0" role="button" aria-label="${esc(x.n)}, ${G_LABEL[x.g].toLowerCase()}, ${esc(x.o)} : ${esc(x.m)}">
    <button class="heart ${inList(x.n) ? 'on' : ''}" data-heart="${esc(x.n)}" aria-pressed="${inList(x.n)}" aria-label="${inList(x.n) ? 'Retirer ' + esc(x.n) + ' de ma liste' : 'Ajouter ' + esc(x.n) + ' à ma liste'}">${ICON.heart}</button>
    <div class="nm">${esc(x.n)}</div>
    <div class="meta"><span class="pill g-${x.g}">${G_LABEL[x.g]}</span><span class="pill">${esc(x.po)}</span>${tag ? `<span class="pill tag">${tag}</span>` : ''}</div>
    <div class="mean">${esc(x.m)}</div>
    ${g.length ? `<div class="variants">+${g.length} orthographe${g.length > 1 ? 's' : ''} : ${esc(g.slice(0, 3).map(y => y.n).join(', '))}${g.length > 3 ? '…' : ''}</div>` : ''}
    <div class="foot"><div class="num"><b>${fmt(x.l)}</b> en 2021<br>${fmt(x.t)} depuis 1900</div>${spark(x.d2)}</div>
  </article>`;
}
function renderExplore(reset = true) {
  if (reset) { results = computeResults(); shown = 0; $('#grid').innerHTML = ''; }
  const slice = results.slice(shown, shown + PAGE); shown += slice.length;
  $('#grid').insertAdjacentHTML('beforeend', slice.map(cardHTML).join(''));
  $('#resultCount').textContent = results.length ? `${fmt(results.length)} prénom${results.length > 1 ? 's' : ''}${S.group ? ' (orthographes regroupées)' : ''}` : '';
  if (!results.length) $('#grid').innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="em">🫥</div><p>Aucun prénom ne passe vos règles. Assouplissez-les ou essayez le <a href="#lab">générateur</a> !</p></div>`;
}
new IntersectionObserver(es => { if (es[0].isIntersecting && shown < results.length && currentView() === 'explore') renderExplore(false); }, { rootMargin: '600px' }).observe($('#sentinel'));
let qT; $('#q').addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => renderExplore(), 140); });
$('#genderSeg').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; S.rules.g = b.dataset.g; rulesChanged(); });
$('#groupToggle').addEventListener('change', e => { S.group = e.target.checked; save(); renderExplore(); });
$('#sortSel').addEventListener('change', e => {
  S.sort = e.target.value; randomOrder = null; save();
  if (S.sort === 'harmony' && !S.surname) { openRules(); toast('Indiquez votre nom de famille dans les règles'); }
  renderExplore();
});
$('#grid').addEventListener('click', e => {
  const h = e.target.closest('[data-heart]'); if (h) { e.stopPropagation(); toggleList(h.dataset.heart); syncHearts(); return; }
  const c = e.target.closest('.ncard'); if (c) openDetail(c.dataset.n);
});
$('#grid').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ncard')) { e.preventDefault(); openDetail(e.target.dataset.n); } });
function syncGenderSeg() { $$('#genderSeg button').forEach(b => { b.classList.toggle('on', b.dataset.g === S.rules.g); b.setAttribute('aria-pressed', b.dataset.g === S.rules.g); }); }

function removeFromList(n) {
  const i = S.list.indexOf(n); if (i < 0) return;
  S.list.splice(i, 1); if (!S.removed.includes(n)) S.removed.push(n); save(); renderNav(); syncHearts();
  if (typeof B !== 'undefined' && B && (B.cur.includes(n) || B.next.includes(n))) { B = null; renderBattle(); }
  if (currentView() === 'list') renderList();
  toast(`${n} retiré de la liste`, 'Annuler', () => { S.list.splice(i, 0, n); S.removed = S.removed.filter(x => x !== n); save(); renderNav(); syncHearts(); if (currentView() === 'list') renderList(); });
}
function toggleList(n, force) {
  const has = inList(n);
  if (has && force !== true) { removeFromList(n); }
  else if (!has) { S.list.push(n); S.removed = S.removed.filter(x => x !== n); toast(`${n} ajouté à la liste 💛`); }
  save(); renderNav();
}

/* ---------- Fiche détail ---------- */
function chartSVG(x) {
  const d = x.d2, max = Math.max(...d, 1), w = 520, h = 150, bw = w / d.length;
  const pk = d.indexOf(max);
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" style="--gc:var(--${x.g})">${d.map((v, i) => {
    const bh = Math.max(2, (v / max) * (h - 28));
    return `<rect class="${i === pk ? 'peak' : ''}" x="${i * bw + 4}" y="${h - 16 - bh}" width="${bw - 8}" height="${bh}" rx="4"><title>${DEC[i]}s : ${fmt(x.d[i])} naissances${i === d.length - 1 ? ' (2020-2021)' : ''}</title></rect><text x="${i * bw + bw / 2}" y="${h - 3}" text-anchor="middle">${String(DEC[i]).slice(2)}</text>`;
  }).join('')}</svg>`;
}
function openDetail(name) {
  const x = findName(name); if (!x) return;
  const vars = groups.get(x.k).filter(y => y !== x);
  const fam = (fams.get(x.fam) || []).filter(y => y.k !== x.k).sort((a, b) => b.t - a.t);
  const h = harmony(x);
  const gl = x.g === 'M' ? 'garçons' : 'filles';
  $('#modalCard').innerHTML = `
  <div class="d-head" data-g="${x.g}">
    <button class="icon-btn close" data-close aria-label="Fermer">✕</button>
    <div class="meta" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;position:relative"><span class="pill g-${x.g}">${G_LABEL[x.g]}</span>${x.c ? '<span class="pill">Prénom composé</span>' : ''}${x.tags.map(t => `<span class="pill tag">${t}</span>`).join('')}</div>
    <h2 class="big" id="dName">${esc(x.n)}</h2>
    ${S.surname ? `<div class="muted" style="position:relative;margin-top:6px">${esc(fullName(x.n))}</div>` : ''}
  </div>
  <div class="d-body">
    <div class="d-sec"><h3>Étymologie</h3><p class="etym">« ${esc(clean1(x.m))} »</p></div>
    <div class="d-sec"><h3>Origine</h3><p>${esc(x.o)}${x.fam && strip(x.fam) !== x.s && findName(x.fam) ? ` · famille de <a href="#" data-open="${esc(x.fam)}">${esc(x.fam)}</a>` : ''}${x.f ? ` · fêté le <b>${esc(x.f)}</b>` : ''}</p>
      ${x.rel.length ? `<p class="muted" style="margin-top:4px">Connotation : ${x.rel.map(r => REL[r]).join(' · ')}</p>` : ''}</div>
    <div class="kpis">
      <div class="kpi"><b>${fmt(x.t)}</b><small>fois donné depuis 1900</small></div>
      <div class="kpi"><b>${fmt(x.l)}</b><small>bébés en 2021</small></div>
      <div class="kpi"><b>${x.l ? '#' + x.rk : '—'}</b><small>rang 2021 (${gl})</small></div>
      <div class="kpi"><b>${x.y}</b><small>année record</small></div>
    </div>
    <div class="d-sec"><h3>Naissances par décennie</h3>${chartSVG(x)}</div>
    ${vars.length ? `<div class="d-sec"><h3>Autres orthographes (même son)</h3><div class="chips">${vars.map(v => `<button class="chip" data-open="${esc(v.n)}">${esc(v.n)} · ${fmt(v.t)}</button>`).join('')}</div></div>` : ''}
    ${fam.length ? `<div class="d-sec"><h3>Même racine</h3><div class="chips">${fam.slice(0, 14).map(v => `<button class="chip" data-open="${esc(v.n)}">${esc(v.n)}</button>`).join('')}</div></div>` : ''}
    <div class="d-sec"><h3>Harmonie avec votre nom</h3>${h ? `<div class="harm"><div class="ring" style="--p:${h.score}"><b>${h.score}</b></div><ul>${h.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : `<div class="row"><input id="snInline" placeholder="Votre nom de famille" style="flex:1;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px"><button class="btn soft sm" id="snSave">Tester</button></div>`}</div>
    <div class="d-actions">
      <button class="btn primary" id="dHeart">${inList(x.n) ? '💛 Dans ma liste' : '🤍 Ajouter à ma liste'}</button>
      <button class="btn soft" id="dSay">🔊 Écouter</button>
      <button class="btn soft" id="dPhrase">✍️ Une phrase</button>
      <button class="btn ghost" id="dShare">Partager</button>
    </div>
  </div>`;
  openModal();
  if (sharedCtx && sharedCtx.names.includes(x.n)) { $('#dHeart').textContent = `💌 Je vote pour ${x.n}`; $('#dHeart').onclick = () => castVote(x.n); } else
  $('#dHeart').onclick = () => { toggleList(x.n); $('#dHeart').textContent = inList(x.n) ? '💛 Dans ma liste' : '🤍 Ajouter à ma liste'; syncHearts(); };
  $('#dSay').onclick = () => say(fullName(x.n));
  $('#dPhrase').onclick = () => { closeModal(); location.hash = 'lab'; setTimeout(() => { $('#phName').value = x.n; genPhrase(); }, 50); };
  $('#dShare').onclick = () => askName() && shareLink(baseUrl() + '?list=' + enc({ t: 'Coup de cœur', n: [x.n], by: P().name }), `${x.n} : « ${x.m} » (${x.o}). Qu'en pensez-vous ?`, x.n);
  const sb = $('#snSave'); if (sb) sb.onclick = () => { S.surname = $('#snInline').value.trim(); save(); openDetail(x.n); };
}
function syncHearts() { $$('.heart[data-heart]').forEach(h => { const on = inList(h.dataset.heart); h.classList.toggle('on', on); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', (on ? 'Retirer ' : 'Ajouter ') + h.dataset.heart + (on ? ' de ma liste' : ' à ma liste')); }); }
let lastFocus = null;
const BG = () => $$('header.topbar, main, footer.foot, nav.bottomnav');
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
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openDetail(o.dataset.open); $('#modalCard').scrollTop = 0; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeRules(); } });

/* ---------- Tiroir des règles ---------- */
let rulesFocus = null;
function openRules() { rulesFocus = document.activeElement; renderRules(); $('#rulesDrawer').classList.add('on'); trap(true); setTimeout(() => { const i = $('#rulesBody input'); if (i) i.focus(); }, 60); }
function closeRules() { if (!$('#rulesDrawer').classList.contains('on')) return; $('#rulesDrawer').classList.remove('on'); trap(false); (rulesFocus && rulesFocus.isConnected ? rulesFocus : $('#rulesBtn')).focus(); }
$('#rulesBtn').addEventListener('click', openRules);
$('#rulesDrawer').addEventListener('click', e => { if (e.target.id === 'rulesDrawer' || e.target.closest('[data-close]')) closeRules(); });
$('#resetRules').addEventListener('click', () => { S.rules = { ...DEFAULT_RULES, exOrigins: [], onlyOrigins: [], exRel: [] }; rulesChanged(); renderRules(); });
const chipB = (cls, on, attr, label) => `<button class="chip ${cls} ${on ? 'on' : ''}" aria-pressed="${!!on}" ${attr}>${label}</button>`;
let oriMode = 'ex';
function renderRules() {
  const r = S.rules;
  $('#rulesBody').innerHTML = `
  <p class="muted" style="margin:10px 0 0" aria-live="polite"><b style="color:var(--ink)" id="rulesCount"></b> prénoms respectent vos règles.</p>
  <div class="rule"><h4>Notre nom de famille</h4><p>Pour tester l'harmonie, écouter le prénom complet et éviter rimes et initiales identiques.</p>
    <input type="text" data-r="surname" value="${esc(S.surname)}" placeholder="ex : Martin" aria-label="Nom de famille">
    <div class="chips">${chipB('neg', r.sameInitial, 'data-t="sameInitial"', 'Pas la même initiale')}${chipB('neg', r.rhyme, 'data-t="rhyme"', 'Pas de rime avec le nom')}</div></div>
  <div class="rule"><h4>Lettres interdites</h4><p>Ex. « a » pour bannir tout prénom contenant un a (accents compris). Plusieurs lettres possibles : « ay ».</p><input type="text" data-r="banLetters" value="${esc(r.banLetters)}" placeholder="ex : a" aria-label="Lettres interdites"></div>
  <div class="rule"><h4>Terminaisons interdites</h4><p>Séparées par des virgules : « a, ie, o ».</p><input type="text" data-r="banEnd" value="${esc(r.banEnd)}" placeholder="ex : a, ie" aria-label="Terminaisons interdites"></div>
  <div class="rule"><h4>Doit commencer par</h4><p>Une ou plusieurs initiales : « l, m ».</p><input type="text" data-r="mustStart" value="${esc(r.mustStart)}" placeholder="ex : l" aria-label="Initiales autorisées"></div>
  <div class="rule"><h4>Format</h4><div class="chips">${chipB('neg', r.noCompound, 'data-t="noCompound"', 'Pas de prénom composé')}</div>
    <p style="margin-top:10px" id="lenLbl"></p>
    <div class="range-row"><input type="range" min="0" max="10" value="${r.minLen}" data-n="minLen" aria-label="Longueur minimale"><input type="range" min="0" max="12" value="${r.maxLen}" data-n="maxLen" aria-label="Longueur maximale (0 = illimitée)"></div></div>
  <div class="rule"><h4>Popularité</h4><div class="chips">${[['all', 'Tous'], ['top', 'Top 100 uniquement'], ['notop', 'Hors top 100'], ['rare', 'Rares (< 150 / an)']].map(([v, l]) => chipB('', r.pop === v, `data-pop="${v}"`, l)).join('')}</div></div>
  <div class="rule"><h4>Exclure des connotations religieuses</h4><p>Indicatif : basé sur l'étymologie et le calendrier des saints.</p><div class="chips">${Object.entries(REL).map(([k, l]) => chipB('neg', r.exRel.includes(k), `data-rel="${k}"`, l)).join('')}</div></div>
  <div class="rule"><h4>Origines</h4><div class="seg" id="oriSeg" style="margin:4px 0 8px"><button data-om="ex">Exclure</button><button data-om="only">Garder uniquement</button></div>
    <p id="oriHelp"></p><div class="chips" id="oriChips"></div></div>`;
  renderOrigins(); syncRules();
}
function renderOrigins() {
  const r = S.rules, arr = oriMode === 'ex' ? r.exOrigins : r.onlyOrigins;
  $('#oriHelp').textContent = oriMode === 'ex' ? "Touchez une origine pour exclure les prénoms dont c'est l'origine principale." : "Seuls les prénoms ayant au moins une de ces origines seront proposés.";
  $('#oriChips').innerHTML = ORIGINS.map(o => chipB(oriMode === 'ex' ? 'neg' : 'pick', arr.includes(o), `data-ori="${esc(o)}"`, `${esc(o)} <small>${originCount.get(o)}</small>`)).join('');
  $$('#oriSeg button').forEach(b => b.classList.toggle('on', b.dataset.om === oriMode));
}
let countT;
function syncRules() {
  const r = S.rules, el = $('#rulesCount'); if (!el) return;
  const mn = r.maxLen ? Math.min(r.minLen, r.maxLen) : r.minLen, mx = r.maxLen ? Math.max(r.minLen, r.maxLen) : 0;
  $('#lenLbl').textContent = `Longueur : ${mn || 2} à ${mx || '∞'} lettres`;
  clearTimeout(countT); countT = setTimeout(() => { el.textContent = fmt(N.reduce((c, x) => c + passRules(x), 0)); }, 120);
}
const rb = $('#rulesBody');
rb.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.r === 'surname') { S.surname = t.value; hCache.clear(); rulesChanged(false); syncRules(); return; }
  if (t.dataset.r) { S.rules[t.dataset.r] = t.value; rulesChanged(false); syncRules(); }
  if (t.dataset.n) { S.rules[t.dataset.n] = +t.value; rulesChanged(false); syncRules(); }
});
rb.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const r = S.rules;
  if (b.dataset.om) { oriMode = b.dataset.om; renderOrigins(); return; }
  if (b.dataset.t) r[b.dataset.t] = !r[b.dataset.t];
  else if (b.dataset.pop) { r.pop = b.dataset.pop; $$('[data-pop]', rb).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
  else if (b.dataset.rel) r.exRel = r.exRel.includes(b.dataset.rel) ? r.exRel.filter(x => x !== b.dataset.rel) : [...r.exRel, b.dataset.rel];
  else if (b.dataset.ori) { const k = oriMode === 'ex' ? 'exOrigins' : 'onlyOrigins'; r[k] = r[k].includes(b.dataset.ori) ? r[k].filter(x => x !== b.dataset.ori) : [...r[k], b.dataset.ori]; }
  else return;
  if (!b.dataset.pop) { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); }
  rulesChanged(); syncRules();
});
let rcT;
function rulesChanged(now = true) {
  save(); renderQuick(); syncGenderSeg(); deck = null;
  clearTimeout(rcT); rcT = setTimeout(() => { renderExplore(); if (currentView() === 'swipe') renderDeck(); }, now ? 0 : 200);
}

/* ---------- Swipe ---------- */
let deck = null, swHist = [];
function buildDeck() {
  const p = P(); const judged = [...p.likes, ...p.nopes, ...p.supers]; const seen = new Set(judged);
  const seenG = new Set(S.group ? judged.map(n => (findName(n) || {}).gk).filter(Boolean) : []);
  let pool = N.filter(x => passRules(x) && !seen.has(x.n) && !seenG.has(x.gk));
  if (S.group) { const g = new Set(); pool = pool.filter(x => !g.has(x.gk) && g.add(x.gk)); }
  const m = S.deckMode;
  if (m === 'top') pool.sort((a, b) => b.l - a.l);
  else if (m === 'rare') pool = shuffle(pool.filter(x => x.l < 150 && x.l > 0));
  else if (m === 'vintage') pool = shuffle(pool.filter(x => x.y < 1970 && x.l >= 20));
  else pool = pool.map(x => [x, Math.random() * (1 + Math.log10(x.l + 10))]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  // en mode duo, glisser en priorité les prénoms que l'autre parent a aimés (sans dire lesquels !)
  if (S.duo) { const o = new Set([...other().likes, ...other().supers]); const a = pool.filter(x => o.has(x.n)), b = pool.filter(x => !o.has(x.n)); pool = []; while (a.length || b.length) { if (b.length) pool.push(...b.splice(0, 3)); if (a.length) pool.push(a.shift()); } }
  return pool.map(x => x.n);
}
function scardHTML(x, cls) {
  return `<div class="scard ${cls}" data-g="${x.g}" data-n="${esc(x.n)}" ${cls ? 'aria-hidden="true"' : `tabindex="0" aria-roledescription="carte" aria-label="${esc(x.n)}, ${esc(x.m)}. Flèche droite : oui, gauche : non."`}><div class="glow"></div>
    <div class="stamp yes">OUI</div><div class="stamp no">NON</div><div class="stamp sup">COUP DE CŒUR</div>
    <div class="meta" style="display:flex;gap:6px;flex-wrap:wrap;position:relative"><span class="pill g-${x.g}">${G_LABEL[x.g]}</span><span class="pill">${esc(x.o)}</span>${x.tags.slice(0, 1).map(t => `<span class="pill tag">${t}</span>`).join('')}</div>
    <div class="big">${esc(x.n)}</div>
    <div class="mean">« ${esc(clean1(x.m))} »</div>
    ${S.group && ggroups.get(x.gk).length > 1 ? `<div class="variants" style="position:relative;margin-top:6px">Aussi : ${esc(ggroups.get(x.gk).filter(y => y !== x).slice(0, 4).map(y => y.n).join(', '))}</div>` : ''}
    ${spark(x.d2, 300, 46)}
    <div class="stats"><div class="stat"><b>${fmt(x.l)}</b><small>bébés en 2021</small></div><div class="stat"><b>${x.l ? '#' + x.rk : '—'}</b><small>classement</small></div><div class="stat"><b>${x.y}</b><small>année record</small></div></div>
  </div>`;
}
function renderDeck() {
  if (!deck) deck = buildDeck();
  const el = $('#deck');
  const top = deck.slice(0, 3).map(findName).filter(Boolean);
  if (!top.length) { el.innerHTML = `<div class="empty"><div class="em">🎉</div><h3>Plus aucun prénom !</h3><p>Vous avez tout vu avec ces règles. Assouplissez-les, changez de pile ou passez à la battle.</p><a class="btn primary" href="#list">Voir ma liste</a></div>`; renderDuo(); return; }
  el.innerHTML = top.map((x, i) => scardHTML(x, ['', 'behind', 'behind2'][i])).reverse().join('');
  bindDrag(el.querySelector('.scard:not(.behind):not(.behind2)'));
  $('#swipeSub').textContent = S.duo ? `C'est au tour de ${P().name}. Un match = vous l'aimez tous les deux. ${fmt(deck.length)} prénoms dans la pile.` : `Glissez à droite si vous aimez, à gauche sinon. ${fmt(deck.length)} prénoms dans la pile.`;
  renderDuo();
}
function bindDrag(card) {
  if (!card) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, drag = false;
  const st = { yes: card.querySelector('.stamp.yes'), no: card.querySelector('.stamp.no'), sup: card.querySelector('.stamp.sup') };
  card.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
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
  else {
    (action === 'super' ? p.supers : p.likes).push(n);
    const o = other(); const matched = S.duo && (o.likes.includes(n) || o.supers.includes(n));
    if ((!S.duo || matched) && !inList(n)) { S.list.push(n); S.removed = S.removed.filter(x => x !== n); rec.added = true; }
    if (matched) setTimeout(() => matchPop(n), 300);
  }
  swHist.push(rec); if (swHist.length > 50) swHist.shift();
  deck.shift(); save(); renderNav();
  $('#swipeLive').textContent = `${n} : ${{ like: 'oui', nope: 'non', super: 'coup de cœur' }[action]}. ${deck.length} restants.`;
  setTimeout(renderDeck, 260);
}
function undo() {
  const h = swHist.pop(); if (!h) return toast('Rien à annuler');
  const p = S.profiles[h.prof];['likes', 'nopes', 'supers'].forEach(k => p[k] = p[k].filter(x => x !== h.n));
  if (h.added) S.list = S.list.filter(x => x !== h.n);
  if (S.active !== h.prof) { S.active = h.prof; deck = null; toast(`Retour au tour de ${P().name}`); }
  if (!deck) deck = buildDeck();
  deck = [h.n, ...deck.filter(x => x !== h.n)]; save(); renderNav(); renderProfileBtn(); renderDeck(); renderDuo();
}
function matchPop(n) {
  const x = findName(n); const d = document.createElement('div'); d.className = 'match-pop';
  d.innerHTML = `<div class="in"><h2>C'est un match !</h2><p>${esc(S.profiles.A.name)} et ${esc(S.profiles.B.name)} aiment tous les deux</p><div class="nm">${esc(n)}</div><p style="opacity:.8">« ${esc(x ? clean1(x.m) : '')} »</p><button class="btn primary">Continuer à swiper</button></div>`;
  document.body.appendChild(d); confetti();
  d.addEventListener('click', () => d.remove());
}
$('#likeBtn').addEventListener('click', () => decide('like'));
$('#nopeBtn').addEventListener('click', () => decide('nope'));
$('#superBtn').addEventListener('click', () => decide('super'));
$('#undoBtn').addEventListener('click', undo);
$('#sayBtn').addEventListener('click', () => deck && deck[0] && say(fullName(deck[0])));
document.addEventListener('keydown', e => {
  if (currentView() !== 'swipe' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('#modal').classList.contains('on')) return;
  const k = { ArrowRight: 'like', ArrowLeft: 'nope', ArrowUp: 'super' }[e.key];
  if (k) { e.preventDefault(); decide(k); } else if (e.key === 'ArrowDown') { e.preventDefault(); undo(); }
});
$('#deckSeg').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; S.deckMode = b.dataset.d; save(); $$('#deckSeg button').forEach(x => x.classList.toggle('on', x === b)); deck = null; renderDeck(); });

function matches() { const A = S.profiles.A, B = S.profiles.B; const b = new Set([...B.likes, ...B.supers]); return [...new Set([...A.likes, ...A.supers])].filter(n => b.has(n)); }
function renderDuo() {
  const A = S.profiles.A, B = S.profiles.B;
  $('#duoBox').innerHTML = `
    <div class="row" style="justify-content:space-between"><div><h3 style="margin:0">💞 Mode duo</h3><p class="muted" style="margin:4px 0 0">Chacun swipe de son côté (même téléphone ou par lien). Seuls les matchs entrent dans la liste.</p></div>
    <label class="switch"><input type="checkbox" id="duoToggle" ${S.duo ? 'checked' : ''}><span></span>${S.duo ? 'Activé' : 'Désactivé'}</label></div>
    ${S.duo ? `<div class="duo-grid">
      ${['A', 'B'].map(k => { const p = S.profiles[k]; return `<div class="who ${S.active === k ? 'on' : ''}" data-who="${k}"><input value="${esc(p.name)}" data-pname="${k}" aria-label="Nom du parent"><small>${p.likes.length + p.supers.length} j'aime · ${p.nopes.length} non ${S.active === k ? '· <b>à vous de jouer</b>' : '· toucher pour passer la main'}</small></div>`; }).join('')}
    </div>
    <div class="row"><span class="pill tag">${matches().length} match${matches().length > 1 ? 's' : ''}</span>
      <button class="btn soft sm" id="sendLikes">📨 Envoyer mes j'aime à ${esc(other().name)}</button>
      <button class="btn ghost sm" id="resetSwipes">Recommencer mes swipes</button></div>` : `<div class="row" style="margin-top:12px"><button class="btn ghost sm" id="resetSwipes">Revoir les prénoms écartés</button></div>`}`;
  const t = $('#duoToggle'); t.onchange = () => { S.duo = t.checked; save(); deck = null; renderProfileBtn(); renderDeck(); };
  $$('[data-who]').forEach(w => w.addEventListener('click', e => { if (e.target.tagName === 'INPUT') return; S.active = w.dataset.who; save(); deck = null; renderProfileBtn(); renderDeck(); }));
  $$('[data-pname]').forEach(i => i.addEventListener('change', () => { S.profiles[i.dataset.pname].name = i.value.trim() || 'Parent'; save(); renderProfileBtn(); renderDuo(); }));
  const s = $('#sendLikes'); if (s) s.onclick = () => { askName(); const p = P(); shareLink(baseUrl() + '?duo=' + enc({ from: p.name, to: /^Parent [12]$/.test(other().name) ? '' : other().name, l: p.likes.slice(-400), s: p.supers.slice(-100) }), `${p.name} a swipé ses prénoms préférés. Ouvre ce lien pour découvrir vos matchs 💞`, 'Nos matchs de prénoms'); };
  const r = $('#resetSwipes'); if (r) r.onclick = () => { const p = P(); if (!confirm('Effacer les « non » de ' + p.name + ' ?')) return; p.nopes = []; save(); deck = null; renderDeck(); };
}

/* ---------- Liste & battle ---------- */
const elo = n => S.elo[n] || 1000;
function renderList() {
  const el = $('#shortlist');
  $('#battleBtn').hidden = S.list.length < 2; $('#shareListBtn').hidden = !S.list.length;
  if (!S.list.length) { el.innerHTML = `<div class="empty"><div class="em">💛</div><h3>Votre liste est vide</h3><p>Ajoutez des prénoms avec le cœur, ou swipez pour la remplir.</p><a class="btn primary" href="#swipe">Commencer à swiper</a></div>`; $('#battleArea').innerHTML = ''; return; }
  const items = S.list.slice().sort((a, b) => elo(b) - elo(a));
  const played = Object.keys(S.elo).length > 0;
  const liked = (k, n) => S.profiles[k].likes.includes(n) || S.profiles[k].supers.includes(n);
  el.innerHTML = `<div class="slist">${items.map((n, i) => {
    const x = findName(n); const sup = S.profiles.A.supers.includes(n) || S.profiles.B.supers.includes(n);
    return `<div class="sitem"><div class="rank ${played ? 'r' + (i + 1) : ''}" aria-hidden="true">${played ? i + 1 : sup ? '★' : ''}</div>
      <div class="info"><button class="nm" data-open-d="${esc(n)}">${esc(n)}</button><small>${x ? esc(x.o + ' · ' + x.m) : '🧪 Création du Labo'}</small>${(S.votes[n] || []).length ? `<span class="votes">👍 ${S.votes[n].length} vote${S.votes[n].length > 1 ? 's' : ''} : ${esc(S.votes[n].join(', '))}</span>` : ''}</div>
      ${S.duo ? `<div class="who-likes">${liked('A', n) ? `<span class="dot a" title="${esc(S.profiles.A.name)}">${esc(S.profiles.A.name[0])}</span>` : ''}${liked('B', n) ? `<span class="dot b" title="${esc(S.profiles.B.name)}">${esc(S.profiles.B.name[0])}</span>` : ''}</div>` : ''}
      ${played ? `<span class="elo">${elo(n)} pts</span>` : ''}
      <button class="icon-btn" data-say="${esc(n)}" title="Écouter" aria-label="Écouter ${esc(n)}">🔊</button><button class="icon-btn" data-rm="${esc(n)}" title="Retirer" aria-label="Retirer ${esc(n)}">✕</button></div>`;
  }).join('')}</div>${played ? '<p class="muted" style="margin-top:10px">Classement Elo, mis à jour à chaque duel de battle.</p>' : ''}`;
}
$('#shortlist').addEventListener('click', e => {
  const t = e.target.closest('[data-rm],[data-say],[data-open-d]'); if (!t) return;
  if (t.dataset.rm) { removeFromList(t.dataset.rm); }
  else if (t.dataset.say) say(fullName(t.dataset.say));
  else if (findName(t.dataset.openD)) openDetail(t.dataset.openD);
});
let B = null;
function startBattle() {
  if (S.list.length < 2) return toast('Il faut au moins 2 prénoms dans la liste');
  const pool = shuffle(S.list).slice(0, 64);
  if (S.list.length > 64) toast('Battle limitée aux 64 premiers tirés au sort');
  B = { cur: pool, next: [], i: 0, done: 0, total: pool.length - 1 };
  renderBattle(); $('#battleArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function roundLabel(n) { return n <= 2 ? 'Finale' : n <= 4 ? 'Demi-finales' : n <= 8 ? 'Quarts de finale' : n <= 16 ? 'Huitièmes de finale' : n <= 32 ? 'Seizièmes de finale' : 'Premier tour'; }
function renderBattle() {
  const a = $('#battleArea'); if (!B) { a.innerHTML = ''; return; }
  if (B.i >= B.cur.length - 1) { // fin du tour (bye éventuel)
    if (B.i === B.cur.length - 1) B.next.push(B.cur[B.i]);
    if (B.next.length === 1) {
      const w = B.next[0], x = findName(w);
      a.innerHTML = `<div class="battle champion"><div class="round-lbl">Champion·ne de la battle</div><div class="nm grad">${esc(w)}</div><p class="sub" style="margin:6px auto 16px">${x ? '« ' + esc(clean1(x.m)) + ' »' : ''}</p>
        <div class="row" style="justify-content:center"><button class="btn primary" id="bAgain">Rejouer</button><button class="btn soft" id="bSay">🔊 ${esc(fullName(w))}</button><button class="btn ghost" id="bShare">Partager le vainqueur</button></div></div>`;
      confetti(); $('#bAgain').onclick = startBattle; $('#bSay').onclick = () => say(fullName(w));
      $('#bShare').onclick = () => shareLink(baseUrl() + '?list=' + enc({ t: 'Vainqueur de notre battle', n: [w, ...S.list.filter(n => n !== w)], by: P().name }), `🏆 ${w} remporte notre battle de prénoms !`, 'Battle de prénoms');
      return;
    }
    B.cur = shuffle(B.next); B.next = []; B.i = 0;
  }
  const [l, r] = [B.cur[B.i], B.cur[B.i + 1]]; const xl = findName(l), xr = findName(r);
  a.innerHTML = `<div class="battle"><div class="round-lbl">${roundLabel(B.cur.length)} · duel ${B.done + 1}/${B.total}</div>
    <h3 style="margin-top:6px">Lequel préférez-vous ?</h3>
    <div class="versus"><button class="fighter" data-win="${esc(l)}"><span class="nm">${esc(l)}</span><small>${xl ? esc(xl.m) : 'Création du Labo'}</small></button><div class="vs">VS</div><button class="fighter" data-win="${esc(r)}"><span class="nm">${esc(r)}</span><small>${xr ? esc(xr.m) : 'Création du Labo'}</small></button></div>
    <div class="row" style="justify-content:center"><button class="btn ghost sm" id="bListen">🔊 Écouter les deux</button><button class="btn ghost sm" id="bStop">Arrêter</button></div>
    <div class="progress"><i style="width:${(B.done / B.total) * 100}%"></i></div></div>`;
  $$('[data-win]', a).forEach(b => b.onclick = () => duel(b.dataset.win, b.dataset.win === l ? r : l));
  $('#bListen').onclick = () => { say(fullName(l)); if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance('ou bien, ' + fullName(r)); u.lang = 'fr-FR'; u.rate = .9; speechSynthesis.speak(u); } };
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
  if (!S.list.length) return toast('Votre liste est vide');
  askName();
  const top = S.list.slice().sort((a, b) => elo(b) - elo(a));
  shareLink(baseUrl() + '?list=' + enc({ t: 'Notre shortlist de prénoms', n: top, by: S.duo ? S.profiles.A.name + ' & ' + S.profiles.B.name : P().name }), `Voici notre shortlist (${top.length} prénoms) — votez pour votre préféré ! 👶`, 'Notre shortlist');
});

/* ---------- Labo : générateur de prénoms ---------- */
const STYLES = {
  all: ['Toutes origines', /./], latin: ['Latin & grec', /Latin|Grec|Italien|Espagnol|Portugais/], celte: ['Celte & breton', /Celte|Breton|Gaélique|Irlandais|Gallois/],
  nord: ['Germanique & nordique', /Germanique|Scandinave|Anglo|Slave|Nordique/], orient: ['Arabe, turc & perse', /Arabe|Turc|Perse|Berbère/],
  hebr: ['Hébraïque & biblique', /Hébra|Araméen/], world: ['Bout du monde', /Japonais|Hawaïen|Sanskrit|Chinois|Mandingue|Amérindien|Basque|Égyptien|Africain/],
};
let labReady = false;
function prepLab() {
  if (labReady) return; labReady = true;
  $('#genStyle').innerHTML = Object.entries(STYLES).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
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
    if (!passRules({ n: cand, g, c: 0, op: [], rel: [], len: L.length, rk: 999, l: 0 }, { ...S.rules, pop: 'all', exOrigins: [], exRel: [] })) continue;
    out.add(L); res.push(cand);
  }
  return res.map(n => {
    const L = letters(n); let bp = null, bs = null, lp = 1, ls = 1;
    train.forEach(x => {
      const y = letters(x.n); let p = 0; while (p < y.length && y[p] === L[p]) p++;
      let s = 0; while (s < y.length && y[y.length - 1 - s] === L[L.length - 1 - s]) s++;
      if (p > lp || (p === lp && bp && x.t > bp.t)) { lp = p; bp = x; }
      if (s > ls || (s === ls && bs && x.t > bs.t)) { ls = s; bs = x; }
    });
    let insp = 'Une sonorité 100 % inédite';
    const short = m => lcFirst(String(m).split(/[;:(]/)[0].replace(/[«»]/g, '').trim());
    if (bp && bs && bp !== bs) insp = `Mi-${bp.n}, mi-${bs.n}`;
    else if (bp || bs) { const z = bp || bs; insp = `Cousin de ${z.n} — « ${short(z.m)} »`; }
    return { n: n.replace(/^Mae/, 'Maë').replace(/^Noe(?=[^l])/, 'Noé'), insp };
  });
}
$('#genBtn').addEventListener('click', () => {
  const g = $('#genG').value, st = $('#genStyle').value, pre = $('#genStart').value.trim(), len = $('#genLen').value;
  let r = markovGen(g, st, pre, len), relaxed = [];
  if (r.length < 4 && pre) { r = r.concat(markovGen(g, st, '', len)).slice(0, 12); relaxed.push('début libre'); }
  if (r.length < 4 && st !== 'all') { r = r.concat(markovGen(g, 'all', pre, len)).slice(0, 12); relaxed.push('toutes origines'); }
  if (relaxed.length && r.length) toast('Peu de résultats : contraintes assouplies (' + relaxed.join(', ') + ')');
  $('#genOut').innerHTML = r.length ? r.map(x => `<button class="gen-chip" data-gen="${esc(x.n)}"><b>${esc(x.n)}</b><small>${esc(x.insp)}</small></button>`).join('') + '<p class="muted" style="width:100%;margin:4px 0 0">Touchez un prénom pour l\'ajouter à votre liste. Aucun n\'existe dans la base INSEE retenue.</p>'
    : '<p class="muted">Aucun prénom trouvé avec ces contraintes (et vos règles). Essayez un autre début ou une autre longueur.</p>';
});
$('#genOut').addEventListener('click', e => { const b = e.target.closest('[data-gen]'); if (!b) return; toggleList(b.dataset.gen); b.style.borderColor = inList(b.dataset.gen) ? 'var(--coral)' : ''; say(fullName(b.dataset.gen)); });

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
function genPhrase() {
  const raw = $('#phName').value.trim(); if (!raw) return toast('Tapez un prénom');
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
      `🚀 ${n}, la pépite ${known ? og(x.o, 1) : 'maison'} du berceau. Proposition de valeur : ${known ? `« ${m} »` : 'un prénom que personne d’autre n’a'}. ${x && x.tags.length ? `Traction : ${x.tags[0].toLowerCase()}. ` : ''}Levée de fonds : 3 tétines et un doudou.`,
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
    $('#phOut').innerHTML = '<div class="acro">' + lines.join('<br>') + '</div>' + `<button class="btn soft sm copy" id="phCopy">Copier</button>`;
  } else {
    $('#phOut').innerHTML = esc(rnd(T[tone])) + `<button class="btn soft sm copy" id="phCopy">Copier</button>`;
  }
  $('#phCopy').onclick = () => { const t = $('#phOut').innerText.replace(/Copier$/, '').trim(); navigator.clipboard?.writeText(t).then(() => toast('Copié ✨')); };
}
$('#phBtn').addEventListener('click', genPhrase);

/* ---------- Paris entre amis ---------- */
function betScore(b, rv) {
  let s = 0; const det = [];
  const bn = findName(b.name), rn = findName(rv.name);
  if (strip(b.name) === strip(rv.name)) { s += 50; det.push('prénom exact +50'); }
  else if (bn && rn && bn.k === rn.k) { s += 35; det.push('même son +35'); }
  else if (letters(b.name)[0] === letters(rv.name)[0]) { s += 10; det.push('bonne initiale +10'); }
  if (b.date && rv.date) { const d = Math.abs((new Date(b.date + 'T12:00:00') - new Date(rv.date + 'T12:00:00')) / 864e5); const p = Math.max(0, Math.round(30 - 3 * d)); if (p) { s += p; det.push(`date +${p}`); } }
  if (b.weight && rv.weight) { const p = Math.max(0, Math.round(20 - 40 * Math.abs(b.weight - rv.weight))); if (p) { s += p; det.push(`poids +${p}`); } }
  const tb = (b.date && rv.date ? Math.abs(new Date(b.date) - new Date(rv.date)) / 864e5 : 99) * 10 + (b.weight && rv.weight ? Math.abs(b.weight - rv.weight) : 9);
  return { s, det, tb };
}
function betFormHTML(pool, prefix) {
  return `<div class="field"><span>Votre prénom</span><input id="${prefix}Who" placeholder="ex : Tata Sophie" maxlength="40"></div>
    <div class="field"><span>Votre pronostic de prénom</span><input id="${prefix}Name" list="${prefix}Cands" placeholder="Choisir ou taper" maxlength="40"><datalist id="${prefix}Cands">${(pool.cands || []).map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
    ${pool.cands && pool.cands.length ? `<div class="cand">${pool.cands.map(c => `<button class="chip" data-pick="${prefix}" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
    <div class="form-row"><label>Date de naissance<input type="date" id="${prefix}Date" min="${esc(pool.due ? shiftDate(pool.due, -60) : '')}" max="${esc(pool.due ? shiftDate(pool.due, 45) : '')}"></label><label>Poids (kg)<input type="text" inputmode="decimal" id="${prefix}Weight" placeholder="ex : 3,4" maxlength="5"></label></div>${pool.due ? `<p class="muted" style="margin:-4px 0 8px">Terme prévu le ${fmtDate(pool.due, { day: 'numeric', month: 'long' })}</p>` : ''}
    <div class="field"><span>Gage / mise (pour le fun)</span><input id="${prefix}Stake" placeholder="ex : 1 resto, 10 couches, une nuit de baby-sitting" maxlength="60"></div>`;
}
function shiftDate(d, days) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + days); return x.toISOString().slice(0, 10); }
function readBet(prefix) {
  const who = $('#' + prefix + 'Who').value.trim(), name = $('#' + prefix + 'Name').value.trim();
  if (!who || !name) { toast('Indiquez au moins votre prénom et votre pronostic'); return null; }
  const raw = $('#' + prefix + 'Weight').value.trim().replace(',', '.');
  let weight = raw ? parseFloat(raw) : null;
  if (weight && weight > 100) weight = weight / 1000; // saisi en grammes
  if (raw && (!weight || weight < 1 || weight > 6.5)) { toast('Poids attendu entre 1 et 6,5 kg (ex : 3,4)'); $('#' + prefix + 'Weight').focus(); return null; }
  return { who, name, date: $('#' + prefix + 'Date').value, weight: weight ? Math.round(weight * 100) / 100 : null, stake: $('#' + prefix + 'Stake').value.trim(), ts: Date.now() };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { $('#' + b.dataset.pick + 'Name').value = b.dataset.v; $$(`[data-pick="${b.dataset.pick}"]`).forEach(x => { x.classList.toggle('on', x === b); x.classList.add('pick'); x.setAttribute('aria-pressed', x === b); }); } });
function renderBets() {
  const el = $('#betsArea'); const pool = S.pool;
  if (!pool) {
    const c = S.list.slice().sort((a, b) => elo(b) - elo(a)).slice(0, 8);
    el.innerHTML = `<div class="card-soft" style="max-width:640px"><h3>🎲 Créer le tableau des paris</h3>
      <div class="field"><span>Titre</span><input id="pTitle" value="${esc('Le bébé ' + (S.surname ? S.surname : 'de la famille'))}" maxlength="60"></div>
      <div class="field"><span>Date prévue du terme</span><input type="date" id="pDue"></div>
      <div class="field"><span>Prénoms proposés aux parieurs (facultatif, séparés par des virgules)</span><input id="pCands" value="${esc(c.join(', '))}" placeholder="Laissez vide pour garder le mystère"></div>
      <label class="switch" style="margin:8px 0 14px"><input type="checkbox" id="pDecoy" checked><span></span>Ajouter 3 leurres pour brouiller les pistes 😏</label>
      <button class="btn primary wide" id="pCreate">Créer et inviter les copains</button></div>`;
    $('#pCreate').onclick = () => {
      let cands = parseNames($('#pCands').value);
      if ($('#pDecoy').checked && cands.length) { const dec = shuffle(N.filter(x => x.l > 300 && !cands.includes(x.n) && (x.g === (findName(cands[0]) || {}).g))).slice(0, 3).map(x => x.n); cands = shuffle([...cands, ...dec]); }
      S.pool = { id: Math.random().toString(36).slice(2, 10), title: $('#pTitle').value.trim() || 'Le bébé', due: $('#pDue').value, cands, bets: [], reveal: null };
      save(); renderBets(); toast('Tableau créé ! Partagez le lien 🎉');
    };
    return;
  }
  const rv = pool.reveal;
  const ranked = pool.bets.map(b => ({ ...b, ...(rv ? betScore(b, rv) : { s: 0, det: [], tb: 0 }) })).sort((a, b) => rv ? b.s - a.s || a.tb - b.tb : a.ts - b.ts);
  ranked.forEach((b, i) => { b.rank = i && ranked[i - 1].s === b.s && ranked[i - 1].tb === b.tb ? ranked[i - 1].rank : i + 1; });
  const counts = {}; pool.bets.forEach(b => counts[b.name] = (counts[b.name] || 0) + 1);
  const fav = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  el.innerHTML = `<div class="bets-grid">
    <div class="card-soft"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(pool.title)}</h3><span class="pill">${pool.bets.length} pari${pool.bets.length > 1 ? 's' : ''}</span></div>
      ${pool.due ? `<p class="muted">Terme prévu le ${fmtDate(pool.due, { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}
      ${fav && !rv ? `<p>🔥 Favori des parieurs : <b>${esc(fav[0])}</b> (${fav[1]} vote${fav[1] > 1 ? 's' : ''})</p>` : ''}
      ${rv ? `<div class="podium">${[1, 0, 2].map(i => ranked[i] ? `<div class="p${Math.min(ranked[i].rank, 3)}"><span>${['🥇', '🥈', '🥉'][Math.min(ranked[i].rank, 3) - 1]}</span><b>${esc(ranked[i].who)}</b><small>${ranked[i].s} pts</small></div>` : '').join('')}</div>` : ''}
      ${ranked.length ? ranked.map(b => `<div class="bet-row"><div>${rv ? `<b>${b.rank}.</b> ` : ''}<b>${esc(b.who)}</b> parie sur <b>${esc(b.name)}</b><br><small>${b.date ? fmtDate(b.date) : 'date ?'} · ${b.weight ? String(b.weight).replace('.', ',') + ' kg' : 'poids ?'}${b.stake ? ' · mise : ' + esc(b.stake) : ''}${rv ? ' · ' + b.det.join(', ') : ''}</small></div>${rv ? `<span class="score">${b.s}</span>` : `<button class="icon-btn" data-delbet="${b.ts}">✕</button>`}</div>`).join('') : '<p class="muted">Aucun pari pour l\'instant. Envoyez le lien d\'invitation !</p>'}
      ${!rv ? `<details style="margin-top:14px"><summary class="btn ghost sm">+ Ajouter un pari sur ce téléphone</summary>${betFormHTML(pool, 'h')}<button class="btn primary wide" id="hAdd">Enregistrer le pari</button></details>` : ''}
    </div>
    <div style="display:grid;gap:20px;align-content:start">
      <div class="card-soft"><h3>📨 Inviter les copains</h3><p class="muted">Ils ouvrent le lien, font leur pronostic et vous renvoient leur pari en un clic.</p><button class="btn primary wide" id="pInvite">Partager le lien d'invitation</button>
        <p class="muted" style="margin-top:14px">Un pari reçu par message ? Ouvrez simplement son lien, ou collez-le ici :</p><div class="row"><input id="pImport" placeholder="Coller le lien du pari" style="flex:1;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:9px 12px"><button class="btn soft sm" id="pImportBtn">Importer</button></div></div>
      <div class="card-soft"><h3>${rv ? '🎉 Révélé !' : '👶 Le grand jour'}</h3>
        ${rv ? `<p>C'est <b>${esc(rv.name)}</b>${rv.weight ? ', ' + String(rv.weight).replace('.', ',') + ' kg' : ''}${rv.date ? ', né·e le ' + fmtDate(rv.date) : ''} !</p><button class="btn soft sm" id="pShareRes">Partager le classement</button> <button class="btn ghost sm" id="pUnreveal">Annuler la révélation</button>` :
      `<p class="muted">Saisissez la vérité pour calculer le classement : prénom exact 50 pts, même son 35, initiale 10, date jusqu'à 30, poids jusqu'à 20.</p>
        <div class="field"><span>Prénom</span><input id="rName" placeholder="Le vrai prénom"></div><div class="form-row"><label>Date<input type="date" id="rDate"></label><label>Poids (kg)<input type="number" step="0.01" id="rWeight"></label></div><button class="btn primary wide" id="pReveal">Révéler et classer</button>`}
        <button class="btn ghost sm" id="pReset" style="margin-top:12px">Supprimer ce tableau</button></div>
    </div></div>`;
  $$('[data-delbet]', el).forEach(b => b.onclick = () => { pool.bets = pool.bets.filter(x => String(x.ts) !== b.dataset.delbet); save(); renderBets(); });
  const ha = $('#hAdd'); if (ha) ha.onclick = () => { const b = readBet('h'); if (b) { const i = pool.bets.findIndex(x => strip(x.who) === strip(b.who)); if (i >= 0) pool.bets[i] = b; else pool.bets.push(b); save(); renderBets(); toast('Pari enregistré 🎲'); } };
  $('#pInvite').onclick = () => shareLink(baseUrl() + '?bet=' + enc({ id: pool.id, t: pool.title, due: pool.due, c: pool.cands }), `🎲 ${pool.title} : à vous de parier sur le prénom, la date et le poids !`, pool.title);
  $('#pImportBtn').onclick = () => { const v = $('#pImport').value; const m = v.match(/betr=([\w-]+)/); if (!m) return toast('Lien de pari invalide'); importBet(m[1]); };
  const r = $('#pReveal'); if (r) r.onclick = () => { const name = $('#rName').value.trim(); if (!name) return toast('Indiquez le prénom'); pool.reveal = { name, date: $('#rDate').value, weight: parseFloat($('#rWeight').value) || null }; save(); renderBets(); confetti(); };
  const u = $('#pUnreveal'); if (u) u.onclick = () => { pool.reveal = null; save(); renderBets(); };
  const sr = $('#pShareRes'); if (sr) sr.onclick = () => shareLink(baseUrl(), `🎉 ${pool.title} s'appelle ${rv.name} !\n🏆 Classement des paris :\n` + ranked.slice(0, 10).map(b => `${b.rank}. ${b.who} — ${b.s} pts (${b.name})${b.stake ? ' · mise : ' + b.stake : ''}`).join('\n') + (ranked[0] && ranked[0].stake ? `\n🎁 ${ranked[0].who} remporte : ${ranked[0].stake}` : ''), pool.title);
  $('#pReset').onclick = () => { if (confirm('Supprimer le tableau et tous les paris ?')) { S.pool = null; save(); renderBets(); } };
}
const parseNames = s => String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(x => (findName(x) || {}).n || x).slice(0, 15);
function importBet(code) {
  try {
    const b = dec(code);
    if (!S.pool) return toast("Ce pari est destiné au téléphone qui a créé le tableau des paris");
    if (S.pool.id !== b.id) return toast('Ce pari concerne un autre tableau');
    if (S.pool.reveal) return toast(`Trop tard : les résultats sont déjà révélés (pari de ${String(b.who).slice(0, 40)} refusé)`);
    const who = String(b.who || '').slice(0, 40); if (!who || !b.name) throw new Error('bet');
    const w = +b.weight; const bet = { who, name: String(b.name).slice(0, 40), date: /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : '', weight: w >= 1 && w <= 6.5 ? w : null, stake: String(b.stake || '').slice(0, 60), ts: +b.ts || Date.now() };
    const i = S.pool.bets.findIndex(x => strip(x.who) === strip(who));
    if (i >= 0) { if (S.pool.bets[i].ts === bet.ts) return toast('Pari déjà enregistré'); S.pool.bets[i] = bet; toast(`Pari de ${who} mis à jour 🔄`); }
    else { S.pool.bets.push(bet); toast(`Pari de ${who} ajouté 🎲`); }
    save(); renderBets();
  } catch (e) { toast('Lien de pari illisible'); }
}

/* ---------- Pages partagées (liens) ---------- */
function castVote(n) {
  const ctx = sharedCtx || {};
  let me = S.me || (/^Parent [12]$/.test(P().name) ? '' : P().name);
  if (!me) { me = (prompt('Votre prénom, pour que les parents sachent qui a voté :', '') || '').trim().slice(0, 30); if (!me) return; }
  S.me = me; save();
  shareLink(baseUrl() + '?vote=' + enc({ n, by: me, t: ctx.t || '' }), `👍 ${me} vote pour ${n} !${ctx.by ? ' (pour ' + ctx.by + ')' : ''} Ouvrez le lien pour enregistrer mon vote.`, 'Mon vote');
  toast(`Vote pour ${n} prêt à être envoyé${ctx.by ? ' à ' + ctx.by : ''} 💌`);
}
function sharedView(html) { $('#view-shared').innerHTML = html; $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-shared')); $$('.tab').forEach(t => t.classList.remove('on')); }
function handleParams() {
  const p = new URLSearchParams(location.search); const clean = () => history.replaceState(null, '', location.pathname + location.hash);
  try {
    if (p.has('vote')) {
      const d = dec(p.get('vote')); clean();
      const n = String(d.n || '').slice(0, 40), by = String(d.by || 'Un proche').slice(0, 30);
      if (!n) throw new Error('vote');
      const v = S.votes[n] = Array.isArray(S.votes[n]) ? S.votes[n] : [];
      Object.keys(S.votes).forEach(k => { if (k !== n) S.votes[k] = S.votes[k].filter(x => x !== by); }); // un vote par personne
      if (!v.includes(by)) v.push(by);
      if (!inList(n)) S.list.push(n);
      save(); renderNav(); location.hash = 'list'; show('list'); toast(`👍 ${by} a voté pour ${n} !`); confetti();
      return true;
    }
    if (p.has('list')) {
      const d = dec(p.get('list')); const names = (Array.isArray(d.n) ? d.n : []).slice(0, 60).map(String);
      if (!names.length) throw new Error('list');
      sharedCtx = { t: d.t || '', by: d.by || '', names };
      const card = n => { const x = findName(n); const btn = `<button class="btn primary vote-btn" data-vote="${esc(x ? x.n : n)}">💌 Je vote pour ${esc(x ? x.n : n)}</button>`;
        return x ? cardHTML(x).replace(/<button class="heart[^]*?<\/button>/, '').replace(/<\/article>$/, btn + '</article>') : `<article class="ncard" data-g="X"><div class="nm">${esc(n)}</div><div class="mean">🧪 Prénom inventé dans le Labo</div>${btn}</article>`; };
      sharedView(`<div class="shared-hero"><p class="pill tag" style="display:inline-block">Envoyé par ${esc(d.by || 'un proche')}</p><h2 style="margin-top:12px">${esc(d.t || 'Une liste de prénoms')}</h2><p class="sub" style="margin:0 auto 16px">Touchez un prénom pour découvrir son sens et son histoire, puis votez pour votre préféré : votre vote sera envoyé ${d.by ? 'à ' + esc(d.by) : 'aux parents'}.</p></div>
        <div class="grid" id="shGrid">${names.map(card).join('')}</div>
        <div class="row" style="justify-content:center;margin-top:26px"><button class="btn ghost" id="shImport">Garder ces prénoms pour moi</button><button class="btn ghost" id="shExplore">Découvrir l'application</button></div>`);
      $('#shImport').onclick = () => { names.forEach(n => { if (!inList(n)) S.list.push(n); }); save(); renderNav(); toast(`${names.length} prénoms ajoutés à votre liste`); leaveShared('list'); };
      $('#shExplore').onclick = () => leaveShared('explore');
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
      if (!likes.length && !supers.length) { toast("Ce lien ne contient aucun j'aime"); return false; }
      // l'autre parent est importé dans le profil B (ou A si B est le profil actif) ; ses choix remplacent les précédents
      const slot = S.active === 'A' ? 'B' : 'A'; const prof = S.profiles[slot];
      prof.name = String(d.from || prof.name).slice(0, 30); prof.likes = [...new Set(likes)]; prof.supers = [...new Set(supers)];
      if (d.to && /^Parent [12]$/.test(P().name)) P().name = String(d.to).slice(0, 30);
      S.duo = true; const m = matches(); m.forEach(n => { if (!inList(n) && !S.removed.includes(n)) S.list.push(n); }); save();
      const total = likes.length + supers.length;
      sharedView(`<div class="shared-hero"><div style="font-size:3rem">💞</div><h2>${esc(prof.name)} vous a envoyé ${total} j'aime${supers.length ? ` dont ${supers.length} coup${supers.length > 1 ? 's' : ''} de cœur ⭐` : ''}</h2><p class="sub" style="margin:0 auto 20px">${m.length ? `Vous avez déjà <b>${m.length} match${m.length > 1 ? 's' : ''}</b> : ${esc(m.slice(0, 8).join(', '))}${m.length > 8 ? '…' : ''}` : 'Aucun match pour l\'instant : swipez à votre tour, ses préférés apparaîtront dans votre pile (sans vous dire lesquels 🤫).'}</p>
        <div class="row" style="justify-content:center"><a class="btn primary" href="#swipe">Swiper à mon tour</a><a class="btn soft" href="#list">Voir la liste</a></div></div>`);
      renderProfileBtn(); renderNav(); deck = null; if (m.length) confetti();
      return true;
    }
    if (p.has('betr')) { const code = p.get('betr'); clean(); location.hash = 'bets'; show('bets'); importBet(code); return true; }
    if (p.has('bet')) {
      const d = dec(p.get('bet')); const pool = { cands: (d.c || []).map(String), due: d.due || '' };
      sharedView(`<div class="card-soft" style="max-width:560px;margin:10px auto"><div style="font-size:2.4rem">🎲</div><h2>${esc(d.t || 'Les paris sont ouverts')}</h2><p class="sub">Devinez le prénom, la date de naissance et le poids. Les parents vous classeront le grand jour !</p>
        ${betFormHTML(pool, 'f')}<button class="btn primary wide" id="fSend">Envoyer mon pari aux parents</button><p class="muted" style="margin-top:10px">Votre pari part sous forme de lien, par le canal de votre choix (SMS, WhatsApp…).</p></div>`);
      $('#fSend').onclick = async () => { const b = readBet('f'); if (!b) return; await shareLink(baseUrl() + '?betr=' + enc({ id: d.id, ...b }), `🎲 Mon pari pour ${d.t} : ${b.name}${b.weight ? ', ' + b.weight + ' kg' : ''}${b.date ? ', le ' + fmtDate(b.date) : ''}. Ouvrez le lien pour l'enregistrer !`, 'Mon pari');
        $('#fSend').insertAdjacentHTML('afterend', `<p class="card-soft" style="margin-top:12px">✅ Pari prêt : <b>${esc(b.name)}</b>${b.date ? ', ' + fmtDate(b.date) : ''}${b.weight ? ', ' + String(b.weight).replace('.', ',') + ' kg' : ''}. S'il n'est pas parti, touchez de nouveau le bouton. Vous pouvez le modifier et le renvoyer : seul le dernier compte.</p>`); };
      return true;
    }
  } catch (e) { toast('Ce lien de partage semble abîmé'); clean(); }
  return false;
}

/* ---------- Confettis ---------- */
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('#confetti'), ctx = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#FF6F61', '#7B61FF', '#13B8A6', '#FFC24B', '#FFB4A2'];
  const ps = Array.from({ length: 160 }, () => ({ x: c.width / 2, y: c.height / 3, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 4, r: Math.random() * 6 + 4, c: rnd(cols), a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  let f = 0; (function tick() {
    ctx.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if (++f < 160) requestAnimationFrame(tick); else ctx.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- Démarrage ---------- */
$('#countAll').textContent = fmt(N.length);
$('#groupToggle').checked = S.group; $('#sortSel').value = S.sort;
$$('#deckSeg button').forEach(b => b.classList.toggle('on', b.dataset.d === S.deckMode));
syncGenderSeg(); renderQuick(); renderNav(); renderProfileBtn(); renderExplore();
if (!handleParams()) show(currentView());
})();
