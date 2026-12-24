/* Games2Play — historial de terminados, «¿A qué juego?», fechas de salida y selección múltiple.
   Usa los datos y las ventanas de app.js (que se carga después). */
'use strict';

// ---------------------------------------------------------------- Fechas (se guardan aaaa-mm-dd)
const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isoToday = () => isoOf(new Date());
const validIso = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(Date.parse(s));
const showDate = s => validIso(s) ? s.split('-').reverse().join('/') : '';
/** «¡Hoy!», «Mañana», «12 días», «5 mar 27»; vacío si ya salió o no hay fecha. Igual que en el móvil. */
function relLabel(iso, today = isoToday()) {
  if (!validIso(iso)) return '';
  const n = Math.round((Date.parse(iso) - Date.parse(today)) / 864e5);
  if (n < 0) return '';
  if (n === 0) return '¡Hoy!';
  if (n === 1) return 'Mañana';
  if (n <= 60) return `${n} días`;
  const [y, m, d] = iso.split('-');
  return `${+d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'][m - 1]} ${y.slice(2)}`;
}

// ---------------------------------------------------------------- Historial
function renderHistory() {
  // Se abre en el año en curso (que empieza de cero en enero); los anteriores quedan guardados debajo
  const all = data.history, now = isoToday().slice(0, 4), yearOf = h => h.date.slice(0, 4), nameOf = y => y || 'Sin fecha';
  const shelves = [...new Set([now, ...all.map(yearOf).filter(Boolean)])].sort().reverse(); if (all.some(h => !h.date)) shelves.push('');
  const list = histShown().sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : b.id - a.id));
  const media = l => { const s = l.map(h => h.score).filter(x => x != null); return s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : null; }, avg = media(list);
  st.hsel = new Set([...st.hsel].filter(id => list.some(h => h.id === id)));
  const pick = histPicking();
  const chip = (v, l) => `<button class="chip ${st.year === v ? 'on' : ''}" data-a="histYear" data-id="${v == null ? '*' : v}">${l}</button>`;
  const stat = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  const bar = pick ? `<div class="top selbar"><button class="ib" data-a="histSelClear" aria-label="Quitar la selección">${ic('close')}</button>
      <div class="title"><h1 id="histCount">${st.hsel.size ? plural(st.hsel.size, 'marcado', 'marcados') : 'Toca los juegos'}</h1></div>
      <button class="ib" data-a="histSelAll" aria-label="Marcar todos" title="Marcar todos">${ic('boxOn')}</button>
      <button class="ib" data-a="histDate" aria-label="Cambiar la fecha" title="Cambiar la fecha" ${st.hsel.size ? '' : 'disabled style="opacity:.4"'}>${ic('event')}</button>
      <button class="ib" data-a="histDel" aria-label="Borrar los marcados" title="Borrar los marcados" ${st.hsel.size ? '' : 'disabled style="opacity:.4"'}>${ic('trash')}</button></div>`
    : `<div class="top"><button class="ib" data-a="home" aria-label="Volver">${ic('back')}</button><div class="title"><h1>Historial</h1></div>
      ${all.length ? `<button class="ib" data-a="histMenu" aria-label="Opciones del historial">${ic('more')}</button>` : ''}</div>`;
  const old = st.year === now && !pick ? shelves.filter(y => y !== now) : [];
  return `${bar}
    <main>${all.length ? `<div class="chips" style="padding:0 12px">${shelves.map(y => chip(y, nameOf(y))).join('')}${chip(null, 'Todos')}</div>
      <div class="stats" id="histStats">${stat(list.length, list.length === 1 ? 'juego' : 'juegos')}${stat(Hours.pending(list) || '—', 'de juego')}${stat(avg ?? '—', 'tu nota media')}</div>
      ${!pick && list.length && Recap.available(st.year) ? recapButton(st.year) : ''}
      ${list.length ? '' : `<p class="small" style="text-align:center;padding:16px">${st.year === now ? `Aún no has terminado ningún juego en ${now}.` : 'No hay juegos aquí.'}</p>`}
      ${list.map(h => `<div class="hist${st.hsel.has(h.id) ? ' sel' : ''}" data-a="histEdit" data-id="${h.id}">${pick ? ic(st.hsel.has(h.id) ? 'boxOn' : 'boxOff') : ''}<div class="cv mini">${coverImg(h)}</div><div class="ht"><div>${esc(h.title)}</div>
        <small>${[showDate(h.date) || 'Sin fecha', h.platform && Platforms.short(h.platform), h.hours && h.hours + 'h'].filter(Boolean).map(esc).join(' · ')}</small>
        ${h.comment ? `<small class="cm">${esc(h.comment)}</small>` : ''}</div>
        ${h.score != null ? `<span class="mc big bg-${Scores.cls(h.score)}">${h.score}</span>` : '<span class="rate">Puntuar</span>'}</div>`).join('')}
      ${old.length ? `<h4 class="oldy">Años anteriores</h4>${old.map(y => { const l = all.filter(h => yearOf(h) === y), m = media(l);
        return `<div class="ycard" data-a="histYear" data-id="${y}"><div><b>${nameOf(y)}</b><small>${[plural(l.length, 'juego', 'juegos'), Hours.pending(l), m != null && 'media ' + m].filter(Boolean).join(' · ')}</small></div></div>`; }).join('')}` : ''}`
    : `<div class="empty">${ic('trophy')}<h2>Aún no hay juegos terminados</h2><p>Cuando taches un juego aparecerá aquí con la fecha. También puedes añadir los de antes con el botón de abajo.</p></div>`}</main>
    <div class="fabs"><button class="fab" data-a="histAdd">${ic('add')}Terminado</button></div>`;
}
const histShown = () => data.history.filter(h => st.year == null || h.date.slice(0, 4) === st.year);
const histPicking = () => st.screen === 'history' && (st.hsel.size > 0 || !!st.hselMode);
function histToggle(id) { st.hsel.has(id) ? st.hsel.delete(id) : st.hsel.add(id); if (!st.hsel.size) st.hselMode = false; render(); }
function histRemove(list, msg) { const ids = new Set(list.map(h => h.id)); st.hsel = new Set(); st.hselMode = false; change(msg, () => { data.history = data.history.filter(h => !ids.has(h.id)); }); }
function finishedDialog(h) {
  const isNew = !h; h = h || { title: '', date: isoToday(), score: null, comment: '', hours: '', platform: '' };
  dialog(isNew ? 'Añadir terminado' : 'Juego terminado', `
    <label class="field"><span>Nombre del juego</span><input id="hTitle" value="${esc(h.title)}" ${isNew ? 'autofocus' : ''}></label>
    <label class="field"><span>Lo terminé el…</span><input id="hDate" type="date" value="${esc(h.date)}"></label>
    <div class="three"><label class="field"><span>Tu nota</span><input id="hScore" inputmode="numeric" placeholder="0-100" value="${h.score ?? ''}"></label>
      <label class="field"><span>Horas</span><input id="hHours" value="${esc(h.hours)}"></label></div>
    ${platformField(h.platform, 'hp')}
    <label class="field"><span>Qué te pareció</span><textarea id="hComment" rows="3">${esc(h.comment)}</textarea></label>`,
    [...(isNew ? [] : [{ label: ic('trash'), cls: 'danger', fn: () => change(`«${h.title}» quitado del historial`, () => { data.history = data.history.filter(x => x.id !== h.id); }) },
      { label: '', style: 'flex:1;padding:0;pointer-events:none' }]),
     { label: 'Cancelar' }, { label: 'Guardar', cls: 'fill', fn: d => {
      const v = id => d.querySelector(id).value.trim(), s = v('#hScore') ? Scores.parseMeta(v('#hScore')) : null;
      if (!v('#hTitle')) return false;
      if (v('#hScore') && s == null) { d.querySelector('#hScore').closest('.field').classList.add('bad'); return false; }
      const n = { title: v('#hTitle'), date: v('#hDate'), score: s, hours: Hours.normalize(v('#hHours')), platform: readPlatform(d, 'hp'), comment: v('#hComment') };
      const cur = data.history.find(x => x.id === h.id);
      if (isNew) data.history.push({ id: nid(), cover: '', ...n }); else if (cur) Object.assign(cur, n);
      if (st.year != null) st.year = n.date.slice(0, 4);   // se ve en el año en el que ha quedado
      commit();
    } }], d => wirePlatform(d, 'hp'));
}

