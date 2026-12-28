'use strict';
const KEY = 'nido.v1';
// Los temas y la cuenta atras viven en los datos (cfg), no aqui: este codigo
// puede ser publico y no debe contar de que va. Esto es solo el punto de partida.
const CFG = { u: 0, cuenta: null, secs: [['s-casa', 'Zuhause', 'home', [['casa', 'Zuhause']]], ['s-papeles', 'Papierkram', 'doc', [['papeles', 'Papierkram']]], ['s-viajes', 'Reisen', 'line', [['viajes', 'Reisen']]], ['s-otras', 'Sonstiges', 'list', [['otras', 'Sonstiges']]]] };
const subsOf = secs => secs.flatMap(s => s[3].map(b => ({ id: b[0], name: b[1], sec: s })));
const SECS = () => S.cfg.secs, SUBS = () => subsOf(S.cfg.secs);
const ICON = {
  car: 'M3 16v-4l2-6h14l2 6v4zM3 12h18M6 16v3M18 16v3', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', pulse: 'M3 12h4l3-8 4 16 3-8h4', cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z', case: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', line: 'M6 4v16M6 6h12M6 12h8M6 18h11',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', ok: 'M5 12l5 5 9-10', back: 'M15 5l-7 7 7 7', go: 'M9 5l7 7-7 7',
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const MES = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const DIA = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const $ = i => document.getElementById(i);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Fechas: siempre texto AAAA-MM-DD, en hora local.
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const num = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const today = () => iso(new Date());
const plus = (s, n) => new Date((num(s) + n) * 864e5).toISOString().slice(0, 10);
const until = s => num(s) - num(today());
const mon = s => ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][+s.slice(5, 7) - 1];
const short = s => `${+s.slice(8)}. ${mon(s)}`;
const long = s => `${DIA[new Date(num(s) * 864e5).getUTCDay()]}, ${+s.slice(8)}. ${MES[+s.slice(5, 7) - 1]}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const when = s => { const n = until(s); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === -1 ? 'War gestern fällig' : n > 1 && n < 7 ? cap(DIA[new Date(num(s) * 864e5).getUTCDay()]) : n < 0 ? `War am ${short(s)} fällig` : short(s) + (s.slice(0, 4) !== today().slice(0, 4) && n > 200 ? ' ' + s.slice(0, 4) : ''); };
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(num(s)) && plus(s, 0) === s;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function demo() {
  const t = today(), act = a => a && { act: { k: a[0], by: a[1], at: Date.now() - a[2] * 36e5, ...(a[3] !== undefined && { from: plus(t, a[3]) }) } };
  return { v: 1, demo: true, set: { due: plus(t, DEMO.due), yo: DEMO.yo, pareja: DEMO.pareja, copia: '', u: 0 }, cfg: CFG,
    tasks: DEMO.tasks.map((x, i) => ({ id: 'd' + i, sub: x[0], title: x[1], date: x[2] === null ? '' : plus(t, x[2]), who: x[3], note: x[4] || '', done: !!x[5], u: 0, ...act(x[6]) })),
    appts: DEMO.appts.map((x, i) => ({ id: 'c' + i, title: x[0], date: plus(t, x[1]), time: x[2], place: x[3], note: x[4], after: '', who: x[5], u: 0, ...act(x[6]) })) };
}
// Dos clases de tarea: acciones y decisiones. Si nadie lo ha elegido (sin tipo),
// se deduce del texto; en cuanto se elige, manda lo elegido.
const pinta = x => /entscheid|aussuchen|auswählen|engeren? wahl|steht fest|^[^:]*\?\s*$/i.test(x);
const dec = t => t.tipo ? t.tipo === 'e' : pinta(t.title);
const HECHO = { add: 'hat hinzugefügt', done: 'hat erledigt', undo: 'hat wieder geöffnet', date: 'hat verschoben', edit: 'hat geändert', del: 'hat gelöscht' };
function cleanCfg(c) {
  const s = x => typeof x === 'string' ? x.slice(0, 200) : '', ok = x => typeof x === 'string' && /^[a-z][\w-]{0,40}$/.test(x);
  if (!c || !Array.isArray(c.secs)) return CFG;
  const seen = new Set(), secs = c.secs.filter(x => Array.isArray(x) && ok(x[0]) && x[0].startsWith('s-') && Array.isArray(x[3])).map(x => [x[0], s(x[1]) || 'Ohne Namen', Object.hasOwn(ICON, x[2]) ? x[2] : 'list', x[3].filter(b => Array.isArray(b) && ok(b[0]) && !seen.has(b[0]) && seen.add(b[0])).map(b => [b[0], s(b[1]) || 'Ohne Namen'])]).filter(x => x[3].length);
  if (!seen.has('otras')) secs.push(['s-otras', 'Sonstiges', 'list', [['otras', 'Sonstiges']]]);
  const q = c.cuenta, n = x => Number.isInteger(x) && x > 0 && x < 5000;
  return { u: Number.isFinite(c.u) ? c.u : 0, secs, cuenta: q && n(q.dias) ? { dias: q.dias, paso: s(q.paso) || 'Woche', campo: s(q.campo) || 'Datum', fecha: s(q.fecha) || 'Termin', hitos: (Array.isArray(q.hitos) ? q.hitos : []).filter(h => Array.isArray(h) && n(h[0])).map(h => [h[0], s(h[1])]) } : null };
}
// Lo que entra de un archivo no es de fiar: se queda solo lo que tiene la forma esperada.
function clean(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.tasks) || !Array.isArray(o.appts)) throw Error('formato');
  const s = x => typeof x === 'string' ? x.slice(0, 5000) : '', id = x => /^[\w-]{1,60}$/.test(x.id), u = x => Number.isFinite(x.u) ? x.u : 0;
  // Lo ultimo que se hizo con cada cosa: que, quien y cuando. Se sincroniza con ella.
  const act = x => { const a = x.act; return a && Object.hasOwn(HECHO, a.k) && ['yo', 'pareja'].includes(a.by) && Number.isFinite(a.at) ? { act: { k: a.k, by: a.by, at: a.at, ...((a.from === '' || isDate(a.from)) && { from: a.from }) } } : {}; };
  const set = o.set || {}, cfg = cleanCfg(o.cfg), subs = subsOf(cfg.secs);
  return { v: 1, demo: o.demo === true, cfg,
    set: { due: isDate(set.due) ? set.due : '', yo: s(set.yo) || 'Ich', pareja: s(set.pareja) || 'Partner', copia: isDate(set.copia) ? set.copia : '', u: u(set) },
    tasks: o.tasks.filter(x => x && id(x)).map(x => ({ id: x.id, sub: x.sub === '' || subs.some(b => b.id === x.sub) ? x.sub : 'otras', title: s(x.title) || 'Ohne Titel', date: isDate(x.date) ? x.date : '', who: ['yo', 'pareja', 'dos'].includes(x.who) ? x.who : 'dos', note: s(x.note), ...(['a', 'e'].includes(x.tipo) && { tipo: x.tipo }), done: x.done === true, u: u(x), ...act(x), ...(x.del === true && { del: true }) })),
    appts: o.appts.filter(x => x && id(x) && isDate(x.date)).map(x => ({ id: x.id, title: s(x.title) || 'Termin', date: x.date, time: /^\d\d:\d\d$/.test(x.time) ? x.time : '', place: s(x.place), note: s(x.note), after: s(x.after), who: ['yo', 'pareja', 'dos'].includes(x.who) ? x.who : '', u: u(x), ...act(x), ...(x.del === true && { del: true }) })) };
}
// Junta dos copias elemento a elemento: gana el cambio mas reciente. Un borrado
// deja una marca (del) para que la otra copia no lo resucite.
function merge(a, b) {
  const j = (x, y) => { const m = new Map(x.map(i => [i.id, i])); for (const i of y) { const o = m.get(i.id); if (!o || i.u > o.u || (i.u === o.u && JSON.stringify(i) > JSON.stringify(o))) m.set(i.id, i); } return [...m.values()]; };
  return clean({ v: 1, demo: false, cfg: b.cfg.u > a.cfg.u ? b.cfg : a.cfg, set: { ...(b.set.u > a.set.u ? b.set : a.set), copia: a.set.copia }, tasks: j(a.tasks, b.tasks), appts: j(a.appts, b.appts) });
}
// Lo propio de este movil: de quien es, y la clave de sincronizacion. Va aparte
// de los datos para que nunca salga en una copia ni se suba.
const DKEY = 'nido.movil';
const DNEW = { me: 'yo', repo: '', key: '', vista: 'semana', seen: {} };
let D = { ...DNEW };
try { D = { ...D, ...JSON.parse(localStorage.getItem(DKEY) || '{}') }; } catch {}
const saveD = () => { try { localStorage.setItem(DKEY, JSON.stringify(D)); } catch {} };
if (!D.seen || typeof D.seen !== 'object') D.seen = {};
const other = () => D.me === 'yo' ? 'pareja' : 'yo';
let broken = false;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { broken = true; }
  if (!raw) return demo();
  try { const o = clean(JSON.parse(raw)); return o.demo ? demo() : o; } catch { try { localStorage.setItem(KEY + '.roto', raw); } catch {} return demo(); }
}
let S = load(), filter = 'todo', undo = null, tt, fresh = new Set(), nuevos = new Set(), prev = 'hoy', Q = {};
function save() { later(); try { localStorage.setItem(KEY, JSON.stringify(S)); broken = false; } catch { broken = true; toast('Konnte auf diesem Gerät nicht gespeichert werden'); } }
const tasks = () => S.tasks.filter(t => !t.del), appts = () => S.appts.filter(t => !t.del);
const by = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '').localeCompare(b.time || '');
const who = w => w === 'dos' ? 'Beide' : S.set[w];
const subName = id => id === '' ? 'Unsortiert' : SUBS().find(b => b.id === id).name;
const all = () => [...S.tasks.map(x => ({ ...x, l: 't' })), ...S.appts.map(x => ({ ...x, l: 'c' }))].filter(x => x.act).sort((a, b) => b.act.at - a.act.at);
const unseen = () => all().filter(x => x.act.by === other() && x.act.at > (Number(D.seen[x.id]) || 0));
// Se apunta que cambio se ha visto de cada cosa, no una hora general: lo que el
// otro movil hizo sin conexion llega tarde y tambien tiene que salir.
function seeAll() { D.seen = Object.fromEntries(all().map(x => [x.id, x.act.at])); if (!S.demo) saveD(); }

function toast(m, fn) {
  clearTimeout(tt); undo = fn; $('toast').innerHTML = `<span>${esc(m)}</span>${fn ? '<button data-a="undo">Rückgängig</button>' : ''}`;
  $('toast').className = 'on'; tt = setTimeout(() => $('toast').className = '', 6000);
}
function ask(m, yes) {
  return new Promise(r => { $('dlgt').textContent = m; $('yes').textContent = yes; const d = $('dlg'); d.returnValue = '';
    $('yes').onclick = () => d.close('si'); $('no').onclick = () => d.close(''); d.onclose = () => r(d.returnValue === 'si'); d.showModal(); });
}

const go = (h, icon, a, b, c = '', l = []) => `<button class="row tema ${tono(h.replace(/^b-/, ''))}" data-go="${h}">${icon}<span class="tx"><b>${a}</b><small>${b}</small>${barra(l)}</span>${c}${ic('go')}</button>`;
const ini = w => { const a = [...S.set[w].trim()], b = [...S.set[w === 'yo' ? 'pareja' : 'yo'].trim()], up = x => (x || '').toUpperCase(); return up(a[0]) === up(b[0]) ? up(a[0]) + (a[1] || '') : up(a[0]); };
const face = w => w ? `<span class="who" role="img" aria-label="${esc(who(w))}">${(w === 'dos' ? ['yo', 'pareja'] : [w]).map(x => `<i class="${x}">${esc(ini(x))}</i>`).join('')}</span>` : '';
// d: la fecha ya esta en el titulo del grupo. m: con botones para mover lo atrasado.
// Cada tema tiene su color, por orden. La barra se llena con lo terminado.
const tono = id => { const i = SECS().findIndex(s => s[0] === id || s[3].some(b => b[0] === id)); return i < 0 ? '' : 'k' + i % 7; };
const barra = l => l.length ? `<span class="pb"><i style="width:${l.filter(t => t.done).length / l.length * 100}%"></i></span>` : '';
const chip = s => `<span class="chip">${ic(s[2] === 'list' && (s[0] === 's-auto' || /^auto/i.test(s[1])) ? 'car' : s[2])}</span>`;
const swipe = (id, row) => `<div class="sw" data-sw="${id}"><button class="swd" data-rm="${id}" tabindex="-1" aria-hidden="true">Löschen</button>${row}</div>`;
const tRow = (t, { sub = 1, d = 0, m = 0 } = {}) => { const late = !t.done && t.date && until(t.date) < 0, q = dec(t), he = q ? 'Entschieden' : 'Erledigt';
  return `${swipe('t-' + t.id, `<div class="row ${q ? 'dec' : ''} ${tono(t.sub)} ${t.done ? 'done' : ''} ${late ? 'late' : ''}"><button class="tick" data-tick="${t.id}" aria-pressed="${t.done}" aria-label="${he}: ${esc(t.title)}"><span>${t.done ? ic('ok') : q ? '<b aria-hidden="true">?</b>' : ''}</span></button><button class="open" data-go="t-${t.id}"><span class="ti">${esc(t.title)}</span><small>${q && !t.done ? '<em class="dt">Entscheidung</em> ' : ''}${[t.done ? (fresh.has(t.id) ? 'Gerade ' + he.toLowerCase() : he) : d && !late ? '' : t.date ? when(t.date) : 'Ohne Datum', sub && subName(t.sub)].filter(Boolean).map(esc).join(' · ')}</small></button>${face(t.who)}</div>`)}${m && late ? `<div class="move" role="group" aria-label="Verschieben: ${esc(t.title)}"><button data-mv="${t.id}" data-n="1">Morgen</button><button data-mv="${t.id}" data-n="7">In einer Woche</button><button data-mv="${t.id}">Anderer Tag</button></div>` : ''}`; };
const cRow = (c, d = 0) => swipe('c-' + c.id, `<button class="row" data-go="c-${c.id}">${d ? `<span class="day hr">${c.time ? esc(c.time.replace(/^0/, '')) : ic('cal')}</span>` : `<span class="day">${+c.date.slice(8)}<small>${mon(c.date)}</small></span>`}<span class="tx"><b class="ti">${esc(c.title)}</b><small>${esc((d ? ['Termin', c.place] : [cap(DIA[new Date(num(c.date) * 864e5).getUTCDay()]), c.time, c.place]).filter(Boolean).join(' · '))}</small></span>${face(c.who)}</button>`);
const prog = l => { const n = l.filter(t => !t.done).length; return l.length ? n ? `<span class="num">${n} offen</span>` : `<span class="num">${ic('ok')}</span>` : ''; };
const nxt = l => { const o = l.filter(t => !t.done).sort(by)[0]; return o ? esc((o.date ? when(o.date) + ': ' : '') + o.title) : l.length ? 'Alles erledigt' : 'Noch leer'; };
const titulo = (id, h) => `<button class="ren" data-ren="${id}" aria-label="${esc(h)}, umbenennen">${esc(h)}${ic('pen')}</button>`;
const headr = (back, l, h, del, ren) => `<div class="top"><div class="bar"><button class="back" data-go="${back}">${ic('back')}${esc(l)}</button>${del ? '<button class="del warn" data-a="borrar">Löschen</button>' : ''}</div><h1>${ren ? titulo(ren, h) : esc(h)}</h1></div>`;

// El dibujo de la cabecera. El sol recorre el arco segun lo que ha pasado (f, de 0 a 1).
function nido(f) {
  const a = Math.PI * Math.max(0, Math.min(1, f)), x = (80 - 66 * Math.cos(a)).toFixed(1), y = (96 - 74 * Math.sin(a)).toFixed(1);
  return `<svg class="hills" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path class="h1" d="M0 16Q25 0 52 12T100 6V30H0z"/><path class="h2" d="M0 24Q35 10 65 20T100 16V30H0z"/></svg>
  <svg class="nest" viewBox="0 0 160 136" aria-hidden="true"><path class="arc" d="M14 96A66 74 0 0 1 146 96"/><circle class="glow" cx="${x}" cy="${y}" r="16"/><circle class="sun" cx="${x}" cy="${y}" r="11"/>
  <g transform="translate(-52 -34) scale(.62)"><path d="M350 222Q250 252 130 244" stroke="#7a4a2b" stroke-width="10"/><g fill="#2f8f5b"><path d="M134 244q-24-20-36 2q18 14 36-2z"/><path d="M286 232q4-30 28-24q0 24-28 24z"/><path d="M146 246q-12 22 8 28q14-14-8-28z"/></g>
  <g class="bird"><path d="M236 196l26-12-6 22z" fill="#cf4527"/><ellipse cx="212" cy="198" rx="31" ry="27" fill="#f0704f"/><path d="M190 212q20 16 42 2q-8 14-22 14t-20-16z" fill="#ffd9b0"/><path d="M212 192q24-6 26 14q-20 10-26-14z" fill="#cf4527"/><path d="M182 192l-13 6 13 5z" fill="#ffb02e"/><circle cx="194" cy="190" r="4" fill="#17324d"/><circle cx="195.3" cy="188.7" r="1.3" fill="#fff"/></g>
  <path d="M164 212h94q-4 36-47 36t-47-36z" fill="#b57a45"/><path d="M160 213q50 12 102-1M168 224q42 14 88-2M178 236q34 9 66-1M184 214l16 28M222 216l-14 28M246 214l-18 28" stroke="#8a5529" stroke-width="3"/></g></svg>`;
}
// Al terminar algo salen volando unas hojas desde su circulo.
function hojas(e) {
  if (!e || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = e.getBoundingClientRect(), f = document.createElement('div'); f.className = 'fx'; f.style.left = b.left + 13 + 'px'; f.style.top = b.top + b.height / 2 + 'px';
  f.innerHTML = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, d = 40 + Math.random() * 45; return `<i class="k${i % 7}" style="--x:${(Math.cos(a) * d).toFixed()}px;--y:${(Math.sin(a) * d).toFixed()}px"></i>`; }).join('');
  document.body.append(f); setTimeout(() => f.remove(), 900);
}
function hoy() {
  const o = tasks().filter(t => (!t.done || fresh.has(t.id)) && t.date).sort(by), lateR = o.filter(t => until(t.date) < 0), wkR = o.filter(t => until(t.date) >= 0 && until(t.date) <= 7), late = lateR.filter(t => !t.done), wk = wkR.filter(t => !t.done);
  const c = appts().filter(x => until(x.date) >= 0).sort(by)[0], left = S.set.due ? until(S.set.due) : null, q = S.cfg.cuenta, f = q ? q.fecha : 'Termin', d = q ? q.dias - left : 0;
  const st = !tasks().length && !c ? 'Noch nichts eingetragen' : late.length ? `${late.length === 1 ? '1 Sache ist überfällig' : `${late.length} Sachen sind überfällig`}` : wk.length ? `Nichts überfällig. Diese Woche ${wk.length === 1 ? '1 Sache' : wk.length + ' Sachen'}` : 'Diese Woche ist alles im Griff';
  let h = `<header class="hero">${nido(q && left !== null ? d / q.dias : .5)}<div class="ht">`;
  const falta = n => `${n === 1 ? 'Noch 1 Tag' : `Noch ${n} Tage`} bis zum ${long(S.set.due).split(' ').slice(1).join('\u00a0')}`;
  if (left === null) h += `<h1>Hallo</h1><small>Trag ein Datum ein, dann läuft hier der Countdown</small><button class="btn hb" data-go="ajustes">Datum eintragen</button>`;
  else if (left < 0) h += `<h1>${-left} ${left === -1 ? 'Tag' : 'Tage'}</h1><small>seit dem ${esc(f)}</small>`;
  else if (!q || d < 0) h += `<h1>${left === 0 ? 'Heute' : left + (left === 1 ? ' Tag' : ' Tage')}</h1><small>${left === 0 ? long(S.set.due) : falta(left)}</small>`;
  else h += `<h1>${esc(q.paso)} ${Math.floor(d / 7)}+${d % 7}</h1><small>${left === 0 ? `Heute ist der ${esc(f)}` : falta(left)}</small>`;
  h += `<p class="st">${st}</p><small id="sync" ${linked() ? '' : 'hidden'}>${esc(state())}</small></div></header>`;
  if (broken) h += `<div class="note">Dieser Browser kann nichts speichern. Beim Schließen geht alles verloren.</div>`;
  if (S.demo) h += `<div class="note">Das sind erfundene Beispieldaten. <button data-a="empezar">Mit leerer App starten</button></div>`;
  else if (!linked() && tasks().length && (!S.set.copia || until(S.set.copia) < -7)) h += `<div class="note">${S.set.copia ? 'Die letzte Kopie ist über eine Woche alt.' : 'Du hast noch keine Sicherungskopie gemacht.'} <button data-a="copia">Jetzt Kopie machen</button></div>`;
  if (tasks().length || linked()) { const n = unseen().length, x = S.set[other()]; h += `<button class="new" data-go="cambios"><span>${esc(n ? `${x} hat ${n === 1 ? '1 Sache' : n + ' Sachen'} geändert` : linked() || S.demo ? `Nichts Neues von ${x}` : `Was bei ${x} offen ist`)}</span><b>Ansehen</b></button>`; }
  if (lateR.length) h += `<h2>Überfällig</h2>${lateR.map(t => tRow(t)).join('')}`;
  if (wkR.length) h += `<h2>Nächste 7 Tage</h2>${wkR.map(t => tRow(t)).join('')}`;
  if (c) h += `<h2>Nächster Termin</h2>${cRow(c)}`;
  return h;
}
const todo = v => `<div class="top"><h1>Alles</h1><div class="seg" role="group" aria-label="Ansicht">${[['semana', 'Woche'], ['meses', 'Monate'], ['temas', 'Themen']].map(x => `<button data-go="${x[0]}" aria-pressed="${x[0] === v}">${x[1]}</button>`).join('')}</div></div>`;
function temas() {
  const n = tasks().filter(t => t.sub === '' && !t.done).length;
  return todo('temas') + (n ? `<button class="new" data-go="b-"><span>Unsortiert: ${n === 1 ? '1 Aufgabe' : n + ' Aufgaben'}</span><b>Sortieren</b></button>` : '') + SECS().map(s => { const l = tasks().filter(t => s[3].some(b => b[0] === t.sub)); return go(s[3].length > 1 ? s[0] : 'b-' + s[3][0][0], chip(s), esc(s[1]), nxt(l), prog(l), l); }).join('') + '<button class="more" data-go="editar">Themen bearbeiten</button>';
}
// Tareas, citas y fechas senaladas en una sola lista; en cada dia, las citas primero.
function lista(f = 'todo') {
  const l = tasks().filter(t => t.date && (!t.done || fresh.has(t.id)) && (f === 'todo' || t.who === f || t.who === 'dos')).map(t => ({ ...t, k: 't' })).concat(appts().filter(c => until(c.date) >= 0 && (f === 'todo' || !c.who || c.who === f || c.who === 'dos')).map(c => ({ ...c, k: 'c' })));
  if (S.set.due) for (const [n, m] of S.cfg.cuenta?.hitos || []) { const date = plus(S.set.due, n - S.cfg.cuenta.dias); if (until(date) >= 0) l.push({ k: 'm', date, title: m }); }
  return l.sort((a, b) => a.date.localeCompare(b.date) || 'mct'.indexOf(a.k) - 'mct'.indexOf(b.k) || by(a, b));
}
const item = (x, d) => x.k === 't' ? tRow(x, { d, m: 1 }) : x.k === 'c' ? cRow(x, d) : `<div class="mile">${esc(x.title)}${d ? '' : `<small>${long(x.date)}</small>`}</div>`;
function semana() {
  const l = lista(), w = l.filter(x => until(x.date) <= 7), rest = l.filter(x => until(x.date) > 7 && x.k !== 'm').length;
  let h = todo('semana'), m = '';
  for (const x of w) { const n = until(x.date), d = cap(DIA[new Date(num(x.date) * 864e5).getUTCDay()]) + ', ' + short(x.date), k = n < 0 ? 'Überfällig' : n === 0 ? 'Heute · ' + d : n === 1 ? 'Morgen · ' + d : d;
    if (k !== m) h += `<h2>${m = k}</h2>`; h += item(x, 1); }
  if (!w.length) h += '<p class="empty">Nichts in den nächsten 7 Tagen.</p>';
  return h + (rest ? `<button class="more" data-go="meses">Später: ${rest === 1 ? '1 Sache' : rest + ' Sachen'}</button>` : '');
}
function meses() {
  const l = lista(filter), no = tasks().filter(t => !t.date && (!t.done || fresh.has(t.id)) && (filter === 'todo' || t.who === filter || t.who === 'dos'));
  let h = todo('meses') + `<div class="chips" role="group" aria-label="Von wem">${[['todo', 'Beide'], ['yo', S.set.yo], ['pareja', S.set.pareja]].map(f => `<button data-f="${f[0]}" aria-pressed="${filter === f[0]}">${esc(f[1])}</button>`).join('')}</div>`, m = '';
  for (const x of l) { const k = until(x.date) < 0 ? 'Überfällig' : cap(MES[+x.date.slice(5, 7) - 1]) + ' ' + x.date.slice(0, 4);
    if (k !== m) h += `<h2>${m = k}</h2>`; h += item(x, 0); }
  if (no.length) h += `<h2>Ohne Datum</h2>${no.map(t => tRow(t)).join('')}`;
  return h + (l.length || no.length ? '' : '<p class="empty">Nichts offen.</p>');
}
const suyas = () => tasks().filter(t => !t.done && t.who !== D.me).sort(by);
function cambios() {
  const x = S.set[other()], l = all(), n = l.filter(i => nuevos.has(i.id)), old = l.filter(i => !nuevos.has(i.id)).slice(0, 15), p = suyas();
  const at = t => { const d = new Date(t), k = until(iso(d)), h = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; return k === 0 ? 'heute, ' + h : k === -1 ? 'gestern, ' + h : short(iso(d)); };
  const f = v => v ? short(v) : 'ohne Datum';
  const row = i => { const tx = `${face(i.act.by)}<span class="tx">${esc(S.set[i.act.by])} ${HECHO[i.act.k]}<small>${esc(i.title)}${i.act.k === 'date' && i.act.from !== undefined ? ` (vorher: ${f(i.act.from)}, jetzt: ${f(i.date)})` : ''} · ${at(i.act.at)}</small></span>`; return i.del ? `<div class="row">${tx}</div>` : `<button class="row" data-go="${i.l}-${i.id}">${tx}</button>`; };
  return headr('hoy', 'Heute', 'Änderungen') + (n.length ? `<h2>Seit dem letzten Mal</h2>${n.map(row).join('')}` : `<p class="empty">Nichts Neues von ${esc(x)}.</p>`) + (old.length ? `<h2>Früher</h2>${old.map(row).join('')}` : '')
    + `<h2>Offen bei ${esc(x)}</h2>` + (p.length ? p.slice(0, 5).map(t => tRow(t)).join('') + (p.length > 5 ? `<p class="empty">Und ${p.length - 5} weitere unter Alles.</p>` : '') + `<div class="stack"><button class="btn" data-a="enviar">${esc(x)} Bescheid geben</button></div><small class="hint">Bereitet eine Nachricht mit diesen Aufgaben vor. Abschicken musst du sie selbst.</small>` : '<p class="empty">Nichts offen.</p>');
}
function citas() {
  const a = appts().sort(by), f = a.filter(c => until(c.date) >= 0), p = a.filter(c => until(c.date) < 0).reverse();
  return `<div class="top"><h1>Termine</h1></div>${f.map(c => cRow(c)).join('') || '<p class="empty">Keine anstehenden Termine.</p>'}${p.length ? `<h2>Vergangene</h2>${p.map(c => cRow(c)).join('')}` : ''}`;
}
// Cambiar los temas. E es un borrador: no se toca nada hasta guardar. Solo se
// quita lo que no tiene tareas; el apartado 'otras' se queda, recoge las sueltas.
let E = null;
const libre = subs => subs.every(b => b[0] !== 'otras' && !tasks().some(t => t.sub === b[0]));
function editar() {
  E = E || structuredClone(S.cfg.secs);
  const campo = (v, i, j, l, del) => `<div class="ed ${j === '' ? '' : 'in'}"><input data-e="${i}" data-j="${j}" value="${esc(v)}" aria-label="${l}" placeholder="${l}" maxlength="100" autocomplete="off">${del ? `<button type="button" class="warn" data-x="${i}" data-j="${j}" aria-label="Entfernen: ${esc(v || l)}">Entfernen</button>` : ''}</div>`;
  return headr('temas', 'Alles', 'Themen bearbeiten') + `<small>Entfernen geht nur, wenn keine Aufgaben mehr darin sind.</small><form id="fe">${E.map((s, i) => `<fieldset>${campo(s[1], i, '', 'Name des Themas', libre(s[3]))}${s[3].length > 1 ? s[3].map((b, j) => campo(b[1], i, j, 'Name des Unterthemas', libre([b]))).join('') : ''}<button type="button" class="plus" data-mas="${i}">Unterthema hinzufügen</button></fieldset>`).join('')}<button type="button" class="btn" data-mas="">Thema hinzufügen</button>${foot()}`;
}
function borrador(fn, sel) { fn(); draw(); dirty = true; if (sel) document.querySelector(sel)?.focus(); }
function sec(id) { const s = SECS().find(x => x[0] === id); return s && headr('temas', 'Alles', s[1], 0, id) + s[3].map(b => { const l = tasks().filter(t => t.sub === b[0]); return go('b-' + b[0], '', esc(b[1]), nxt(l), prog(l), l); }).join('') + masSub(id); }
const masSub = id => `<button class="more" data-nsub="${id}">+ Unterthema hinzufügen</button>`;
function sub(id) {
  if (id === '') { const l = tasks().filter(t => t.sub === '' && (!t.done || fresh.has(t.id))).sort(by);
    return headr('temas', 'Alles', 'Unsortiert') + (l.map(t => `${tRow(t, { sub: 0 })}<label class="sort">Thema<select data-sort="${t.id}">${opts([['', 'Thema wählen'], ...SUBS().map(b => [b.id, b.name])], '')}</select></label>`).join('') || '<p class="empty">Alles ist sortiert.</p>'); }
  const b = SUBS().find(x => x.id === id); if (!b) return; const one = b.sec[3].length === 1, l = tasks().filter(t => t.sub === id).sort((a, z) => a.done - z.done || by(a, z));
  return headr(one ? 'temas' : b.sec[0], one ? 'Alles' : b.sec[1], one ? b.sec[1] : b.name, 0, id) + `<form id="fq" data-sub="${id}"><input id="quick" aria-label="Aufgabe hinzufügen" placeholder="Aufgabe hinzufügen" maxlength="300" autocomplete="off" enterkeyhint="done"><button class="btn main">Hinzufügen</button></form><p class="err" id="err" role="alert"></p>` + (l.map(t => tRow(t, { sub: 0 })).join('') || '<p class="empty">Hier ist noch nichts.</p>') + (one ? masSub(b.sec[0]) : ''); }
const inp = (id, l, v, x = '') => `<label for="${id}">${l}</label><input id="${id}" value="${esc(v)}" ${x}>`;
const area = (id, l, v) => `<label for="${id}">${l}</label><textarea id="${id}">${esc(v)}</textarea>`;
const opts = (l, v) => l.map(o => `<option value="${o[0]}" ${o[0] === v ? 'selected' : ''}>${esc(o[1])}</option>`).join('');
const foot = () => `<p class="err" id="err" role="alert"></p><div class="stack"><button class="btn main">Speichern</button></div></form>`;
// Se vuelve a la lista de la que se vino.
const nameOf = h => h === 'hoy' ? 'Heute' : h === 'citas' ? 'Termine' : h === 'cambios' ? 'Änderungen' : h.startsWith('b-') && (h === 'b-' || SUBS().some(b => b.id === h.slice(2))) ? subName(h.slice(2)) : 'Alles';
function tarea(id) {
  const t = tasks().find(x => x.id === id); if (!t) return;
  return headr(prev, nameOf(prev), 'Aufgabe', 1) + `<form id="ft" data-id="${id}">${inp('title', 'Was ist zu tun', t.title, 'maxlength="300" autocomplete="off"')}<label for="tipo">Art</label><select id="tipo">${opts([['a', 'Aktion: etwas tun'], ['e', 'Entscheidung: etwas festlegen']], dec(t) ? 'e' : 'a')}</select>${inp('date', 'Bis wann', t.date, 'type="date"')}<label for="who">Wer</label><select id="who">${opts(['yo', 'pareja', 'dos'].map(w => [w, who(w)]), t.who)}</select><label for="sub">Thema</label><select id="sub">${opts([['', 'Unsortiert'], ...SUBS().map(x => [x.id, x.name])], t.sub)}</select>${area('note', 'Details: Unterlagen, Telefonnummern, Notizen', t.note)}${foot()}`;
}
// Enlace que abre Google Calendar con la cita rellena; la guarda la persona. Solo
// van titulo, dia, hora y sitio: las notas no salen de la app.
function calUrl(c) {
  const d = s => s.replace(/-/g, ''), q = new URLSearchParams({ action: 'TEMPLATE', text: c.title });
  if (c.time) { const m = +c.time.slice(0, 2) * 60 + +c.time.slice(3) + 60, h = x => String(Math.floor(x / 60) % 24).padStart(2, '0') + String(x % 60).padStart(2, '0') + '00';
    q.set('dates', `${d(c.date)}T${h(m - 60)}/${d(plus(c.date, m >= 1440 ? 1 : 0))}T${h(m)}`); q.set('ctz', Intl.DateTimeFormat().resolvedOptions().timeZone);
  } else q.set('dates', `${d(c.date)}/${d(plus(c.date, 1))}`);
  if (c.place) q.set('location', c.place);
  return 'https://calendar.google.com/calendar/render?' + q;
}
function cita(id) {
  const n = id === 'nueva', c = n ? { title: '', date: '', time: '', place: '', note: '', after: '', who: 'dos' } : appts().find(x => x.id === id); if (!c) return;
  return headr(n ? 'citas' : prev, n ? 'Termine' : nameOf(prev), n ? 'Neuer Termin' : 'Termin', !n) + `<form id="fc" data-id="${n ? '' : id}">${inp('title', 'Bei wem oder wofür', c.title, 'maxlength="300" autocomplete="off"')}<div class="two"><div>${inp('date', 'Tag', c.date, 'type="date"')}</div><div>${inp('time', 'Uhrzeit', c.time, 'type="time"')}</div></div>${inp('place', 'Wo', c.place, 'maxlength="300" autocomplete="off"')}<label for="who">Wer geht hin</label><select id="who">${opts([...(c.who ? [] : [['', 'Noch offen']]), ...['yo', 'pareja', 'dos'].map(w => [w, who(w)])], c.who)}</select>${area('note', 'Was mitbringen oder fragen', c.note)}${n ? '' : area('after', 'Was kam dabei heraus', c.after)}${foot()}` + (n || until(c.date) < 0 ? '' : `<div class="cal"><a class="btn" id="cal" target="_blank" rel="noopener noreferrer" href="${esc(calUrl(c))}">In Google Kalender eintragen</a><small>Übernimmt Titel, Tag, Uhrzeit und Ort, nicht die Notizen. Änderst du den Termin später hier, ändere ihn auch dort.</small></div>`);
}
function ajustes() {
  return `<div class="top"><h1>Einstellungen</h1></div><form id="fs">${inp('due', esc(S.cfg.cuenta?.campo || 'Ein wichtiges Datum'), S.set.due, 'type="date"')}<div class="two"><div>${inp('yo', 'Eine Person', S.set.yo, 'maxlength="40"')}</div><div>${inp('pareja', 'Die andere', S.set.pareja, 'maxlength="40"')}</div></div><label for="me">Dieses Handy gehört</label><select id="me">${opts([['yo', S.set.yo], ['pareja', S.set.pareja]], D.me)}</select><p class="err" id="err" role="alert"></p><div class="stack"><button class="btn main">Speichern</button></div></form>
  <h2>Synchronisieren</h2>${linked() ? `<p id="sync">${esc(state())}</p><div class="stack"><button class="btn" data-a="ya">Jetzt synchronisieren</button><button class="btn warn" data-a="soltar">Dieses Handy trennen</button></div>`
    : `<p>Damit beide Handys dasselbe sehen. Aufgaben und Termine liegen in einem privaten GitHub-Repository.</p><form id="fg">${inp('repo', 'Repository (Benutzer/Name)', '', 'autocomplete="off" autocapitalize="none" spellcheck="false"')}${inp('ghk', 'Zugangsschlüssel', '', 'type="password" autocomplete="off"')}<p class="err" id="errg" role="alert"></p><div class="stack"><button class="btn main">Verbinden</button></div></form>`}
  <h2>Deine Daten</h2><p>${linked() ? 'Gespeichert auf diesem Gerät und im privaten Repository.' : 'Nur auf diesem Gerät gespeichert.'} ${S.set.copia ? `Letzte Kopie: ${long(S.set.copia)}.` : 'Es gibt noch keine Kopie.'}</p>
  <div class="stack"><button class="btn" data-a="copia">Kopie speichern</button><button class="btn" data-a="cargar">Datei laden</button><input type="file" id="file" accept=".json,application/json" hidden><button class="btn warn" data-a="vaciar">Alles auf diesem Gerät löschen</button></div>`;
}
const VIEWS = { hoy, semana, meses, temas, citas, ajustes, cambios, editar };
let last = '', dirty = false;
function draw() {
  const h = location.hash.slice(1) || 'hoy', p = h.slice(2);
  if (h !== last) { fresh.clear(); nuevos.clear(); if (last && !/^[tc]-/.test(last)) prev = last; }
  if (h !== 'editar') E = null;
  if (h === 'cambios') { for (const x of unseen()) nuevos.add(x.id); seeAll(); }
  if (['semana', 'meses', 'temas'].includes(h) && D.vista !== h) { D.vista = h; saveD(); }
  const html = (Object.hasOwn(VIEWS, h) ? VIEWS[h]() : h.startsWith('s-') ? sec(h) : h.startsWith('b-') ? sub(p) : h.startsWith('t-') ? tarea(p) : h.startsWith('c-') ? cita(p) : '') || '';
  if (!html) { location.replace('#hoy'); return; }
  $('app').innerHTML = html;
  dirty = false; abierta = null;
  const add = h === 'citas' ? 'cita' : /^(hoy|semana|meses|temas)$|^s-/.test(h) ? 'tarea' : '';
  $('fab').hidden = !add; $('fab').dataset.add = add; $('fab').setAttribute('aria-label', add === 'cita' ? 'Termin hinzufügen' : 'Aufgabe notieren');
  const tab = h.startsWith('c-') ? 'citas' : h === 'cambios' ? 'hoy' : ['hoy', 'citas', 'ajustes'].includes(h) ? h : 'todo';
  $('nav').innerHTML = [['hoy', 'Heute', 'home'], ['todo', 'Alles', 'list'], ['citas', 'Termine', 'cal'], ['ajustes', 'Einstellungen', 'gear']].map(n => `<button data-go="${n[0] === 'todo' ? (Object.hasOwn(VIEWS, D.vista) ? D.vista : 'semana') : n[0]}" ${tab === n[0] ? 'aria-current="page"' : ''}>${ic(n[2])}<span>${n[1]}</span></button>`).join('');
  if (h !== last) { scrollTo(0, 0); if (last) $('app').focus({ preventScroll: true }); last = h; }
}
// k dice que ha pasado, para la pantalla de cambios. Al deshacer no se pone: se
// devuelve el act que habia.
const touch = (l, id, o, k, from) => { const i = l.findIndex(x => x.id === id); if (i < 0) return; const u = Math.max(Date.now(), l[i].u + 1); l[i] = { ...l[i], ...o, ...(k && { act: { k, by: D.me, at: u, ...(from !== undefined && { from }) } }), u }; };
const add = (l, o) => { const id = uid(), u = Date.now(); l.push({ id, ...o, u, act: { k: 'add', by: D.me, at: u } }); return id; };
function mover(id, date) { const t = S.tasks.find(x => x.id === id), o = { date: t.date, act: t.act }; touch(S.tasks, id, { date }, 'date', t.date); save(); draw(); toast(`Verschoben: ${when(date)}`, () => touch(S.tasks, id, o)); }

function quitar(k, salir) {
  const l = k[0] === 't' ? 'tasks' : 'appts', id = k.slice(2), o = S[l].find(x => x.id === id);
  touch(S[l], id, { del: true }, 'del'); save(); if (salir) location.hash = prev; else draw();
  toast('Gelöscht', () => touch(S[l], id, { del: undefined, act: o.act }));
}
function marcar(id) {
  const t = S.tasks.find(x => x.id === id), was = t.done, act = t.act; if (was) fresh.delete(id); else fresh.add(id);
  touch(S.tasks, id, { done: !was }, was ? 'undo' : 'done'); save(); draw(); const e = document.querySelector(`[data-tick="${id}"]`); e?.focus({ preventScroll: true }); if (!was) hojas(e?.firstElementChild);
  toast(was ? 'Wieder offen' : dec(t) ? 'Entschieden' : 'Erledigt', () => { if (was) fresh.add(id); else fresh.delete(id); touch(S.tasks, id, { done: was, act }); });
}
// Temas: id es 's-...' para un tema y el id a secas para un subtema. Un tema con
// un solo subtema se ve como uno, asi que los dos llevan el mismo nombre.
const ponSecs = secs => { S.cfg = { ...S.cfg, secs, u: Math.max(Date.now(), S.cfg.u + 1) }; };
const temaDe = id => id.startsWith('s-') ? SECS().find(s => s[0] === id) : SUBS().find(b => b.id === id)?.sec;
function cambiaTemas(fn) { const old = S.cfg.secs, n = structuredClone(old); fn(n); for (const s of n) if (s[3].length === 1) s[3][0][1] = s[1]; ponSecs(n.filter(s => s[3].length)); save(); return () => ponSecs(old); }
function nombrar(id, v) {
  return cambiaTemas(n => { for (const s of n) { const one = s[3].length === 1; if (s[0] === id || (one && s[3][0][0] === id)) { s[1] = v; if (one) s[3][0][1] = v; } else for (const b of s[3]) if (b[0] === id) b[1] = v; } });
}
function quitaTema(id) { const f = cambiaTemas(n => { for (const s of n) s[3] = s[0] === id ? [] : s[3].filter(b => b[0] !== id); }); draw(); toast('Gelöscht', f); }
// Al dividir un tema que era uno solo, sus tareas se quedan en 'Allgemein'.
function nuevoSub(id, v) {
  const b = 'x' + uid(), f = cambiaTemas(n => { const s = n.find(x => x[0] === id); if (s[3].length === 1) s[3][0][1] = 'Allgemein'; s[3].push([b, v]); });
  if (location.hash.slice(1) === id) draw(); else location.hash = id;
  toast('Unterthema hinzugefügt', () => { if (!tasks().some(t => t.sub === b)) f(); });
}
function pideSub(e, id) {
  e.outerHTML = `<form id="fu" data-id="${id}"><input id="nsub" aria-label="Name des Unterthemas" placeholder="Name des Unterthemas" maxlength="100" autocomplete="off" enterkeyhint="done"><button class="btn main">Hinzufügen</button></form>`;
  $('nsub').focus(); $('fu').scrollIntoView({ block: 'center' });
}
// Tocar el titulo lo convierte en un campo. Se guarda al salir de el o con Intro.
function renombrar() {
  const b = document.querySelector('[data-ren]'); if (!b) return; const id = b.dataset.ren, h = b.parentElement, was = b.textContent; let no = false;
  h.innerHTML = `<input id="rin" value="${esc(was)}" aria-label="Name" maxlength="100" autocomplete="off" enterkeyhint="done">`; const i = $('rin');
  i.onkeydown = e => { if (e.key === 'Escape') no = true; if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); i.blur(); } };
  i.onblur = () => { i.onblur = null; const v = i.value.trim(), ok = !no && v && v !== was && temaDe(id); h.innerHTML = titulo(id, ok ? v : was); if (ok) toast('Gespeichert', nombrar(id, v)); };
  i.focus(); i.setSelectionRange(was.length, was.length);
}

// Menu al mantener pulsado, como en el iPhone.
function menu(k) {
  const id = k.slice(2), t = k[0] === 't' && tasks().find(x => x.id === id), c = k[0] === 'c' && appts().find(x => x.id === id), tid = k.startsWith('s-') ? k : id, s = !t && !c && id && temaDe(tid); if (!t && !c && !s) return;
  const sub = s && s[3].find(b => b[0] === tid), one = s && s[3].length === 1, ir = () => { location.hash = k; draw(); };
  const l = t ? [[t.done ? 'Wieder öffnen' : dec(t) ? 'Entschieden' : 'Erledigt', () => marcar(id)], [dec(t) ? 'Als Aktion markieren' : 'Als Entscheidung markieren', () => { const o = { tipo: t.tipo, act: t.act }; touch(S.tasks, id, { tipo: dec(t) ? 'a' : 'e' }, 'edit'); save(); draw(); toast('Gespeichert', () => touch(S.tasks, id, o)); }], ...(t.done ? [] : [['Auf morgen verschieben', () => mover(id, plus(today(), 1))], ['Anderer Tag', () => dia().then(v => { if (v) mover(id, v); })]]), ['Bearbeiten', ir], ['Löschen', () => quitar(k), 1]]
    : c ? [['Bearbeiten', ir], ['Löschen', () => quitar(k), 1]]
    : [['Umbenennen', () => { ir(); renombrar(); }], ...(sub && !one ? [] : [['Unterthema hinzufügen', () => { ir(); const e = document.querySelector('[data-nsub]'); if (e) pideSub(e, s[0]); }]]), ...(libre(sub && !one ? [sub] : s[3]) ? [['Löschen', () => quitaTema(one ? s[0] : tid), 1]] : [])];
  $('menut').textContent = t ? t.title : c ? c.title : sub && !one ? sub[1] : s[1];
  $('menul').innerHTML = l.map((x, i) => `<button class="btn ${x[2] ? 'warn' : ''}" data-m="${i}">${x[0]}</button>`).join('');
  $('menul').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { e.stopPropagation(); $('menu').close(); l[b.dataset.m][1](); } };
  $('menu').showModal();
}

// Gestos. Deslizar una fila a cualquier lado ensena Löschen; si se arrastra mas
// de media pantalla, borra. Desde el borde izquierdo no: ahi el iPhone vuelve atras.
let G = null, abierta = null;
const corre = (w, x, suave) => { const e = w.lastElementChild; e.style.transition = suave ? 'transform .2s' : 'none'; e.style.transform = x ? `translateX(${x}px)` : ''; if (x) { w.classList.add('on'); w.classList.toggle('iz', x > 0); } else setTimeout(() => { if (!e.style.transform) w.classList.remove('on'); }, suave ? 200 : 0); };
const cierra = () => { if (abierta) corre(abierta, 0, 1); abierta = null; };
const finG = () => { if (G) clearTimeout(G.t); G = null; $('pull').className = ''; };
document.addEventListener('touchstart', e => {
  finG(); if (e.touches.length > 1 || document.querySelector('dialog[open]')) return;
  const p = e.touches[0], w = e.target.closest('.sw'), g = e.target.closest('[data-go]')?.dataset.go || '';
  if (abierta && w !== abierta) { cierra(); return; }
  const k = w ? w.dataset.sw : e.target.closest('main') && /^[sb]-./.test(g) && e.target.closest('.row') ? g : '';
  G = { x: p.clientX, y: p.clientY, w: p.clientX > 24 ? w : null, base: w && w === abierta ? w.pos : 0, dx: 0, dy: 0, top: scrollY <= 0 };
  if (k && !abierta && !e.target.closest('.tick')) { const yo = G; G.t = setTimeout(() => { if (G === yo && !G.m) { G.m = 'menu'; navigator.vibrate?.(10); menu(k); } }, 500); }
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!G) return; const p = e.touches[0]; G.dx = p.clientX - G.x; G.dy = p.clientY - G.y;
  if (G.m === 'menu') { if (e.cancelable) e.preventDefault(); return; }
  if (!G.m && Math.hypot(G.dx, G.dy) > 10) { clearTimeout(G.t); G.m = Math.abs(G.dx) > Math.abs(G.dy) ? (G.w ? 'lado' : 'nada') : G.top && G.dy > 0 && linked() && !typing() && !dirty ? 'baja' : 'nada'; }
  if (G.m === 'lado') { if (e.cancelable) e.preventDefault(); corre(G.w, G.base + G.dx); }
  if (G.m === 'baja') { $('pull').className = G.dy > 90 ? 'on ya' : G.dy > 30 ? 'on' : ''; $('pull').textContent = G.dy > 90 ? 'Loslassen zum Synchronisieren' : 'Zum Synchronisieren ziehen'; }
}, { passive: false });
document.addEventListener('touchend', e => {
  if (!G) return; const { m, w, base, dx, dy } = G; finG();
  if (m && m !== 'nada' && e.cancelable) e.preventDefault();
  if (m === 'baja' && dy > 90) ACT.ya();
  if (m !== 'lado') return;
  const x = base + dx; abierta = null;
  if (Math.abs(x) > w.offsetWidth * .55) { corre(w, Math.sign(x) * w.offsetWidth, 1); setTimeout(() => quitar(w.dataset.sw), 180); }
  else if (Math.abs(x) > 48) { w.pos = Math.sign(x) * 96; corre(w, w.pos, 1); abierta = w; }
  else corre(w, 0, 1);
}, { passive: false });
document.addEventListener('touchcancel', () => { if (G?.m === 'lado') corre(G.w, 0, 1); finG(); });
// Con una fila abierta, tocar cualquier otra cosa solo la cierra.
document.addEventListener('click', e => { if (abierta && !e.target.closest('.swd')) { e.preventDefault(); e.stopPropagation(); cierra(); } }, true);
// La hoja de apuntar y el menu se cierran arrastrandolos hacia abajo.
for (const i of ['sheet', 'menu']) { const d = $(i); let y = null, n = 0;
  d.addEventListener('touchstart', e => { y = e.target.closest('.sh') && !e.target.closest('button') ? e.touches[0].clientY : null; n = 0; }, { passive: true });
  d.addEventListener('touchmove', e => { if (y === null) return; e.preventDefault(); n = Math.max(0, e.touches[0].clientY - y); d.style.transform = `translateY(${n}px)`; }, { passive: false });
  for (const v of ['touchend', 'touchcancel']) d.addEventListener(v, () => { if (y !== null) { d.style.transform = ''; if (n > 80) d.close(); } y = null; });
  if (i === 'menu') d.addEventListener('click', e => { if (e.target === d || e.target.id === 'menux') d.close(); });
}

// Apuntar: una linea, y lo demas si apetece. Q es lo que se lleva elegido.
const clase = () => { const e = Q.tipo ? Q.tipo === 'e' : pinta($('line').value); for (const b of $('tipos').children) b.setAttribute('aria-pressed', (b.dataset.tipo === 'e') === e); };
function hoja() {
  clase();
  const n = { date: 'Datum', who: 'Wer', sub: 'Thema' }, v = { date: Q.date && when(Q.date), who: Q.who && who(Q.who), sub: Q.sub && subName(Q.sub) };
  $('chips').innerHTML = Object.keys(n).map(k => `<button type="button" data-q="${k}" ${v[k] ? `class="on" aria-label="${n[k]} entfernen: ${esc(v[k])}"` : `aria-expanded="${Q.open === k}"`}>${esc(v[k] || n[k])}${v[k] ? '<span aria-hidden="true"> ✕</span>' : ''}</button>`).join('');
  const o = Q.open === 'date' ? [[today(), 'Heute'], [plus(today(), 1), 'Morgen'], [plus(today(), 7), 'In einer Woche'], ['?', 'Anderer Tag']] : Q.open === 'who' ? ['yo', 'pareja', 'dos'].map(w => [w, who(w)]) : Q.open === 'sub' ? SUBS().map(b => [b.id, b.name]) : [];
  $('pick').innerHTML = o.map(x => `<button type="button" data-p="${x[0]}">${esc(x[1])}</button>`).join(''); $('pick').hidden = !o.length;
  $('sin').hidden = !!Q.sub;
}
function apuntar(sub) { Q = { ...Q, open: '', ...(sub && { sub }) }; $('errs').textContent = ''; hoja(); $('sheet').showModal(); $('line').focus(); }
// En el iPhone el teclado tapa lo que esta pegado abajo: la hoja sube con el.
const vv = window.visualViewport, sube = () => { $('sheet').style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px'; $('sheet').style.maxHeight = vv.height + 'px'; };
if (vv) for (const e of ['resize', 'scroll']) vv.addEventListener(e, sube);
function dia() { return new Promise(r => { const d = $('day'); $('dayi').value = ''; d.returnValue = ''; d.onclose = () => { const v = $('dayi').value; r(d.returnValue === 'si' && isDate(v) ? v : ''); }; $('dayno').onclick = () => d.close(''); $('dayyes').onclick = () => { if (isDate($('dayi').value)) d.close('si'); else $('dayi').focus(); }; d.showModal(); }); }

// Sincronizacion con un archivo de un repositorio PRIVADO de GitHub. Siempre se
// lee, se junta y se escribe diciendo sobre que version (sha): si el otro movil
// ha escrito entretanto, GitHub lo rechaza y se vuelve a empezar.
const API = 'https://api.github.com/repos/', FILE = '/contents/nido.json';
const linked = () => !!(D.repo && D.key);
let sync = { st: '', at: 0 }, busy = null, again = false, timer;
const canon = o => { const c = clean(JSON.parse(JSON.stringify(o))), f = l => l.sort((a, b) => a.id < b.id ? -1 : 1); return JSON.stringify({ ...c, demo: false, set: { ...c.set, copia: '' }, tasks: f(c.tasks), appts: f(c.appts) }); };
const to64 = t => { let b = ''; for (const c of new TextEncoder().encode(t)) b += String.fromCharCode(c); return btoa(b); };
const from64 = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
async function gh(d, path, o = {}) {
  let r; try { r = await fetch(API + d.repo + path, { ...o, cache: 'no-store', signal: AbortSignal.timeout(20000), headers: { Authorization: 'Bearer ' + d.key, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } }); } catch { throw Error('red'); }
  return r;
}
const why = c => c === 401 ? 'Der Schlüssel ist ungültig oder abgelaufen' : c === 403 ? 'Der Schlüssel darf nicht speichern' : c === 404 ? 'Mit diesem Schlüssel ist das Repository nicht zu finden' : `GitHub antwortet nicht richtig (${c})`;
async function check(d) {
  const r = await gh(d, ''); if (!r.ok) throw Error(why(r.status));
  if ((await r.json()).private !== true) throw Error('Dieses Repository ist öffentlich. Es muss privat sein');
}
async function pull(d) {
  const r = await gh(d, FILE); if (r.status === 404) return { sha: null, data: null }; if (!r.ok) throw Error(why(r.status));
  const j = await r.json(); try { return { sha: j.sha, data: clean(JSON.parse(from64(j.content))) }; } catch { throw Error('Die Datei auf GitHub ist beschädigt'); }
}
async function round() {
  const d = { ...D }; await check(d);
  for (let i = 0; i < 5; i++) {
    const { sha, data } = await pull(d); if (d.key !== D.key || d.repo !== D.repo || S.demo) return;
    const m = data ? merge(S, data) : S, text = canon(m);
    if (canon(S) !== text) { S = m; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { broken = true; } if (!typing()) draw(); }
    if (data && canon(data) === text) return;
    const r = await gh(d, FILE, { method: 'PUT', body: JSON.stringify({ message: 'Update', content: to64(text), ...(sha && { sha }) }) });
    if (r.ok) { if (canon(S) !== text) again = true; return; }
    if (r.status !== 409 && r.status !== 422) throw Error(why(r.status));
    await new Promise(k => setTimeout(k, 300 * (i + 1) + Math.random() * 300));
  }
  throw Error('Abgleich mit dem anderen Handy fehlgeschlagen');
}
function run() {
  if (!linked() || S.demo) return Promise.resolve(); if (busy) { again = true; return busy; }
  clearTimeout(timer); sync = { ...sync, st: 'va' }; paint();
  busy = (async () => { try { do { again = false; await round(); } while (again); sync = { st: 'ok', at: Date.now() }; } catch (e) { sync = { ...sync, st: e.message === 'red' ? 'red' : e.message }; } busy = null; paint(); })();
  return busy;
}
function later() { if (linked() && !S.demo) { clearTimeout(timer); timer = setTimeout(run, 1500); } }
const state = () => { const h = new Date(sync.at), t = `${h.getHours()}:${String(h.getMinutes()).padStart(2, '0')}`; return !linked() ? '' : sync.st === 'ok' ? `Synchronisiert um ${t}` : sync.st === 'red' ? 'Offline. Wird später gesendet' : sync.st === 'va' || !sync.st ? 'Wird synchronisiert' : `Nicht synchronisiert: ${sync.st}`; };
function paint() { const e = $('sync'); if (e) { e.textContent = state(); e.hidden = !state(); } }

async function copia() {
  const name = `nido-kopie-${today()}.json`, f = new File([JSON.stringify({ ...S, set: { ...S.set, copia: today() } }, null, 1)], name, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { toast('Kopie abgebrochen'); return; } }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }
  S.set.copia = today(); save(); draw(); toast('Kopie erstellt');
}
async function enviar() {
  const l = suyas().slice(0, 5), x = `Noch offen:\n${l.map(t => `- ${t.title}${t.date ? ` (${short(t.date)})` : ''}`).join('\n')}`;
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text: x }); } catch {} return; }
  try { await navigator.clipboard.writeText(x); toast('Nachricht kopiert. Füg sie ein, wo du willst'); } catch { toast('Kopieren hat nicht geklappt'); }
}
async function cargar(f) {
  let n; try { n = clean(JSON.parse(await f.text())); } catch { toast('Diese Datei ist keine Kopie aus dieser App'); return; }
  const old = S;
  if (S.demo) S = n; else { if (n.demo) { toast('Diese Datei enthält Beispieldaten'); return; } if (!await ask(`${n.tasks.length} Aufgaben und ${n.appts.length} Termine werden mit deinen zusammengeführt. Gibt es etwas doppelt, zählt die neueste Änderung.`, 'Zusammenführen')) return; S = merge(S, n); }
  save(); location.hash = 'hoy'; draw(); toast('Datei geladen', linked() ? null : () => { S = old; });
}
async function conectar(d) {
  const bad = m => { if ($('errg')) $('errg').textContent = m; };
  if (!/^[\w.-]+\/[\w.-]+$/.test(d.repo)) return bad('Schreib das Repository als Benutzer/Name');
  if (!d.key) return bad('Füg den Zugangsschlüssel ein');
  bad('Wird geprüft');
  try {
    await check(d); const { data } = await pull(d);
    if (!data && S.demo) return bad('Das Repository ist leer und hier sind nur Beispieldaten. Lade erst deine Datei oder starte mit leerer App');
    if (!data && S.set.pareja === 'Partner') return bad('Trag erst oben eure Namen ein und tippe auf Speichern');
    if (data && !S.demo && (tasks().length || appts().length) && !await ask('Die Daten auf diesem Handy werden mit denen auf GitHub zusammengeführt.', 'Zusammenführen')) return bad('');
    if (data) S = S.demo || !(tasks().length || appts().length) ? { ...data, demo: false } : merge(S, data);
    D = { ...D, ...d }; seeAll(); saveD(); save(); draw(); await run(); toast(sync.st === 'ok' ? 'Verbunden. Prüf in den Einstellungen, wem dieses Handy gehört' : state());
  } catch (e) { bad(e.message === 'red' ? 'Keine Verbindung zu GitHub' : e.message); }
}
const ACT = {
  async ya() { await run(); toast(sync.st === 'ok' ? 'Alles synchronisiert' : state()); },
  async soltar() { if (await ask('Dieses Handy wird nicht mehr synchronisiert. Deine Aufgaben bleiben hier und auf GitHub.', 'Trennen')) { D = { ...D, repo: '', key: '' }; saveD(); draw(); } },
  undo() { const f = undo; $('toast').className = ''; if (f) { f(); save(); draw(); } }, copia, enviar, cargar: () => $('file').click(),
  async empezar() { if (await ask('Die Beispieldaten werden entfernt und du fängst neu an.', 'Starten')) { S = { v: 1, demo: false, set: { due: '', yo: 'Ich', pareja: 'Partner', copia: '', u: Date.now() }, cfg: CFG, tasks: [], appts: [] }; save(); location.hash = 'ajustes'; draw(); } },
  async vaciar() { if (await ask(linked() ? 'Alles auf diesem Handy wird gelöscht und die Verbindung getrennt. Die Daten auf GitHub bleiben.' : 'Alle Aufgaben und Termine auf diesem Gerät werden gelöscht. Ohne Kopie sind sie weg.', 'Alles löschen')) { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.roto'); localStorage.removeItem(DKEY); } catch {} D = { ...DNEW, seen: {} }; S = demo(); location.hash = 'hoy'; draw(); } },
  borrar() { const f = document.querySelector('form'); dirty = false; quitar((f.id === 'ft' ? 't-' : 'c-') + f.dataset.id, 1); },
};
document.addEventListener('click', e => {
  if (e.target.id === 'cal' && dirty) { e.preventDefault(); $('err').textContent = 'Speichere zuerst die Änderungen'; $('err').scrollIntoView({ block: 'center' }); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go === (location.hash.slice(1) || 'hoy')) scrollTo({ top: 0, behavior: 'smooth' });
  else if (d.go) { if (!dirty) location.hash = d.go; else ask('Ohne Speichern verlassen?', 'Verlassen').then(y => { if (y) location.hash = d.go; }); }
  else if (d.a) ACT[d.a]();
  else if (d.add) { if (d.add === 'cita') location.hash = 'c-nueva'; else { const s = SECS().find(x => x[0] === location.hash.slice(1)); apuntar(s && s[3][0][0]); } }
  else if (d.tipo) { Q.tipo = d.tipo; clase(); }
  else if (d.q) { if (Q[d.q]) Q[d.q] = ''; else Q.open = Q.open === d.q ? '' : d.q; hoja(); }
  else if (d.p) { const k = Q.open, set = v => { if (v) { Q[k] = v; Q.open = ''; } hoja(); }; if (d.p === '?') dia().then(set); else set(d.p); }
  else if (d.mv) { if (d.n) mover(d.mv, plus(today(), +d.n)); else dia().then(v => { if (v) mover(d.mv, v); }); }
  else if (d.x) borrador(() => { const s = E[d.x]; if (d.j === '') E.splice(d.x, 1); else s[3].splice(d.j, 1); });
  else if (d.mas === '') borrador(() => E.push(['s-' + uid(), '', 'list', [['x' + uid(), '']]]), `[data-e="${E.length}"]`);
  else if (d.mas) borrador(() => { const s = E[d.mas]; if (s[3].length === 1) s[3][0][1] = s[3][0][1] || s[1]; s[3].push(['x' + uid(), '']); }, `[data-e="${d.mas}"][data-j="${E[d.mas][3].length}"]`);
  else if (d.f) { filter = d.f; draw(); }
  else if (d.tick) marcar(d.tick);
  else if (d.rm) { abierta = null; quitar(d.rm); }
  else if (d.ren) renombrar();
  else if (d.nsub) pideSub(b, d.nsub);
});
document.addEventListener('input', e => { if (e.target.id === 'line') clase(); if (e.target.closest('#ft,#fc,#fe')) dirty = true; const d = e.target.dataset; if (d.e) { const s = E[d.e]; if (d.j === '') s[1] = e.target.value; else s[3][d.j][1] = e.target.value; } });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, v = i => $(i).value.trim(), id = f.dataset.id, bad = m => { $('err').textContent = m; };
  if (f.id === 'fs') { S.set = { ...S.set, due: v('due'), yo: v('yo') || 'Ich', pareja: v('pareja') || 'Partner', u: Date.now() }; D.me = v('me'); saveD(); save(); draw(); toast('Gespeichert'); return; }
  if (f.id === 'fe') {
    const secs = E.map(s => [s[0], s[1].trim(), s[2], s[3].map(b => [b[0], (s[3].length === 1 ? s[1] : b[1]).trim()])]), old = S.cfg.secs;
    if (secs.some(s => !s[1] || s[3].some(b => !b[1]))) return bad('Gib jedem Thema einen Namen');
    ponSecs(secs); dirty = false; save(); location.hash = 'temas'; toast('Gespeichert', () => ponSecs(old)); return;
  }
  if (f.id === 'fu') { if (v('nsub')) nuevoSub(id, v('nsub')); else $('nsub').focus(); return; }
  if (f.id === 'fg') { conectar({ repo: v('repo').replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), key: v('ghk') }); return; }
  if (f.id === 'fh') {
    if (!v('line')) { $('errs').textContent = 'Schreib auf, was zu tun ist'; $('line').focus(); return; }
    const sub = Q.sub || '', id = add(S.tasks, { sub, title: v('line'), date: Q.date || '', who: Q.who || 'dos', note: '', ...(Q.tipo && { tipo: Q.tipo }), done: false });
    Q = {}; $('line').value = ''; $('sheet').close(); save(); draw(); toast(`Notiert unter ${subName(sub)}`, () => touch(S.tasks, id, { del: true, act: undefined })); return;
  }
  if (f.id === 'fq') {
    if (!v('quick')) return bad('Schreib auf, was zu tun ist');
    const id = add(S.tasks, { sub: f.dataset.sub, title: v('quick'), date: '', who: 'dos', note: '', done: false });
    save(); draw(); $('quick').focus(); toast('Hinzugefügt. Antippen, um ein Datum zu setzen', () => touch(S.tasks, id, { del: true })); return;
  }
  const task = f.id === 'ft';
  if (!v('title')) return bad(task ? 'Schreib auf, was zu tun ist' : 'Schreib auf, bei wem der Termin ist');
  if (!task && !v('date')) return bad('Wähl den Tag des Termins');
  const o = task ? { title: v('title'), date: v('date'), who: v('who'), sub: v('sub'), note: v('note'), ...(x0 => v('tipo') === (dec(x0) ? 'e' : 'a') ? {} : { tipo: v('tipo') })(S.tasks.find(i => i.id === id)) } : { title: v('title'), date: v('date'), time: v('time'), place: v('place'), who: v('who'), note: v('note'), ...($('after') && { after: v('after') }) };
  const l = task ? S.tasks : S.appts;
  if (id) { const x = l.find(i => i.id === id), c = Object.keys(o).filter(k => o[k] !== x[k]); if (c.length) touch(l, id, o, c.length === 1 && c[0] === 'date' ? 'date' : 'edit', c.length === 1 && c[0] === 'date' ? x.date : undefined); }
  else add(l, { after: '', ...o });
  dirty = false; save(); location.hash = id ? prev : 'citas'; toast('Gespeichert');
});
document.addEventListener('change', e => {
  const q = e.target.dataset.sort; if (q && e.target.value) { const sub = e.target.value, act = S.tasks.find(x => x.id === q).act; touch(S.tasks, q, { sub }, 'edit'); save(); draw(); toast(`Gespeichert unter ${subName(sub)}`, () => touch(S.tasks, q, { sub: '', act })); return; }
  if (e.target.id === 'file' && e.target.files[0]) { cargar(e.target.files[0]); e.target.value = ''; } });
addEventListener('hashchange', () => { if (!$('rin') && !$('nsub') || location.hash.slice(1) !== last) draw(); });
addEventListener('online', run);
setInterval(() => { if (!document.hidden) run(); }, 60000);
const typing = () => !!document.querySelector('#ft,#fc,#fe,#rin,#nsub') || !!$('quick')?.value || (!!document.querySelector('#fs') && !!document.activeElement?.matches('input,select'));
addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (!typing()) draw(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (timer && linked()) run(); return; } run(); if (!document.hidden && !typing() && !document.querySelector('#ft,#fc,#fe,#fs')) draw(); });
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').close(); });
$('shx').onclick = () => $('sheet').close();
draw();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
run();
