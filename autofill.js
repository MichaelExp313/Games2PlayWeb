/* Games2Play — buscar datos solo (HowLongToBeat, Metacritic y Steam). Solo en el programa de Windows, que abre las webs
   en una ventana aparte y ejecuta en ellas leer-datos.js y primer-resultado.js. Misma lógica que AutoFill.kt del móvil:
   va de uno en uno, entra en el resultado que se llama como el juego y solo rellena lo que está vacío. Si una web pide comprobar que eres
   humano no se la salta: ese juego queda como «no encontrado». */
'use strict';
const SITES = {
  hltb: { label: 'HowLongToBeat', url: t => `https://howlongtobeat.com/?q=${encodeURIComponent(t)}` },
  metacritic: { label: 'Metacritic', url: t => `https://www.metacritic.com/search/${encodeURIComponent(t)}/?category=13` },
  steam: { label: 'Steam', url: t => `https://store.steampowered.com/search/?term=${encodeURIComponent(t)}&category1=998` },
};
const noColon = t => t.replace(/\s*[:：]\s*/g, ' ').trim();
const WebData = {
  /** Igual que WebReader.parse de Android. */
  parse(o) {
    const d = k => (typeof o[k] === 'number' && o[k] > 0 ? o[k] : null), half = v => Math.round(v * 2) / 2;
    const range = (a, b) => (b != null && half(b) > half(a) ? `${Hours.fmt(half(a))}-${Hours.fmt(half(b))}` : Hours.fmt(half(a)));
    const main = d('main'), plus = d('plus'), comp = d('comp');
    const rel = String(o.release || '').slice(0, 10), cover = String(o.cover || '').trim(), link = /^https:\/\/(www\.)?howlongtobeat\.com\/game\/(\d+)/.exec(o.url || '');
    const m = d('meta'), u = d('user'), s = d('steam');
    return { name: String(o.name || o.title || '').trim(),
      hours: main != null && plus != null ? range(main, plus) : main != null ? range(main, comp) : plus != null ? range(plus, comp) : comp != null ? Hours.fmt(half(comp)) : null,
      meta: m != null && m <= 100 ? Math.trunc(m) : null, user: u != null && u <= 10 ? u : null, steam: s != null && s <= 100 ? Math.trunc(s) : null,
      cover: cover.startsWith('https://') && cover.length < 600 ? cover : null, link: link ? 'https://howlongtobeat.com/game/' + link[2] : null,
      release: validIso(rel) && rel > '1971' && !rel.endsWith('-12-31') ? rel : null };
  },
  sameName(a, b) {
    const n = s => simplify(s).replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/^the /, '')
      .replace(/ (game of the year|goty|deluxe|definitive|complete|remastered|standard)( edition)?$/, '').trim();
    return n(a) === n(b);
  },
};
/** Elige el resultado que de verdad es el juego (Match.kt en Android): las webs enseñan los populares mientras cargan la búsqueda. */
const Match = {
  MIN: 0.6, stop: new Set(['the', 'of', 'a', 'an', 'and', 'el', 'la', 'los', 'las', 'de', 'del', 'y']),
  roman: { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10', xi: '11', xii: '12', xiii: '13', xiv: '14', xv: '15', xvi: '16' },
  raw: s => simplify(s).replace(/\([^)]*\)/g, ' ').replace(/['’`´]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean),
  words(s) { const w = this.raw(s).map(x => (Object.hasOwn(this.roman, x) ? this.roman[x] : x)), f = w.filter(x => !this.stop.has(x)); return f.length ? f : w; },
  num: w => /^\d{1,3}$/.test(w),
  lev(a, b) {
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(c[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  },
  same(a, b) {
    if (a === b) return true; if (/\d/.test(a + b)) return false; const m = Math.min(a.length, b.length);
    return (m >= 4 && (a.startsWith(b) || b.startsWith(a))) || (m >= 5 && this.lev(a, b) <= (m >= 8 ? 2 : 1));
  },
  exact(t, n) { return this.words(t).join('') === this.words(n).join('') || WebData.sameName(t, n); },
  /** Mismo nombre escrito de otra forma: se puede cambiar solo por el de la web (sin perder «(PC)» ni confundir «X» con «10»). */
  sameWritten(t, n) {
    return this.words(t).join('') === this.words(n).join('') && !(t.includes('(') && !n.includes('(')) && this.raw(t).includes('x') === this.raw(n).includes('x');
  },
  both: n => (n.includes('(') ? [n, n.replace(/[()]/g, ' ')] : [n]),
  extra(q, n) { return n.some(w => this.num(w) && !q.includes(w)); },
  score(t, name) { return Math.max(...this.both(name).map(x => this.score1(t, x))); },
  score1(t, name) {
    if (this.exact(t, name)) return 1;
    const q = this.words(t), n = this.words(name); if (!q.length || !n.length) return 0;
    if (q.some(w => this.num(w) && !n.includes(w))) return 0;
    const sq = q.join(''); if (sq.length >= 5 && n.join('').includes(sq)) return 1;
    const ini = this.raw(name).filter(w => !/^\d/.test(w)).map(w => w[0]).join('');
    const hits = q.filter(w => n.some(x => this.same(w, x)) || (w.length >= 3 && /^\p{L}+$/u.test(w) && ini.includes(w)));
    if (q.some(w => !this.num(w)) && !hits.some(w => !this.num(w))) return 0;
    const s = hits.length / q.length; return s < 1 && this.extra(q, n) ? 0 : s;
  },
  /** hits = [[dirección, nombre, otro nombre…]…] → { url, exact } o null si ninguno se parece. */
  choose(t, hits) {
    let best = null;
    hits.forEach(([url, ...names]) => {
      const exact = names.some(n => this.both(n).some(x => this.exact(t, x))); let s = Math.max(0, ...names.map(n => this.score(t, n))); if (s < this.MIN) return;
      if (!exact && names.every(n => this.extra(this.words(t), this.words(n)))) s -= 0.01;
      if (!best || (exact && !best.exact) || (exact === best.exact && s > best.s)) best = { url, exact, s };
    });
    return best && { url: best.url, exact: best.exact };
  },
};
/** Juegos distintos con la misma ficha o carátula: a alguno se le pusieron los datos de otro (Mixed en Android). */
const Mixed = {
  related(a, b) { const x = new Set(Match.words(a).filter(w => w.length > 2)); return Match.exact(a, b) || Match.words(b).some(w => x.has(w)); },
  sets() {
    const all = allGames().map(o => o.game).filter(j => !j.done), out = [];
    ['link', 'cover'].forEach(k => { const m = new Map(); all.forEach(j => { if (j[k]) m.set(j[k], [...(m.get(j[k]) || []), j]); }); out.push(...m.values()); });
    return out.filter(g => g.some(a => g.some(b => !this.related(a.title, b.title))));
  },
  find() { return new Set(this.sets().flat().map(j => j.id)); },
  clean(only) {
    const todo = [];
    this.sets().forEach(g => {
      const rep = f => { const c = {}; g.forEach(j => { c[f(j)] = (c[f(j)] || 0) + 1; }); return j => c[f(j)] > 1; };
      const h = rep(j => j.hours), r = rep(j => j.release), s = rep(j => [j.meta, j.user, j.steam].join());
      g.filter(j => only.has(j.id)).forEach(j => todo.push([j, h(j), r(j), s(j)]));
    });
    todo.forEach(([j, h, r, s]) => { j.cover = j.link = ''; if (h) j.hours = ''; if (r) j.release = ''; if (s) j.meta = j.user = j.steam = null; });
  },
};
const AutoFill = {
  T: { poll: 500, results: 20000, patience: 3000, data: 12000, extra: 3000, pause: 700 },
  queue: [], done: 0, title: null, site: null, reports: [], running: false, shown: false,
  sitesFor: j => [(!j.hours || !j.cover) && 'hltb', (j.meta == null || j.user == null) && 'metacritic', j.steam == null && 'steam'].filter(Boolean),
  save() { ls.set('g2p-cola', this.queue.join(',')); },
  start() {
    if (!self.G2PHost?.available) return;
    this.queue = (ls.get('g2p-cola') || '').split(',').map(Number).filter(Boolean);
    if (this.queue.length) this.run();
  },
  enqueue(ids) {
    if (!self.G2PHost?.available) return;
    if (!this.running) { this.done = 0; this.reports = []; }
    ids.forEach(i => { if (!this.queue.includes(i)) this.queue.push(i); });
    this.save(); this.bar(); this.run();
  },
  stop() { this.queue = []; this.save(); this.bar(); },
  show() { this.shown = !this.shown; G2PHost.ask('autoShow', { on: this.shown }); this.bar(); },
  bar() {
    let b = document.getElementById('autobar');
    if (!this.queue.length) { b && b.remove(); document.body.classList.remove('autoon'); return; }
    if (!b) { b = document.createElement('div'); b.id = 'autobar'; document.body.appendChild(b); document.body.classList.add('autoon'); }
    b.innerHTML = `<span class="spin"></span><div class="abt"><b>${this.title ? 'Buscando datos: ' + esc(this.title) : 'Buscando datos…'}</b>
      <small>${this.site ? SITES[this.site].label + ' · ' : ''}${this.done + 1} de ${this.done + this.queue.length}</small></div>
      <button class="btn" id="abShow">${this.shown ? 'Ocultar' : 'Ver'}</button><button class="btn" id="abStop">Parar</button>`;
    b.querySelector('#abShow').onclick = () => this.show(); b.querySelector('#abStop').onclick = () => ExtraActions.autoStop();
  },
  wait: ms => new Promise(r => setTimeout(r, ms)),
  async ev(which) { const r = await G2PHost.ask('autoEval', { which }); return r.ok ? r.data : null; },
  wanted: (site, r) => site === 'hltb' ? r.hours != null || r.cover != null : site === 'metacritic' ? r.meta != null || r.user != null : r.steam != null,
  complete: (site, r) => site === 'hltb' ? r.hours != null && r.cover != null : site === 'metacritic' ? r.meta != null && r.user != null : true,
  async read(site, title) {
    const T = this.T; let href = null, best = null, first = -1;
    // HowLongToBeat pone «:» antes del subtítulo y con él Metacritic y Steam a veces no lo encuentran: se prueba también sin ellos
    const plain = noColon(title), qs = site === 'hltb' || !plain || plain === title.trim() ? [title] : [title, plain];
    for (let i = 0; i < qs.length && !href; i++) {
    if (i) await this.wait(T.pause);
    await G2PHost.ask('autoLoad', { url: SITES[site].url(qs[i]) });
    let last = null, since = 0;
    for (let w = T.poll; w <= (i < qs.length - 1 ? T.results / 2 : T.results); w += T.poll) {
      await this.wait(T.poll); const raw = await this.ev('first'); if (raw === 'here') { href = raw; break; }
      let hits = []; try { hits = JSON.parse(raw) || []; } catch { }
      const c = Match.choose(title, hits); if (!c) { last = null; continue; }
      if (c.url !== last) { last = c.url; since = w; }
      if (c.exact || w - since >= T.patience) { href = c.url; break; }   // si solo se parece, espera por si aún faltan resultados
    }
    href = href || last;
    }
    if (!href) return null;
    if (href !== 'here') { await this.wait(T.pause); await G2PHost.ask('autoLoad', { url: href }); }
    for (let w = T.poll; w <= T.data; w += T.poll) {
      await this.wait(T.poll);
      let o = null; try { o = JSON.parse(await this.ev('data')); } catch { }
      if (!o || o.page !== 'game') continue;
      const r = WebData.parse(o); if (!this.wanted(site, r) || (r.name && Match.score(title, r.name) < Match.MIN)) continue;
      best = r; if (first < 0) first = w;
      if (this.complete(site, r) || w - first >= T.extra) break;
    }
    return best;
  },
  fill(id, site, r) {
    const j = findGame(id)?.game; if (!j) return;
    if (site === 'hltb') { if (!j.hours && r.hours) j.hours = r.hours; j.cover ||= r.cover || ''; j.link ||= r.link || ''; j.release ||= r.release || ''; }
    if (site === 'metacritic') { j.meta ??= r.meta; j.user ??= r.user; }
    if (site === 'steam') j.steam ??= r.steam;
    save();
    // No se repinta mientras hay una ventana abierta o se está escribiendo
    if (!$('#overlay').className && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) render();
  },
  async run() {
    if (this.running) return; this.running = true;
    while (this.queue.length) {
      const id = this.queue[0], j = findGame(id)?.game;
      if (j && !j.done) {
        const title = j.title, bad = []; let suggested = null, renamed = false;
        for (const site of this.sitesFor(j)) {
          if (this.queue[0] !== id) break;
          this.title = title; this.site = site; this.bar();
          let r = null; try { r = await this.read(site, title); } catch { }
          if (this.queue[0] !== id) break;
          if (!r) bad.push(`${SITES[site].label}: no encontrado`);
          else {
            const g = findGame(id)?.game, name = (r.name || '').trim();
            if (g && site === 'hltb' && settings.hltbNames !== false && name && name !== g.title) {
              if (Match.sameWritten(g.title, name)) { g.title = name; renamed = true; } else suggested = name;
            }
            this.fill(id, site, r); if (!(site === 'hltb' && suggested) && r.name && !WebData.sameName(r.name, title)) bad.push(`${SITES[site].label}: cogió «${r.name}»`); }
          await this.wait(this.T.pause);
        }
        if (this.queue[0] !== id) continue;
        this.reports.push({ id, title: findGame(id)?.game.title || title, bad, suggested, renamed });
      }
      this.queue.shift(); this.done++; this.save(); this.bar();
    }
    this.running = false; this.shown = false; this.title = this.site = null; this.bar(); G2PHost.ask('autoEnd'); render();
    const rep = this.reports, look = rep.filter(r => r.bad.length || r.suggested), ren = rep.filter(r => r.renamed).length; this.reports = [];
    if (!rep.length) return;
    if (!look.length) return toast(`Datos buscados: ${plural(rep.length, 'juego', 'juegos')}` + (ren ? ` (${plural(ren, 'nombre cambiado', 'nombres cambiados')})` : ''));
    while ($('#overlay').className) await this.wait(300);   // no se pisa la ventana que esté abierta
    const sug = look.filter(r => r.suggested);
    const put = (d, l) => { l.forEach(r => { const g = findGame(r.id)?.game; if (g) g.title = r.suggested; r.fixed = true;
        d.querySelector(`[data-sug="${r.id}"]`).textContent = '✓ Nombre cambiado'; d.querySelector(`[data-tit="${r.id}"]`).textContent = r.suggested; }); commit(); };
    dialog('Datos buscados', `<p class="small">${plural(rep.length, 'juego', 'juegos')}: ${rep.length - look.length} sin problemas. Revisa estos:</p>` +
      look.map(r => `<p><b data-tit="${r.id}">${esc(r.title)}</b><br><span class="small">${r.suggested ? `<span data-sug="${r.id}">En HowLongToBeat: «${esc(r.suggested)}» <button class="btn" type="button">Cambiar</button></span>${r.bad.length ? '<br>' : ''}` : ''}${r.bad.map(esc).join('<br>')}</span></p>`).join(''),
      [...(sug.length > 1 ? [{ label: 'Cambiar todos los nombres', fn: d => { put(d, sug.filter(r => !r.fixed)); return false; } }] : []), { label: 'Entendido', cls: 'fill' }],
      d => sug.forEach(r => { d.querySelector(`[data-sug="${r.id}"] button`).onclick = () => put(d, [r]); }));
  },
};
/** Juegos recién añadidos aquí. */
function gamesAdded(ids) { if (settings.autoData && ids.length) AutoFill.enqueue(ids); }
function findMissing(games) {
  const ids = games.filter(j => !j.done && AutoFill.sitesFor(j).length).map(j => j.id);
  if (!ids.length) return toast('No falta ningún dato: todos tienen horas, notas y carátula');
  AutoFill.enqueue(ids); toast(`Buscando datos de ${plural(ids.length, 'juego', 'juegos')}`);
}
/** Opciones de menú para buscar datos (solo en Windows). */
function autoMenu(groups, onlyFind) {
  if (!self.G2PHost?.available) return [];
  const ids = new Set(groups.flatMap(g => g.games).map(j => j.id)), bad = new Set(onlyFind ? [] : [...Mixed.find()].filter(id => ids.has(id)));
  return [...(bad.size ? [{ label: `Corregir datos equivocados (${bad.size})`, icon: 'globe', fn: () => { change(`Corrigiendo ${plural(bad.size, 'juego', 'juegos')} con datos de otro`, () => Mixed.clean(bad)); AutoFill.enqueue([...bad]); } }] : []),
    { label: 'Buscar los datos que faltan', icon: 'globe', fn: () => findMissing(groups.flatMap(g => g.games)) },
    ...(onlyFind ? [] : [{ label: 'Buscar datos al añadir', icon: settings.autoData ? 'boxOn' : 'boxOff', fn: () => { settings.autoData = !settings.autoData; saveSettings();
      toast(settings.autoData ? 'Al añadir juegos se buscarán sus datos' : 'Ya no se buscarán datos al añadir'); } },
      { label: 'Poner el nombre de HowLongToBeat', icon: settings.hltbNames !== false ? 'boxOn' : 'boxOff', fn: () => { settings.hltbNames = settings.hltbNames === false; saveSettings();
        toast(settings.hltbNames ? 'Al buscar datos se pondrá el nombre que tiene en HowLongToBeat' : 'Al buscar datos no se cambiarán los nombres'); } }])];
}