// ---------------------------------------------------------------- ¿A qué juego?
const Pick = {
  ok(j, f) {
    if (j.done || (validIso(j.release) && j.release > isoToday())) return false;
    if (f.hours) { const h = Hours.parse(j.hours); if (!h || h[0] > f.hours) return false; }
    if (f.platform && (j.platform || '').toLowerCase() !== f.platform.toLowerCase()) return false;
    if (f.score) { const s = j.meta ?? j.steam; if (s == null || s < f.score) return false; }
    return !f.owned || j.owned === 'si';
  },
  list: f => allGames().filter(o => (!f.cat || o.cat.id === f.cat) && Pick.ok(o.game, f)),
};
function pickDialog(catId) {
  const f = { cat: catId || 0, hours: 0, platform: '', score: 0, owned: false }; let seen = new Set(), cur = null;
  const plats = [...new Set(allGames().filter(o => !o.game.done && o.game.platform).map(o => o.game.platform))].sort((a, b) => (Platforms.all.indexOf(a) + 1 || 99) - (Platforms.all.indexOf(b) + 1 || 99));
  const chips = (k, opts) => `<div class="chips" data-k="${k}">${opts.map(([v, l]) => `<button class="chip ${String(f[k]) === String(v) ? 'on' : ''}" type="button" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
  dialog('¿A qué juego?', `<div id="pkOut"></div><div class="lbl">Tiempo</div>${chips('hours', [[0, 'Da igual'], [5, 'Hasta 5 h'], [10, 'Hasta 10 h'], [20, 'Hasta 20 h'], [40, 'Hasta 40 h']])}
    ${plats.length ? `<div class="lbl">Plataforma</div>${chips('platform', [['', 'Todas'], ...plats.map(p => [p, Platforms.short(p)])])}` : ''}
    <div class="lbl">Nota mínima (crítica o Steam)</div>${chips('score', [[0, 'Da igual'], [70, '70+'], [80, '80+'], [90, '90+']])}
    ${data.categories.length > 1 ? `<div class="lbl">Categoría</div>${chips('cat', [[0, 'Todas'], ...data.categories.map(c => [c.id, c.name])])}` : ''}
    <label class="check"><input type="checkbox" id="pkOwned">Solo los que ya tengo</label><div class="small" id="pkCount"></div>`,
    [{ label: 'Cerrar' }, { label: 'Ver en la lista', cls: 'pksee', fn: () => { const o = cur; if (!o) return false; closeOverlay();
        o.group.expanded = true; st.search = null; st.screen = 'cat'; st.catId = o.cat.id; st.flash = o.game.id; commit(); } },
     { label: 'Elegir', cls: 'fill', fn: d => { roll(d); return false; } }], d => {
      d.querySelectorAll('.chips[data-k]').forEach(box => box.querySelectorAll('.chip').forEach(ch => ch.onclick = () => {
        box.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === ch));
        f[box.dataset.k] = box.dataset.k === 'platform' ? ch.dataset.v : +ch.dataset.v; reset(d); }));
      d.querySelector('#pkOwned').onchange = e => { f.owned = e.target.checked; reset(d); };
      reset(d);
    });
  function reset(d) {
    cur = null; seen = new Set(); const n = Pick.list(f).length;
    d.querySelector('#pkOut').innerHTML = ''; d.querySelector('.pksee').style.display = 'none';
    const b = d.querySelector('.btn.fill'); b.textContent = 'Elegir'; b.disabled = !n;
    d.querySelector('#pkCount').textContent = n ? `${plural(n, 'juego cumple', 'juegos cumplen')} lo que pides.` : 'Ningún juego cumple todo eso. Quita algún filtro.';
  }
  function roll(d) {
    const all = Pick.list(f); let left = all.filter(o => !seen.has(o.game.id));
    if (!left.length) { seen = new Set(); left = all.filter(o => o.game.id !== cur?.game.id); if (!left.length) left = all; }
    cur = left[Math.floor(Math.random() * left.length)]; seen.add(cur.game.id); const j = cur.game;
    d.querySelector('#pkOut').innerHTML = `<div class="pick"><div class="cv">${coverImg(j)}</div><div><b>${esc(j.title)}</b><div class="small">${esc(cur.cat.name)}</div>${scoreTags(j)}${j.note ? `<div class="small">${esc(j.note)}</div>` : ''}</div></div>`;
    d.querySelector('.btn.fill').textContent = 'Otro'; d.querySelector('.pksee').style.display = ''; d.querySelector('.content').scrollTop = 0;
  }
}

