/* Games2Play — buscar datos solo (HowLongToBeat, Metacritic y Steam). Solo en el programa de Windows, que abre las webs
   en una ventana aparte y ejecuta en ellas leer-datos.js y primer-resultado.js. Misma lógica que AutoFill.kt del móvil:
   va de uno en uno, entra en el primer resultado y solo rellena lo que está vacío. Si una web pide comprobar que eres
   humano no se la salta: ese juego queda como «no encontrado». */
'use strict';
const SITES = {
  hltb: { label: 'HowLongToBeat', url: t => `https://howlongtobeat.com/?q=${encodeURIComponent(t)}` },
  metacritic: { label: 'Metacritic', url: t => `https://www.metacritic.com/search/${encodeURIComponent(t)}/?category=13` },
  steam: { label: 'Steam', url: t => `https://store.steampowered.com/search/?term=${encodeURIComponent(t)}&category1=998` },
};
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
const AutoFill = {
  T: { poll: 500, results: 15000, data: 12000, extra: 3000, pause: 700 },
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
    await G2PHost.ask('autoLoad', { url: SITES[site].url(title) });
    for (let w = 0; w < T.results; w += T.poll) { await this.wait(T.poll); href = await this.ev('first'); if (href) break; }
    if (!href) return null;
    if (href !== 'here') { await this.wait(T.pause); await G2PHost.ask('autoLoad', { url: href }); }
    for (let w = T.poll; w <= T.data; w += T.poll) {
      await this.wait(T.poll);
      let o = null; try { o = JSON.parse(await this.ev('data')); } catch { }
      if (!o || o.page !== 'game') continue;
      const r = WebData.parse(o); if (!this.wanted(site, r)) continue;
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
        const title = j.title, bad = [];
        for (const site of this.sitesFor(j)) {
          if (this.queue[0] !== id) break;
          this.title = title; this.site = site; this.bar();
          let r = null; try { r = await this.read(site, title); } catch { }
          if (this.queue[0] !== id) break;
          if (!r) bad.push(`${SITES[site].label}: no encontrado`);
          else { this.fill(id, site, r); if (r.name && !WebData.sameName(r.name, title)) bad.push(`${SITES[site].label}: cogió «${r.name}»`); }
          await this.wait(this.T.pause);
        }
        if (this.queue[0] !== id) continue;
        this.reports.push({ title, bad });
      }
      this.queue.shift(); this.done++; this.save(); this.bar();
    }
    this.running = false; this.shown = false; this.title = this.site = null; this.bar(); G2PHost.ask('autoEnd'); render();
    const rep = this.reports, look = rep.filter(r => r.bad.length); this.reports = [];
    if (!rep.length) return;
    if (!look.length || $('#overlay').className) return toast(`Datos buscados: ${plural(rep.length, 'juego', 'juegos')}` + (look.length ? ` (${look.length} por revisar)` : ''));
    dialog('Datos buscados', `<p class="small">${plural(rep.length, 'juego', 'juegos')}: ${rep.length - look.length} sin problemas. Revisa estos:</p>` +
      look.map(r => `<p><b>${esc(r.title)}</b><br><span class="small">${r.bad.map(esc).join('<br>')}</span></p>`).join(''), [{ label: 'Entendido', cls: 'fill' }]);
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
  return [{ label: 'Buscar los datos que faltan', icon: 'globe', fn: () => findMissing(groups.flatMap(g => g.games)) },
    ...(onlyFind ? [] : [{ label: 'Buscar datos al añadir', icon: settings.autoData ? 'boxOn' : 'boxOff', fn: () => { settings.autoData = !settings.autoData; saveSettings();
      toast(settings.autoData ? 'Al añadir juegos se buscarán sus datos' : 'Ya no se buscarán datos al añadir'); } }])];
}
