'use strict';
const KEY = 'nido.v1';
// Los temas y la cuenta atras viven en los datos (cfg), no aqui: este codigo
// puede ser publico y no debe contar de que va. Esto es solo el punto de partida.
const CFG = { u: 0, cuenta: null, secs: [['s-casa', 'Casa', 'home', [['casa', 'Casa']]], ['s-papeles', 'Papeles', 'doc', [['papeles', 'Papeles']]], ['s-viajes', 'Viajes', 'line', [['viajes', 'Viajes']]], ['s-otras', 'Otras cosas', 'list', [['otras', 'Otras cosas']]]] };
const subsOf = secs => secs.flatMap(s => s[3].map(b => ({ id: b[0], name: b[1], sec: s })));
const SECS = () => S.cfg.secs, SUBS = () => subsOf(S.cfg.secs);
const ICON = {
  pulse: 'M3 12h4l3-8 4 16 3-8h4', cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  heart: 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z', case: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18',
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', line: 'M6 4v16M6 6h12M6 12h8M6 18h11',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', ok: 'M5 12l5 5 9-10', back: 'M15 5l-7 7 7 7', go: 'M9 5l7 7-7 7',
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const $ = i => document.getElementById(i);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// Fechas: siempre texto AAAA-MM-DD, en hora local.
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const num = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const today = () => iso(new Date());
const plus = (s, n) => new Date((num(s) + n) * 864e5).toISOString().slice(0, 10);
const until = s => num(s) - num(today());
const mon = s => ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+s.slice(5, 7) - 1];
const short = s => `${+s.slice(8)} ${mon(s)}`;
const long = s => `${DIA[new Date(num(s) * 864e5).getUTCDay()]} ${+s.slice(8)} de ${MES[+s.slice(5, 7) - 1]}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const when = s => { const n = until(s); return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n === -1 ? 'Era para ayer' : n > 1 && n < 7 ? cap(DIA[new Date(num(s) * 864e5).getUTCDay()]) : n < 0 ? `Era para el ${short(s)}` : short(s) + (s.slice(0, 4) !== today().slice(0, 4) && n > 200 ? ' ' + s.slice(0, 4) : ''); };
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(num(s)) && plus(s, 0) === s;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function demo() {
  const t = today(), act = a => a && { act: { k: a[0], by: a[1], at: Date.now() - a[2] * 36e5, ...(a[3] !== undefined && { from: plus(t, a[3]) }) } };
  return { v: 1, demo: true, set: { due: plus(t, DEMO.due), yo: DEMO.yo, pareja: DEMO.pareja, copia: '', u: 0 }, cfg: CFG,
    tasks: DEMO.tasks.map((x, i) => ({ id: 'd' + i, sub: x[0], title: x[1], date: x[2] === null ? '' : plus(t, x[2]), who: x[3], note: x[4] || '', done: !!x[5], u: 0, ...act(x[6]) })),
    appts: DEMO.appts.map((x, i) => ({ id: 'c' + i, title: x[0], date: plus(t, x[1]), time: x[2], place: x[3], note: x[4], after: '', who: x[5], u: 0, ...act(x[6]) })) };
}
const HECHO = { add: 'ha añadido', done: 'ha terminado', undo: 'ha vuelto a abrir', date: 'ha movido', edit: 'ha cambiado', del: 'ha borrado' };
function cleanCfg(c) {
  const s = x => typeof x === 'string' ? x.slice(0, 200) : '', ok = x => typeof x === 'string' && /^[a-z][\w-]{0,40}$/.test(x);
  if (!c || !Array.isArray(c.secs)) return CFG;
  const seen = new Set(), secs = c.secs.filter(x => Array.isArray(x) && ok(x[0]) && x[0].startsWith('s-') && Array.isArray(x[3])).map(x => [x[0], s(x[1]) || 'Sin nombre', Object.hasOwn(ICON, x[2]) ? x[2] : 'list', x[3].filter(b => Array.isArray(b) && ok(b[0]) && !seen.has(b[0]) && seen.add(b[0])).map(b => [b[0], s(b[1]) || 'Sin nombre'])]).filter(x => x[3].length);
  if (!seen.has('otras')) secs.push(['s-otras', 'Otras cosas', 'list', [['otras', 'Otras cosas']]]);
  const q = c.cuenta, n = x => Number.isInteger(x) && x > 0 && x < 5000;
  return { u: Number.isFinite(c.u) ? c.u : 0, secs, cuenta: q && n(q.dias) ? { dias: q.dias, paso: s(q.paso) || 'Semana', campo: s(q.campo) || 'Fecha', fecha: s(q.fecha) || 'la fecha', hitos: (Array.isArray(q.hitos) ? q.hitos : []).filter(h => Array.isArray(h) && n(h[0])).map(h => [h[0], s(h[1])]) } : null };
}
// Lo que entra de un archivo no es de fiar: se queda solo lo que tiene la forma esperada.
function clean(o) {
  if (!o || o.v !== 1 || !Array.isArray(o.tasks) || !Array.isArray(o.appts)) throw Error('formato');
  const s = x => typeof x === 'string' ? x.slice(0, 5000) : '', id = x => /^[\w-]{1,60}$/.test(x.id), u = x => Number.isFinite(x.u) ? x.u : 0;
  // Lo ultimo que se hizo con cada cosa: que, quien y cuando. Se sincroniza con ella.
  const act = x => { const a = x.act; return a && Object.hasOwn(HECHO, a.k) && ['yo', 'pareja'].includes(a.by) && Number.isFinite(a.at) ? { act: { k: a.k, by: a.by, at: a.at, ...((a.from === '' || isDate(a.from)) && { from: a.from }) } } : {}; };
  const set = o.set || {}, cfg = cleanCfg(o.cfg), subs = subsOf(cfg.secs);
  return { v: 1, demo: o.demo === true, cfg,
    set: { due: isDate(set.due) ? set.due : '', yo: s(set.yo) || 'Yo', pareja: s(set.pareja) || 'Mi pareja', copia: isDate(set.copia) ? set.copia : '', u: u(set) },
    tasks: o.tasks.filter(x => x && id(x)).map(x => ({ id: x.id, sub: x.sub === '' || subs.some(b => b.id === x.sub) ? x.sub : 'otras', title: s(x.title) || 'Sin título', date: isDate(x.date) ? x.date : '', who: ['yo', 'pareja', 'dos'].includes(x.who) ? x.who : 'dos', note: s(x.note), done: x.done === true, u: u(x), ...act(x), ...(x.del === true && { del: true }) })),
    appts: o.appts.filter(x => x && id(x) && isDate(x.date)).map(x => ({ id: x.id, title: s(x.title) || 'Cita', date: x.date, time: /^\d\d:\d\d$/.test(x.time) ? x.time : '', place: s(x.place), note: s(x.note), after: s(x.after), who: ['yo', 'pareja', 'dos'].includes(x.who) ? x.who : '', u: u(x), ...act(x), ...(x.del === true && { del: true }) })) };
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
function save() { later(); try { localStorage.setItem(KEY, JSON.stringify(S)); broken = false; } catch { broken = true; toast('No se ha podido guardar en este dispositivo'); } }
const tasks = () => S.tasks.filter(t => !t.del), appts = () => S.appts.filter(t => !t.del);
const by = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '').localeCompare(b.time || '');
const who = w => w === 'dos' ? 'Los dos' : S.set[w];
const subName = id => id === '' ? 'Por ordenar' : SUBS().find(b => b.id === id).name;
const all = () => [...S.tasks.map(x => ({ ...x, l: 't' })), ...S.appts.map(x => ({ ...x, l: 'c' }))].filter(x => x.act).sort((a, b) => b.act.at - a.act.at);
const unseen = () => all().filter(x => x.act.by === other() && x.act.at > (Number(D.seen[x.id]) || 0));
// Se apunta que cambio se ha visto de cada cosa, no una hora general: lo que el
// otro movil hizo sin conexion llega tarde y tambien tiene que salir.
function seeAll() { D.seen = Object.fromEntries(all().map(x => [x.id, x.act.at])); if (!S.demo) saveD(); }

function toast(m, fn) {
  clearTimeout(tt); undo = fn; $('toast').innerHTML = `<span>${esc(m)}</span>${fn ? '<button data-a="undo">Deshacer</button>' : ''}`;
  $('toast').className = 'on'; tt = setTimeout(() => $('toast').className = '', 6000);
}
function ask(m, yes) {
  return new Promise(r => { $('dlgt').textContent = m; $('yes').textContent = yes; const d = $('dlg'); d.returnValue = '';
    $('yes').onclick = () => d.close('si'); $('no').onclick = () => d.close(''); d.onclose = () => r(d.returnValue === 'si'); d.showModal(); });
}

const go = (h, icon, a, b, c = '') => `<button class="row" data-go="${h}">${icon}<span class="tx">${a}<small>${b}</small></span>${c}${ic('go')}</button>`;
const ini = w => { const a = [...S.set[w].trim()], b = [...S.set[w === 'yo' ? 'pareja' : 'yo'].trim()], up = x => (x || '').toUpperCase(); return up(a[0]) === up(b[0]) ? up(a[0]) + (a[1] || '') : up(a[0]); };
const face = w => w ? `<span class="who" role="img" aria-label="${esc(who(w))}">${(w === 'dos' ? ['yo', 'pareja'] : [w]).map(x => `<i class="${x}">${esc(ini(x))}</i>`).join('')}</span>` : '';
// d: la fecha ya esta en el titulo del grupo. m: con botones para mover lo atrasado.
const tRow = (t, { sub = 1, d = 0, m = 0 } = {}) => { const late = !t.done && t.date && until(t.date) < 0;
  return `<div class="row ${t.done ? 'done' : ''} ${late ? 'late' : ''}"><button class="tick" data-tick="${t.id}" aria-pressed="${t.done}" aria-label="Hecho: ${esc(t.title)}"><span>${t.done ? ic('ok') : ''}</span></button><button class="open" data-go="t-${t.id}"><span class="ti">${esc(t.title)}</span><small>${[t.done ? (fresh.has(t.id) ? 'Hecho ahora' : 'Hecho') : d && !late ? '' : t.date ? when(t.date) : 'Sin fecha', sub && subName(t.sub)].filter(Boolean).map(esc).join(' · ')}</small></button>${face(t.who)}</div>${m && late ? `<div class="move" role="group" aria-label="Mover: ${esc(t.title)}"><button data-mv="${t.id}" data-n="1">Mañana</button><button data-mv="${t.id}" data-n="7">En una semana</button><button data-mv="${t.id}">Otro día</button></div>` : ''}`; };
const cRow = (c, d = 0) => `<button class="row" data-go="c-${c.id}">${d ? `<span class="day hr">${c.time ? esc(c.time.replace(/^0/, '')) : ic('cal')}</span>` : `<span class="day">${+c.date.slice(8)}<small>${mon(c.date)}</small></span>`}<span class="tx">${esc(c.title)}<small>${esc((d ? ['Cita', c.place] : [cap(DIA[new Date(num(c.date) * 864e5).getUTCDay()]), c.time, c.place]).filter(Boolean).join(' · '))}</small></span>${face(c.who)}</button>`;
const prog = l => { const n = l.filter(t => !t.done).length; return l.length ? n ? `<span class="num">${n === 1 ? '1 pendiente' : n + ' pendientes'}</span>` : `<span class="num">${ic('ok')}</span>` : ''; };
const nxt = l => { const o = l.filter(t => !t.done).sort(by)[0]; return o ? esc((o.date ? when(o.date) + ': ' : '') + o.title) : l.length ? 'Todo hecho' : 'Vacío por ahora'; };
const headr = (back, l, h) => `<div class="top"><button class="back" data-go="${back}">${ic('back')}${esc(l)}</button><h1>${esc(h)}</h1></div>`;

function hoy() {
  const o = tasks().filter(t => (!t.done || fresh.has(t.id)) && t.date).sort(by), lateR = o.filter(t => until(t.date) < 0), wkR = o.filter(t => until(t.date) >= 0 && until(t.date) <= 7), late = lateR.filter(t => !t.done), wk = wkR.filter(t => !t.done);
  const c = appts().filter(x => until(x.date) >= 0).sort(by)[0], left = S.set.due ? until(S.set.due) : null, q = S.cfg.cuenta, f = q ? q.fecha : 'la fecha', d = q ? q.dias - left : 0;
  const st = !tasks().length && !c ? 'Todavía no hay nada apuntado' : late.length ? `${late.length === 1 ? 'Hay 1 cosa atrasada' : `Hay ${late.length} cosas atrasadas`}` : wk.length ? `Nada atrasado. Esta semana, ${wk.length === 1 ? '1 cosa' : wk.length + ' cosas'}` : 'Todo bajo control esta semana';
  let h = `<header class="hero">`;
  const falta = n => `${n === 1 ? 'Falta 1 día' : `Faltan ${n} días`} para el ${long(S.set.due).split(' ').slice(1).join(' ')}`;
  if (left === null) h += `<h1>Hola</h1><small>Pon una fecha y verás aquí la cuenta atrás</small><button class="btn hb" data-go="ajustes">Poner la fecha</button>`;
  else if (left < 0) h += `<h1>${-left} ${left === -1 ? 'día' : 'días'}</h1><small>desde ${esc(f)}</small>`;
  else if (!q || d < 0) h += `<h1>${left === 0 ? 'Es hoy' : left + (left === 1 ? ' día' : ' días')}</h1><small>${left === 0 ? long(S.set.due) : falta(left)}</small>`;
  else h += `<h1>${esc(q.paso)} ${Math.floor(d / 7)}+${d % 7}</h1><small>${left === 0 ? `Hoy es ${esc(f)}` : falta(left)}</small><div class="track"><i style="width:${Math.max(2, Math.min(100, d / q.dias * 100))}%"></i></div><div class="ticks"><span>${esc(q.paso)} 0</span><span>${Math.round(q.dias / 14)}</span><span>${Math.round(q.dias / 7)}</span></div>`;
  h += `<p class="st">${st}</p><small id="sync" ${linked() ? '' : 'hidden'}>${esc(state())}</small></header>`;
  if (broken) h += `<div class="note">Este navegador no deja guardar datos. Lo que marques se perderá al cerrar.</div>`;
  if (S.demo) h += `<div class="note">Estás viendo datos inventados. <button data-a="empezar">Empezar con la app vacía</button></div>`;
  else if (!linked() && tasks().length && (!S.set.copia || until(S.set.copia) < -7)) h += `<div class="note">${S.set.copia ? 'Hace más de una semana de la última copia.' : 'Todavía no has hecho ninguna copia de seguridad.'} <button data-a="copia">Hacer copia ahora</button></div>`;
  if (tasks().length || linked()) { const n = unseen().length, x = S.set[other()]; h += `<button class="new" data-go="cambios"><span>${esc(n ? `${x} ha cambiado ${n === 1 ? '1 cosa' : n + ' cosas'}` : linked() || S.demo ? `Nada nuevo de ${x}` : `Lo que tiene pendiente ${x}`)}</span><b>Ver</b></button>`; }
  if (lateR.length) h += `<h2>Atrasado</h2>${lateR.map(t => tRow(t)).join('')}`;
  if (wkR.length) h += `<h2>Próximos 7 días</h2>${wkR.map(t => tRow(t)).join('')}`;
  if (c) h += `<h2>Próxima cita</h2>${cRow(c)}`;
  return h;
}
const todo = v => `<div class="top"><h1>Todo</h1><div class="seg" role="group" aria-label="Ver por">${[['semana', 'Semana'], ['meses', 'Meses'], ['temas', 'Temas']].map(x => `<button data-go="${x[0]}" aria-pressed="${x[0] === v}">${x[1]}</button>`).join('')}</div></div>`;
function temas() {
  const n = tasks().filter(t => t.sub === '' && !t.done).length;
  return todo('temas') + (n ? `<button class="new" data-go="b-"><span>Por ordenar: ${n === 1 ? '1 tarea' : n + ' tareas'}</span><b>Ordenar</b></button>` : '') + SECS().map(s => { const l = tasks().filter(t => s[3].some(b => b[0] === t.sub)); return go(s[3].length > 1 ? s[0] : 'b-' + s[3][0][0], ic(s[2]), esc(s[1]), nxt(l), prog(l)); }).join('');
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
  for (const x of w) { const n = until(x.date), d = cap(DIA[new Date(num(x.date) * 864e5).getUTCDay()]) + ' ' + +x.date.slice(8), k = n < 0 ? 'Atrasado' : n === 0 ? 'Hoy, ' + d.toLowerCase() : n === 1 ? 'Mañana, ' + d.toLowerCase() : d;
    if (k !== m) h += `<h2>${m = k}</h2>`; h += item(x, 1); }
  if (!w.length) h += '<p class="empty">Nada para los próximos 7 días.</p>';
  return h + (rest ? `<button class="more" data-go="meses">Más adelante: ${rest === 1 ? '1 cosa' : rest + ' cosas'}</button>` : '');
}
function meses() {
  const l = lista(filter), no = tasks().filter(t => !t.date && (!t.done || fresh.has(t.id)) && (filter === 'todo' || t.who === filter || t.who === 'dos'));
  let h = todo('meses') + `<div class="chips" role="group" aria-label="De quién">${[['todo', 'Los dos'], ['yo', S.set.yo], ['pareja', S.set.pareja]].map(f => `<button data-f="${f[0]}" aria-pressed="${filter === f[0]}">${esc(f[1])}</button>`).join('')}</div>`, m = '';
  for (const x of l) { const k = until(x.date) < 0 ? 'Atrasado' : cap(MES[+x.date.slice(5, 7) - 1]) + ' ' + x.date.slice(0, 4);
    if (k !== m) h += `<h2>${m = k}</h2>`; h += item(x, 0); }
  if (no.length) h += `<h2>Sin fecha</h2>${no.map(t => tRow(t)).join('')}`;
  return h + (l.length || no.length ? '' : '<p class="empty">No hay nada pendiente.</p>');
}
const suyas = () => tasks().filter(t => !t.done && t.who !== D.me).sort(by);
function cambios() {
  const x = S.set[other()], l = all(), n = l.filter(i => nuevos.has(i.id)), old = l.filter(i => !nuevos.has(i.id)).slice(0, 15), p = suyas();
  const at = t => { const d = new Date(t), k = until(iso(d)), h = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; return k === 0 ? 'hoy, ' + h : k === -1 ? 'ayer, ' + h : short(iso(d)); };
  const f = v => v ? 'el ' + short(v) : 'sin fecha';
  const row = i => { const tx = `${face(i.act.by)}<span class="tx">${esc(S.set[i.act.by])} ${HECHO[i.act.k]}<small>${esc(i.title)}${i.act.k === 'date' && i.act.from !== undefined ? ` (antes, ${f(i.act.from)}; ahora, ${f(i.date)})` : ''} · ${at(i.act.at)}</small></span>`; return i.del ? `<div class="row">${tx}</div>` : `<button class="row" data-go="${i.l}-${i.id}">${tx}</button>`; };
  return headr('hoy', 'Hoy', 'Cambios') + (n.length ? `<h2>Desde la última vez</h2>${n.map(row).join('')}` : `<p class="empty">Nada nuevo de ${esc(x)}.</p>`) + (old.length ? `<h2>Antes</h2>${old.map(row).join('')}` : '')
    + `<h2>${esc(x)} tiene pendiente</h2>` + (p.length ? p.slice(0, 5).map(t => tRow(t)).join('') + (p.length > 5 ? `<p class="empty">Y ${p.length - 5} más, en Todo.</p>` : '') + `<div class="stack"><button class="btn" data-a="enviar">Avisar a ${esc(x)}</button></div><small class="hint">Prepara un mensaje con estas tareas. Lo envías tú.</small>` : '<p class="empty">Nada pendiente.</p>');
}
function citas() {
  const a = appts().sort(by), f = a.filter(c => until(c.date) >= 0), p = a.filter(c => until(c.date) < 0).reverse();
  return `<div class="top"><h1>Citas</h1></div>${f.map(c => cRow(c)).join('') || '<p class="empty">No hay citas próximas.</p>'}${p.length ? `<h2>Pasadas</h2>${p.map(c => cRow(c)).join('')}` : ''}`;
}
function sec(id) { const s = SECS().find(x => x[0] === id); return s && headr('temas', 'Todo', s[1]) + s[3].map(b => { const l = tasks().filter(t => t.sub === b[0]); return go('b-' + b[0], '', esc(b[1]), nxt(l), prog(l)); }).join(''); }
function sub(id) {
  if (id === '') { const l = tasks().filter(t => t.sub === '' && (!t.done || fresh.has(t.id))).sort(by);
    return headr('temas', 'Todo', 'Por ordenar') + (l.map(t => `${tRow(t, { sub: 0 })}<label class="sort">Tema<select data-sort="${t.id}">${opts([['', 'Elegir tema'], ...SUBS().map(b => [b.id, b.name])], '')}</select></label>`).join('') || '<p class="empty">Todo está ordenado.</p>'); }
  const b = SUBS().find(x => x.id === id); if (!b) return; const one = b.sec[3].length === 1, l = tasks().filter(t => t.sub === id).sort((a, z) => a.done - z.done || by(a, z));
  return headr(one ? 'temas' : b.sec[0], one ? 'Todo' : b.sec[1], one ? b.sec[1] : b.name) + `<form id="fq" data-sub="${id}"><input id="quick" aria-label="Añadir una tarea" placeholder="Añadir una tarea" maxlength="300" autocomplete="off" enterkeyhint="done"><button class="btn main">Añadir</button></form><p class="err" id="err" role="alert"></p>` + (l.map(t => tRow(t, { sub: 0 })).join('') || '<p class="empty">Todavía no hay nada aquí.</p>'); }
const inp = (id, l, v, x = '') => `<label for="${id}">${l}</label><input id="${id}" value="${esc(v)}" ${x}>`;
const area = (id, l, v) => `<label for="${id}">${l}</label><textarea id="${id}">${esc(v)}</textarea>`;
const opts = (l, v) => l.map(o => `<option value="${o[0]}" ${o[0] === v ? 'selected' : ''}>${esc(o[1])}</option>`).join('');
const foot = n => `<p class="err" id="err" role="alert"></p><div class="stack"><button class="btn main">Guardar</button>${n ? '' : '<button type="button" class="btn warn" data-a="borrar">Borrar</button>'}</div></form>`;
// Se vuelve a la lista de la que se vino.
const nameOf = h => h === 'hoy' ? 'Hoy' : h === 'citas' ? 'Citas' : h === 'cambios' ? 'Cambios' : h.startsWith('b-') && (h === 'b-' || SUBS().some(b => b.id === h.slice(2))) ? subName(h.slice(2)) : 'Todo';
function tarea(id) {
  const t = tasks().find(x => x.id === id); if (!t) return;
  return headr(prev, nameOf(prev), 'Tarea') + `<form id="ft" data-id="${id}">${inp('title', 'Qué hay que hacer', t.title, 'maxlength="300" autocomplete="off"')}${inp('date', 'Para cuándo', t.date, 'type="date"')}<label for="who">Quién</label><select id="who">${opts(['yo', 'pareja', 'dos'].map(w => [w, who(w)]), t.who)}</select><label for="sub">Tema</label><select id="sub">${opts([['', 'Por ordenar'], ...SUBS().map(x => [x.id, x.name])], t.sub)}</select>${area('note', 'Detalles: documentos, teléfonos, notas', t.note)}${foot()}`;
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
  return headr(n ? 'citas' : prev, n ? 'Citas' : nameOf(prev), n ? 'Nueva cita' : 'Cita') + `<form id="fc" data-id="${n ? '' : id}">${inp('title', 'Con quién o para qué', c.title, 'maxlength="300" autocomplete="off"')}<div class="two"><div>${inp('date', 'Día', c.date, 'type="date"')}</div><div>${inp('time', 'Hora', c.time, 'type="time"')}</div></div>${inp('place', 'Dónde', c.place, 'maxlength="300" autocomplete="off"')}<label for="who">Quién va</label><select id="who">${opts([...(c.who ? [] : [['', 'Sin decidir']]), ...['yo', 'pareja', 'dos'].map(w => [w, who(w)])], c.who)}</select>${area('note', 'Qué llevar o preguntar', c.note)}${n ? '' : area('after', 'Qué salió de la cita', c.after)}${foot(n)}` + (n || until(c.date) < 0 ? '' : `<div class="cal"><a class="btn" id="cal" target="_blank" rel="noopener noreferrer" href="${esc(calUrl(c))}">Añadir a Google Calendar</a><small>Pasa el título, el día, la hora y el sitio, no las notas. Si luego cambias la cita aquí, cámbiala también allí.</small></div>`);
}
function ajustes() {
  return `<div class="top"><h1>Ajustes</h1></div><form id="fs">${inp('due', esc(S.cfg.cuenta?.campo || 'Una fecha importante'), S.set.due, 'type="date"')}<div class="two"><div>${inp('yo', 'Una persona', S.set.yo, 'maxlength="40"')}</div><div>${inp('pareja', 'La otra', S.set.pareja, 'maxlength="40"')}</div></div><label for="me">Este móvil es de</label><select id="me">${opts([['yo', S.set.yo], ['pareja', S.set.pareja]], D.me)}</select><p class="err" id="err" role="alert"></p><div class="stack"><button class="btn main">Guardar</button></div></form>
  <h2>Sincronizar</h2>${linked() ? `<p id="sync">${esc(state())}</p><div class="stack"><button class="btn" data-a="ya">Sincronizar ahora</button><button class="btn warn" data-a="soltar">Desconectar este móvil</button></div>`
    : `<p>Para que los dos móviles vean lo mismo. Las tareas y citas se guardan en un repositorio privado de GitHub.</p><form id="fg">${inp('repo', 'Repositorio (usuario/nombre)', '', 'autocomplete="off" autocapitalize="none" spellcheck="false"')}${inp('ghk', 'Clave de acceso', '', 'type="password" autocomplete="off"')}<p class="err" id="errg" role="alert"></p><div class="stack"><button class="btn main">Conectar</button></div></form>`}
  <h2>Tus datos</h2><p>${linked() ? 'Se guardan en este dispositivo y en tu repositorio privado.' : 'Se guardan solo en este dispositivo.'} ${S.set.copia ? `Última copia: ${long(S.set.copia)}.` : 'Todavía no hay ninguna copia.'}</p>
  <div class="stack"><button class="btn" data-a="copia">Guardar una copia</button><button class="btn" data-a="cargar">Cargar un archivo</button><input type="file" id="file" accept=".json,application/json" hidden><button class="btn warn" data-a="vaciar">Borrar todo de este dispositivo</button></div>`;
}
const VIEWS = { hoy, semana, meses, temas, citas, ajustes, cambios };
let last = '', dirty = false;
function draw() {
  const h = location.hash.slice(1) || 'hoy', p = h.slice(2);
  if (h !== last) { fresh.clear(); nuevos.clear(); if (last && !/^[tc]-/.test(last)) prev = last; }
  if (h === 'cambios') { for (const x of unseen()) nuevos.add(x.id); seeAll(); }
  if (['semana', 'meses', 'temas'].includes(h) && D.vista !== h) { D.vista = h; saveD(); }
  const html = (Object.hasOwn(VIEWS, h) ? VIEWS[h]() : h.startsWith('s-') ? sec(h) : h.startsWith('b-') ? sub(p) : h.startsWith('t-') ? tarea(p) : h.startsWith('c-') ? cita(p) : '') || '';
  if (!html) { location.replace('#hoy'); return; }
  $('app').innerHTML = html;
  dirty = false;
  const add = h === 'citas' ? 'cita' : /^(hoy|semana|meses|temas)$|^s-/.test(h) ? 'tarea' : '';
  $('fab').hidden = !add; $('fab').dataset.add = add; $('fab').setAttribute('aria-label', add === 'cita' ? 'Añadir cita' : 'Apuntar tarea');
  const tab = h.startsWith('c-') ? 'citas' : h === 'cambios' ? 'hoy' : ['hoy', 'citas', 'ajustes'].includes(h) ? h : 'todo';
  $('nav').innerHTML = [['hoy', 'Hoy', 'home'], ['todo', 'Todo', 'list'], ['citas', 'Citas', 'cal'], ['ajustes', 'Ajustes', 'gear']].map(n => `<button data-go="${n[0] === 'todo' ? (Object.hasOwn(VIEWS, D.vista) ? D.vista : 'semana') : n[0]}" ${tab === n[0] ? 'aria-current="page"' : ''}>${ic(n[2])}${n[1]}</button>`).join('');
  if (h !== last) { scrollTo(0, 0); if (last) $('app').focus({ preventScroll: true }); last = h; }
}
// k dice que ha pasado, para la pantalla de cambios. Al deshacer no se pone: se
// devuelve el act que habia.
const touch = (l, id, o, k, from) => { const i = l.findIndex(x => x.id === id); if (i < 0) return; const u = Math.max(Date.now(), l[i].u + 1); l[i] = { ...l[i], ...o, ...(k && { act: { k, by: D.me, at: u, ...(from !== undefined && { from }) } }), u }; };
const add = (l, o) => { const id = uid(), u = Date.now(); l.push({ id, ...o, u, act: { k: 'add', by: D.me, at: u } }); return id; };
function mover(id, date) { const t = S.tasks.find(x => x.id === id), o = { date: t.date, act: t.act }; touch(S.tasks, id, { date }, 'date', t.date); save(); draw(); toast(`Movida: ${when(date).toLowerCase()}`, () => touch(S.tasks, id, o)); }

// Apuntar: una linea, y lo demas si apetece. Q es lo que se lleva elegido.
function hoja() {
  const n = { date: 'Fecha', who: 'Quién', sub: 'Tema' }, v = { date: Q.date && when(Q.date), who: Q.who && who(Q.who), sub: Q.sub && subName(Q.sub) };
  $('chips').innerHTML = Object.keys(n).map(k => `<button type="button" data-q="${k}" ${v[k] ? `class="on" aria-label="Quitar ${n[k].toLowerCase()}: ${esc(v[k])}"` : `aria-expanded="${Q.open === k}"`}>${esc(v[k] || n[k])}${v[k] ? '<span aria-hidden="true"> ✕</span>' : ''}</button>`).join('');
  const o = Q.open === 'date' ? [[today(), 'Hoy'], [plus(today(), 1), 'Mañana'], [plus(today(), 7), 'En una semana'], ['?', 'Otro día']] : Q.open === 'who' ? ['yo', 'pareja', 'dos'].map(w => [w, who(w)]) : Q.open === 'sub' ? SUBS().map(b => [b.id, b.name]) : [];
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
const why = c => c === 401 ? 'La clave no vale o ha caducado' : c === 403 ? 'La clave no tiene permiso para guardar' : c === 404 ? 'No se encuentra el repositorio con esa clave' : `GitHub no responde bien (${c})`;
async function check(d) {
  const r = await gh(d, ''); if (!r.ok) throw Error(why(r.status));
  if ((await r.json()).private !== true) throw Error('Ese repositorio es público. Tiene que ser privado');
}
async function pull(d) {
  const r = await gh(d, FILE); if (r.status === 404) return { sha: null, data: null }; if (!r.ok) throw Error(why(r.status));
  const j = await r.json(); try { return { sha: j.sha, data: clean(JSON.parse(from64(j.content))) }; } catch { throw Error('El archivo guardado en GitHub está dañado'); }
}
async function round() {
  const d = { ...D }; await check(d);
  for (let i = 0; i < 5; i++) {
    const { sha, data } = await pull(d); if (d.key !== D.key || d.repo !== D.repo || S.demo) return;
    const m = data ? merge(S, data) : S, text = canon(m);
    if (canon(S) !== text) { S = m; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { broken = true; } if (!typing()) draw(); }
    if (data && canon(data) === text) return;
    const r = await gh(d, FILE, { method: 'PUT', body: JSON.stringify({ message: 'Actualizar', content: to64(text), ...(sha && { sha }) }) });
    if (r.ok) { if (canon(S) !== text) again = true; return; }
    if (r.status !== 409 && r.status !== 422) throw Error(why(r.status));
    await new Promise(k => setTimeout(k, 300 * (i + 1) + Math.random() * 300));
  }
  throw Error('No se ha podido juntar con el otro móvil');
}
function run() {
  if (!linked() || S.demo) return Promise.resolve(); if (busy) { again = true; return busy; }
  clearTimeout(timer); sync = { ...sync, st: 'va' }; paint();
  busy = (async () => { try { do { again = false; await round(); } while (again); sync = { st: 'ok', at: Date.now() }; } catch (e) { sync = { ...sync, st: e.message === 'red' ? 'red' : e.message }; } busy = null; paint(); })();
  return busy;
}
function later() { if (linked() && !S.demo) { clearTimeout(timer); timer = setTimeout(run, 1500); } }
const state = () => { const h = new Date(sync.at), t = `${h.getHours()}:${String(h.getMinutes()).padStart(2, '0')}`; return !linked() ? '' : sync.st === 'ok' ? `Sincronizado a las ${t}` : sync.st === 'red' ? 'Sin conexión. Se enviará al volver' : sync.st === 'va' || !sync.st ? 'Sincronizando' : `Sin sincronizar: ${sync.st}`; };
function paint() { const e = $('sync'); if (e) { e.textContent = state(); e.hidden = !state(); } }

async function copia() {
  const name = `nido-copia-${today()}.json`, f = new File([JSON.stringify({ ...S, set: { ...S.set, copia: today() } }, null, 1)], name, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { toast('Copia cancelada'); return; } }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }
  S.set.copia = today(); save(); draw(); toast('Copia creada');
}
async function enviar() {
  const l = suyas().slice(0, 5), x = `Pendiente:\n${l.map(t => `- ${t.title}${t.date ? ` (${short(t.date)})` : ''}`).join('\n')}`;
  if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text: x }); } catch {} return; }
  try { await navigator.clipboard.writeText(x); toast('Mensaje copiado. Pégalo donde quieras'); } catch { toast('No se ha podido copiar'); }
}
async function cargar(f) {
  let n; try { n = clean(JSON.parse(await f.text())); } catch { toast('Ese archivo no es una copia de esta app'); return; }
  const old = S;
  if (S.demo) S = n; else { if (n.demo) { toast('Ese archivo tiene datos de ejemplo'); return; } if (!await ask(`Se juntarán ${n.tasks.length} tareas y ${n.appts.length} citas con las tuyas. Si algo está en los dos sitios, gana el cambio más reciente.`, 'Juntar')) return; S = merge(S, n); }
  save(); location.hash = 'hoy'; draw(); toast('Archivo cargado', linked() ? null : () => { S = old; });
}
async function conectar(d) {
  const bad = m => { if ($('errg')) $('errg').textContent = m; };
  if (!/^[\w.-]+\/[\w.-]+$/.test(d.repo)) return bad('Escribe el repositorio como usuario/nombre');
  if (!d.key) return bad('Pega la clave de acceso');
  bad('Comprobando');
  try {
    await check(d); const { data } = await pull(d);
    if (!data && S.demo) return bad('El repositorio está vacío y aquí solo hay datos inventados. Carga antes tu archivo o empieza con la app vacía');
    if (!data && S.set.pareja === 'Mi pareja') return bad('Pon antes vuestros nombres arriba y pulsa Guardar');
    if (data && !S.demo && (tasks().length || appts().length) && !await ask('Lo que hay en este móvil se juntará con lo que hay en GitHub.', 'Juntar')) return bad('');
    if (data) S = S.demo || !(tasks().length || appts().length) ? { ...data, demo: false } : merge(S, data);
    D = { ...D, ...d }; seeAll(); saveD(); save(); draw(); await run(); toast(sync.st === 'ok' ? 'Conectado. Comprueba en Ajustes de quién es este móvil' : state());
  } catch (e) { bad(e.message === 'red' ? 'No hay conexión con GitHub' : e.message); }
}
const ACT = {
  async ya() { await run(); if (sync.st === 'ok') toast('Todo sincronizado'); },
  async soltar() { if (await ask('Este móvil deja de sincronizarse. Tus tareas siguen aquí y en GitHub.', 'Desconectar')) { D = { ...D, repo: '', key: '' }; saveD(); draw(); } },
  undo() { const f = undo; $('toast').className = ''; if (f) { f(); save(); draw(); } }, copia, enviar, cargar: () => $('file').click(),
  async empezar() { if (await ask('Se quitan los datos inventados y empiezas de cero.', 'Empezar')) { S = { v: 1, demo: false, set: { due: '', yo: 'Yo', pareja: 'Mi pareja', copia: '', u: Date.now() }, cfg: CFG, tasks: [], appts: [] }; save(); location.hash = 'ajustes'; draw(); } },
  async vaciar() { if (await ask(linked() ? 'Se borra todo de este móvil y se desconecta. Lo que ya está en GitHub no se toca.' : 'Se borrarán todas las tareas y citas de este dispositivo. Sin una copia no se pueden recuperar.', 'Borrar todo')) { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.roto'); localStorage.removeItem(DKEY); } catch {} D = { ...DNEW, seen: {} }; S = demo(); location.hash = 'hoy'; draw(); } },
  borrar() { const f = document.querySelector('form'), l = f.id === 'ft' ? 'tasks' : 'appts', id = f.dataset.id, o = S[l].find(x => x.id === id);
    dirty = false; touch(S[l], id, { del: true }, 'del'); save(); location.hash = prev; toast('Borrado', () => touch(S[l], id, { del: undefined, act: o.act })); },
};
document.addEventListener('click', e => {
  if (e.target.id === 'cal' && dirty) { e.preventDefault(); $('err').textContent = 'Guarda antes los cambios'; $('err').scrollIntoView({ block: 'center' }); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.go) { if (!dirty) location.hash = d.go; else ask('¿Salir sin guardar los cambios?', 'Salir sin guardar').then(y => { if (y) location.hash = d.go; }); }
  else if (d.a) ACT[d.a]();
  else if (d.add) { if (d.add === 'cita') location.hash = 'c-nueva'; else { const s = SECS().find(x => x[0] === location.hash.slice(1)); apuntar(s && s[3][0][0]); } }
  else if (d.q) { if (Q[d.q]) Q[d.q] = ''; else Q.open = Q.open === d.q ? '' : d.q; hoja(); }
  else if (d.p) { const k = Q.open, set = v => { if (v) { Q[k] = v; Q.open = ''; } hoja(); }; if (d.p === '?') dia().then(set); else set(d.p); }
  else if (d.mv) { if (d.n) mover(d.mv, plus(today(), +d.n)); else dia().then(v => { if (v) mover(d.mv, v); }); }
  else if (d.f) { filter = d.f; draw(); }
  else if (d.tick) { const t = S.tasks.find(x => x.id === d.tick), was = t.done, act = t.act; if (was) fresh.delete(t.id); else fresh.add(t.id); touch(S.tasks, t.id, { done: !was }, was ? 'undo' : 'done'); save(); draw(); document.querySelector(`[data-tick="${t.id}"]`)?.focus({ preventScroll: true }); toast(was ? 'Vuelve a estar pendiente' : 'Hecho', () => { if (was) fresh.add(t.id); else fresh.delete(t.id); touch(S.tasks, t.id, { done: was, act }); }); }
});
document.addEventListener('input', e => { if (e.target.closest('#ft,#fc')) dirty = true; });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, v = i => $(i).value.trim(), id = f.dataset.id, bad = m => { $('err').textContent = m; };
  if (f.id === 'fs') { S.set = { ...S.set, due: v('due'), yo: v('yo') || 'Yo', pareja: v('pareja') || 'Mi pareja', u: Date.now() }; D.me = v('me'); saveD(); save(); draw(); toast('Guardado'); return; }
  if (f.id === 'fg') { conectar({ repo: v('repo').replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''), key: v('ghk') }); return; }
  if (f.id === 'fh') {
    if (!v('line')) { $('errs').textContent = 'Escribe qué hay que hacer'; $('line').focus(); return; }
    const sub = Q.sub || '', id = add(S.tasks, { sub, title: v('line'), date: Q.date || '', who: Q.who || 'dos', note: '', done: false });
    Q = {}; $('line').value = ''; $('sheet').close(); save(); draw(); toast(`Apuntado en ${subName(sub)}`, () => touch(S.tasks, id, { del: true, act: undefined })); return;
  }
  if (f.id === 'fq') {
    if (!v('quick')) return bad('Escribe qué hay que hacer');
    const id = add(S.tasks, { sub: f.dataset.sub, title: v('quick'), date: '', who: 'dos', note: '', done: false });
    save(); draw(); $('quick').focus(); toast('Añadida. Tócala para poner fecha', () => touch(S.tasks, id, { del: true })); return;
  }
  const task = f.id === 'ft';
  if (!v('title')) return bad(task ? 'Escribe qué hay que hacer' : 'Escribe con quién es la cita');
  if (!task && !v('date')) return bad('Elige el día de la cita');
  const o = task ? { title: v('title'), date: v('date'), who: v('who'), sub: v('sub'), note: v('note') } : { title: v('title'), date: v('date'), time: v('time'), place: v('place'), who: v('who'), note: v('note'), ...($('after') && { after: v('after') }) };
  const l = task ? S.tasks : S.appts;
  if (id) { const x = l.find(i => i.id === id), c = Object.keys(o).filter(k => o[k] !== x[k]); if (c.length) touch(l, id, o, c.length === 1 && c[0] === 'date' ? 'date' : 'edit', c.length === 1 && c[0] === 'date' ? x.date : undefined); }
  else add(l, { after: '', ...o });
  dirty = false; save(); location.hash = id ? prev : 'citas'; toast('Guardado');
});
document.addEventListener('change', e => {
  const q = e.target.dataset.sort; if (q && e.target.value) { const sub = e.target.value, act = S.tasks.find(x => x.id === q).act; touch(S.tasks, q, { sub }, 'edit'); save(); draw(); toast(`Guardada en ${subName(sub)}`, () => touch(S.tasks, q, { sub: '', act })); return; }
  if (e.target.id === 'file' && e.target.files[0]) { cargar(e.target.files[0]); e.target.value = ''; } });
addEventListener('hashchange', draw);
addEventListener('online', run);
setInterval(() => { if (!document.hidden) run(); }, 60000);
const typing = () => !!document.querySelector('#ft,#fc') || !!$('quick')?.value || (!!document.querySelector('#fs') && !!document.activeElement?.matches('input,select'));
addEventListener('storage', e => { if (e.key === KEY) { S = load(); if (!typing()) draw(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (timer && linked()) run(); return; } run(); if (!document.hidden && !typing() && !document.querySelector('#ft,#fc,#fs')) draw(); });
$('sheet').addEventListener('click', e => { if (e.target === $('sheet')) $('sheet').close(); });
$('shx').onclick = () => $('sheet').close();
draw();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
run();