// ---------------------------------------------------------------- Selección múltiple (Ctrl + clic, mantener pulsado, o el menú)
const selecting = () => st.screen === 'cat' && (st.sel.size > 0 || !!st.selMode);
function toggleSel(id) { st.sel.has(id) ? st.sel.delete(id) : st.sel.add(id); if (!st.sel.size) st.selMode = false; render(); }
function selectionBar() {
  const b = (a, i, l) => `<button class="ib" data-a="${a}" aria-label="${l}" title="${l}" ${st.sel.size ? '' : 'disabled style="opacity:.4"'}>${ic(i)}</button>`;
  return `<div class="top selbar"><button class="ib" data-a="selClear" aria-label="Quitar la selección">${ic('close')}</button>
    <div class="title"><h1 id="selCount">${st.sel.size ? plural(st.sel.size, 'marcado', 'marcados') : 'Toca los juegos'}</h1></div>
    ${b('selMove', 'folder', 'Mover a otro grupo')}${b('selColor', 'palette', 'Color')}${b('selPlatform', 'pad', 'Plataforma')}${b('selDrop', 'trash', 'Eliminar')}
    <button class="ib" data-a="selMenu" aria-label="Más acciones">${ic('more')}</button></div>`;
}
const selGames = () => allGames().filter(o => st.sel.has(o.game.id)).map(o => o.game);
function selAct(msg, fn) { const gs = selGames(); st.selMode = false; st.sel = new Set(); change(msg, () => fn(gs)); }

const ExtraActions = {
  recap(y) { openRecap(y); },
  openHistory() { st.screen = 'history'; st.year = isoToday().slice(0, 4); ExtraActions.histReset(); st.search = null; render(); scrollTo(0, 0); },
  histReset() { st.hsel = new Set(); st.hselMode = false; },
  histYear(v) { st.year = v === '*' ? null : v; ExtraActions.histReset(); render(); scrollTo(0, 0); },
  histSelClear() { ExtraActions.histReset(); render(); },
  histSelAll() { st.hsel = new Set(histShown().map(h => h.id)); render(); },
  histDel() { const l = data.history.filter(h => st.hsel.has(h.id)); if (l.length) histRemove(l, `${plural(l.length, 'juego quitado', 'juegos quitados')} del historial`); },
  histDate() {
    const ids = new Set(st.hsel), n = plural(ids.size, 'juego', 'juegos');
    dialog(`Fecha de ${n}`, `<label class="field"><span>Los terminé el…</span><input id="hdAll" type="date" value="${isoToday()}"></label>`, [{ label: 'Cancelar' }, { label: 'Aplicar', cls: 'fill', fn: d => {
      const v = d.querySelector('#hdAll').value; ExtraActions.histReset(); change(`Fecha cambiada a ${n}`, () => data.history.forEach(h => { if (ids.has(h.id)) h.date = v; })); } }]);
  },
  histMenu() {
    const l = histShown(), all = data.history, y = st.year || 'Sin fecha';
    const ask = (what, list) => confirmDlg(`¿Vaciar ${what}?`, `Se quitarán ${plural(list.length, 'juego terminado', 'juegos terminados')} con sus notas y comentarios. Tus listas de juegos no cambian. Podrás deshacerlo justo después.`,
      'Vaciar', () => histRemove(list, 'Historial vaciado'));
    sheet([...(l.length ? [{ label: 'Marcar varios', icon: 'boxOn', fn: () => { st.hselMode = true; render(); } }] : []),
      ...(st.year != null && l.length && l.length < all.length ? [{ label: `Vaciar «${y}» (${l.length})`, icon: 'sweep', danger: true, fn: () => ask(`«${y}»`, l) }] : []),
      { label: `Vaciar todo el historial (${all.length})`, icon: 'sweep', danger: true, fn: () => ask('todo el historial', all) }]);
  },
  histEdit(id) { if (histPicking()) return histToggle(+id); finishedDialog(data.history.find(h => h.id === +id)); },
  histAdd() { finishedDialog(null); },
  pickGame() { pickDialog(0); },
  selClear() { st.sel = new Set(); st.selMode = false; render(); },
  selMove() {
    const n = plural(st.sel.size, 'juego', 'juegos');
    sheet([{ header: `Mover ${n} a…` }, ...data.categories.flatMap(c => c.groups.map(g => ({ label: `${c.name} › ${g.name}`, icon: 'folder', fn: () => selAct(`${n} a «${g.name}»`, gs => {
      const ids = new Set(gs.map(j => j.id)), mv = gs.filter(j => !g.games.includes(j));
      data.categories.forEach(x => x.groups.forEach(y => { if (y !== g) y.games = y.games.filter(j => !ids.has(j.id)); })); g.games.push(...mv); }) })))]);
  },
  selColor() {
    const n = plural(st.sel.size, 'juego', 'juegos');
    dialog(`Color de ${n}`, colorPicker('-'), [{ label: 'Cancelar' }], d => d.querySelectorAll('.cdot').forEach(b => b.onclick = () => {
      closeOverlay(); selAct(b.dataset.c ? `${n}: color cambiado` : `Color quitado a ${n}`, gs => gs.forEach(j => { j.color = b.dataset.c; })); }));
  },
  selPlatform() {
    const n = plural(st.sel.size, 'juego', 'juegos');
    dialog(`Plataforma de ${n}`, platformField('', 'sp'), [{ label: 'Cancelar' }, { label: 'Aplicar', cls: 'fill', fn: d => { const p = readPlatform(d, 'sp');
      selAct(`${n}: plataforma cambiada`, gs => gs.forEach(j => { j.platform = p; })); } }], d => wirePlatform(d, 'sp'));
  },
  selDrop() { const n = plural(st.sel.size, 'juego', 'juegos'); selAct(`${n} a la papelera, en Eliminados`, dropGames); },
  selMenu() {
    const c = cat(st.catId), n = plural(st.sel.size, 'juego', 'juegos'), all = { label: 'Marcar todos', icon: 'boxOn', fn: () => { c.groups.filter(g => shown(c, g)).forEach(g => visible(c, g).forEach(j => st.sel.add(j.id))); render(); } };
    sheet(!st.sel.size ? [all] : [all,
      { label: 'Ya los tengo', icon: 'owned', fn: () => selAct(`${n}: ya los tienes`, gs => gs.forEach(j => { j.owned = 'si'; })) },
      { label: 'Por comprar', icon: 'cart', fn: () => selAct(`${n} por comprar`, gs => gs.forEach(j => { j.owned = 'no'; })) },
      ...(self.G2PHost?.available ? [{ label: 'Buscar los datos que faltan', icon: 'globe', fn: () => { const gs = selGames(); ExtraActions.selClear(); findMissing(gs); } }] : []),
      { label: 'Completados', icon: 'done', fn: () => selAct(`${n} al historial`, gs => setDone(gs, true)) }]);
  },
  autoStop() { AutoFill.stop(); toast('Búsqueda de datos parada'); },
  autoShow() { AutoFill.show(); },
};
// Ctrl + clic marca; mantener pulsado también (pantallas táctiles)
document.addEventListener('click', e => {
  const r = e.target.closest?.('.row[data-gid], .cell[data-gid]'), hi = e.target.closest?.('.hist');
  if (hi && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopImmediatePropagation(); histToggle(+hi.dataset.id); }
  else if (r && (e.ctrlKey || e.metaKey) && st.screen === 'cat') { e.preventDefault(); e.stopImmediatePropagation(); toggleSel(+r.dataset.row); }
  else if (pressDone) { pressDone = false; e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
let pressT = null, pressDone = false;
document.addEventListener('pointerdown', e => {
  pressDone = false;
  const hi = e.target.closest?.('.hist');
  if (hi && !e.button) { pressT = setTimeout(() => { pressDone = true; histToggle(+hi.dataset.id); }, 550); return; }
  const r = e.target.closest?.('.row[data-gid], .cell[data-gid]'); if (!r || e.button || st.screen !== 'cat') return;
  pressT = setTimeout(() => { pressDone = true; toggleSel(+r.dataset.row); }, 550);
}, true);
['pointerup', 'pointercancel', 'scroll'].forEach(t => document.addEventListener(t, () => clearTimeout(pressT), true));
document.addEventListener('pointermove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 4) clearTimeout(pressT); }, true);
