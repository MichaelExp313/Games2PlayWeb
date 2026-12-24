/* Games2Play — combinar listas entre dispositivos.
   La misma lógica existe en la app Android (Sync.kt). Si cambias algo aquí, cámbialo también allí:
   las pruebas de los dos lados usan los mismos casos (sync-cases.json).

   merge3(base, local, remote):
     base   = lo último que este dispositivo sincronizó
     local  = lo que hay ahora en este dispositivo
     remote = lo que hay ahora en Drive
   Regla: lo que cambió un lado se respeta; si los dos cambiaron lo mismo, gana el local.
   Borrar algo en un lado y modificarlo en el otro → se queda (nunca se pierde una edición).
   «expanded» (grupo abierto/cerrado) es de cada dispositivo y no se sincroniza. */
(function (root) {
  'use strict';
  const GAME_F = ['title', 'hours', 'done', 'meta', 'user', 'steam', 'platform', 'cover', 'link', 'color', 'note', 'release', 'owned', 'dropped'];
  const HIST_F = ['title', 'date', 'score', 'comment', 'hours', 'platform', 'cover'];

  function simplify(s) {
    return String(s || '').normalize('NFD').replace(/\p{Mn}+/gu, '').toLowerCase().trim();
  }
  const norm = v => (v === undefined ? null : v);

  function flatten(d) {
    const cats = new Map(), groups = new Map(), games = new Map();
    const catOrder = [], groupOrder = new Map(), gameOrder = new Map();
    if (d) d.categories.forEach(c => {
      cats.set(c.id, { name: c.name, sort: Number(c.sort) || 0 }); catOrder.push(c.id); groupOrder.set(c.id, []);
      c.groups.forEach(g => {
        groups.set(g.id, { name: g.name, expanded: g.expanded !== false, parent: c.id }); groupOrder.get(c.id).push(g.id); gameOrder.set(g.id, []);
        g.games.forEach(j => {
          const o = { parent: g.id }; GAME_F.forEach(f => { o[f] = norm(j[f]); });
          o.hours = o.hours || ''; o.platform = o.platform || ''; o.cover = o.cover || ''; o.link = o.link || ''; ['color', 'note', 'release', 'owned'].forEach(f => { o[f] = o[f] || ''; }); o.done = !!o.done; o.dropped = !!o.dropped; o.title = o.title || '';
          games.set(j.id, o); gameOrder.get(g.id).push(j.id);
        });
      });
    });
    return { cats, groups, games, catOrder, groupOrder, gameOrder };
  }

  const same = (a, b, fields) => fields.every(f => norm(a[f]) === norm(b[f]));

  /** Combina las entidades de un nivel. fields = campos que se sincronizan (incluye parent). */
  function mergeLevel(B, L, R, fields, localOnly, onCollision) {
    const out = new Map();
    const ids = new Set([...L.keys(), ...R.keys(), ...B.keys()]);
    ids.forEach(id => {
      const b = B.get(id), l = L.get(id), r = R.get(id);
      if (l && r) {
        if (!b) {
          if (!same(l, r, fields) && onCollision) onCollision(id, r);
          out.set(id, { ...l }); return;
        }
        const o = {};
        fields.forEach(f => { o[f] = norm(l[f]) !== norm(b[f]) ? l[f] : r[f]; });
        localOnly.forEach(f => { o[f] = l[f]; });
        out.set(id, o);
      } else if (l) {
        if (!b || !same(l, b, fields)) out.set(id, { ...l });           // nuevo aquí, o editado aquí y borrado allí
      } else if (r) {
        if (!b || !same(r, b, fields)) out.set(id, { ...r });           // nuevo allí, o editado allí y borrado aquí
      }
    });
    return out;
  }

  /** Orden de los hijos de un padre: si aquí no se reordenó nada, manda el orden remoto. */
  function mergeOrder(bo, lo, ro, keep) {
    bo = (bo || []).filter(keep); lo = (lo || []).filter(keep); ro = (ro || []).filter(keep);
    // Solo cuenta como «reordenado aquí» si cambió el orden relativo de lo que ya había
    const localMoved = lo.filter(x => bo.includes(x)).join() !== bo.filter(x => lo.includes(x)).join();
    const [main, other] = localMoved ? [lo, ro] : [ro, lo];
    const res = [...main];
    other.forEach((id, i) => {
      if (res.includes(id)) return;
      // Se coloca delante del siguiente que ya está; si no hay ninguno detrás, al final
      let at = res.length;
      for (let k = i + 1; k < other.length; k++) { const p = res.indexOf(other[k]); if (p >= 0) { at = p; break; } }
      res.splice(at, 0, id);
    });
    return res;
  }

  function maxId(d) {
    let m = 0;
    d.categories.forEach(c => { m = Math.max(m, c.id); c.groups.forEach(g => { m = Math.max(m, g.id); g.games.forEach(j => { m = Math.max(m, j.id); }); }); });
    return m;
  }

  function merge3(base, local, remote) {
    const B = flatten(base), L = flatten(local), R = flatten(remote);
    let next = Math.max(local.nextId || 1, remote.nextId || 1, (base && base.nextId) || 1, maxId(local) + 1, maxId(remote) + 1);
    const extraGames = [];   // mismo id creado en los dos lados con distinto contenido: se quedan los dos
    const cats = mergeLevel(B.cats, L.cats, R.cats, ['name', 'sort'], [], null);
    const groups = mergeLevel(B.groups, L.groups, R.groups, ['name', 'parent'], ['expanded'], null);
    const games = mergeLevel(B.games, L.games, R.games, GAME_F.concat('parent'), [], (id, r) => extraGames.push([next++, { ...r }, id]));
    extraGames.forEach(([nid, g]) => games.set(nid, g));
    games.forEach(g => { if (!g.done) g.dropped = false; });

    // Un juego que se queda necesita su grupo, y un grupo su categoría (se recuperan si un lado los borró)
    const rescue = (map, id, ...srcs) => { for (const s of srcs) if (s.has(id)) { map.set(id, { ...s.get(id) }); return true; } return false; };
    games.forEach((g, id) => { if (!groups.has(g.parent) && !rescue(groups, g.parent, L.groups, R.groups)) games.delete(id); });
    groups.forEach((g, id) => { if (!cats.has(g.parent) && !rescue(cats, g.parent, L.cats, R.cats)) groups.delete(id); });
    groups.forEach(g => { if (g.expanded === undefined) g.expanded = true; });

    // Historial de terminados: juego a juego, campo a campo
    const H = d => new Map(((d && d.history) || []).map(h => { const o = {}; HIST_F.forEach(f => { o[f] = h[f] ?? (f === 'score' ? null : ''); }); return [h.id, o]; }));
    const history = [...mergeLevel(H(base), H(local), H(remote), HIST_F, [], null)].map(([id, h]) => ({ id, ...h })).sort((a, b) => a.id - b.id);

    const catIds = mergeOrder(B.catOrder, L.catOrder, R.catOrder, id => cats.has(id));
    const categories = catIds.map(cid => {
      const c = cats.get(cid);
      const gids = mergeOrder(B.groupOrder.get(cid), L.groupOrder.get(cid), R.groupOrder.get(cid), id => groups.has(id) && groups.get(id).parent === cid);
      groups.forEach((g, id) => { if (g.parent === cid && !gids.includes(id)) gids.push(id); });
      return {
        id: cid, name: c.name, sort: c.sort, groups: gids.map(gid => {
          const g = groups.get(gid);
          const jids = mergeOrder(B.gameOrder.get(gid), L.gameOrder.get(gid), R.gameOrder.get(gid), id => games.has(id) && games.get(id).parent === gid);
          games.forEach((j, id) => { if (j.parent === gid && !jids.includes(id)) jids.push(id); });
          return { id: gid, name: g.name, expanded: g.expanded, games: jids.map(id => { const j = games.get(id); const o = { id }; GAME_F.forEach(f => { o[f] = j[f]; }); return o; }) };
        }),
      };
    });
    const out = { categories, nextId: next, history };
    out.nextId = Math.max(out.nextId, maxId(out) + 1);
    return out;
  }

  /** Primera vez que este dispositivo se une (sin base): parte de lo de Drive y añade lo que falte de aquí por nombre. */
  function mergeByName(local, remote) {
    const out = JSON.parse(JSON.stringify(remote));
    let next = Math.max(local.nextId || 1, remote.nextId || 1, maxId(local) + 1, maxId(remote) + 1);
    const used = new Set(); flatten(out).cats.forEach((_, k) => used.add(k));
    const f = flatten(out); f.groups.forEach((_, k) => used.add(k)); f.games.forEach((_, k) => used.add(k));
    const id = old => (used.has(old) ? next++ : (used.add(old), old));
    local.categories.forEach(lc => {
      let c = out.categories.find(x => simplify(x.name) === simplify(lc.name));
      if (!c) { c = { id: id(lc.id), name: lc.name, sort: lc.sort || 0, groups: [] }; out.categories.push(c); }
      lc.groups.forEach(lg => {
        let g = c.groups.find(x => simplify(x.name) === simplify(lg.name));
        if (!g) { g = { id: id(lg.id), name: lg.name, expanded: lg.expanded !== false, games: [] }; c.groups.push(g); }
        const have = new Set(g.games.map(j => simplify(j.title)));
        lg.games.forEach(j => { if (have.has(simplify(j.title))) return; have.add(simplify(j.title)); g.games.push({ ...j, id: id(j.id) }); });
      });
    });
    const key = h => simplify(h.title) + (h.date || '');
    const haveH = new Set((remote.history || []).map(key)), idsH = new Set((remote.history || []).map(h => h.id));
    out.history = (out.history || []).concat((local.history || []).filter(h => !haveH.has(key(h)) && haveH.add(key(h)))
      .map(h => { const nid = idsH.has(h.id) ? next++ : h.id; idsH.add(nid); return { ...h, id: nid }; })).sort((a, b) => a.id - b.id);
    out.nextId = Math.max(next, maxId(out) + 1);
    return out;
  }

  /** Texto para comparar dos versiones sin contar qué grupos están abiertos. */
  function fingerprint(d) {
    if (!d) return '';
    return JSON.stringify(d.categories.map(c => [c.id, c.name, Number(c.sort) || 0, c.groups.map(g => [g.id, g.name,
      g.games.map(j => [j.id, j.title || '', j.hours || '', !!j.done, norm(j.meta), norm(j.user), norm(j.steam), j.platform || '', j.cover || '', j.link || '', j.color || '', j.note || '', j.release || '', j.owned || '', !!j.dropped])])]))
      + JSON.stringify([...(d.history || [])].sort((a, b) => a.id - b.id).map(h => [h.id, ...HIST_F.map(f => h[f] ?? (f === 'score' ? null : ''))]));
  }

  /** Id que no choca con los de otro dispositivo: milisegundos·100 + azar. */
  function newId(d) {
    const t = Date.now() * 100 + Math.floor(Math.random() * 100);
    if (!(d.nextId > t)) d.nextId = t;
    return d.nextId++;
  }

  /** ¿Lo escribió una versión de la app anterior al historial y las notas? */
  const isOld = root => (Number(root && root.version) || 1) < 3;
  /** Si lo de Drive es de una versión vieja, recupera de lo último sincronizado aquí lo que ella no conoce. */
  function repairOld(d, base, version = 1) {
    if (!base) return d;
    const games = x => new Map(x.categories.flatMap(c => c.groups.flatMap(g => g.games.map(j => [j.id, j]))));
    const old = games(base), now = games(d);
    now.forEach((j, id) => { j.dropped = !!(j.done && old.get(id)?.dropped); });
    if (version >= 2) return d;   // la 1.33 y la 1.34 solo desconocen los eliminados
    const kept = (base.history || []).filter(h => !(old.get(h.id)?.done && now.get(h.id) && !now.get(h.id).done)), ids = new Set(kept.map(h => h.id));
    d.history = kept.concat((d.history || []).filter(h => !ids.has(h.id) && !old.get(h.id)?.dropped));
    now.forEach((j, id) => { const o = old.get(id); if (o) { j.note = o.note || ''; j.release = o.release || ''; j.owned = o.owned || ''; } });
    return d;
  }

  const api = { isOld, repairOld, merge3, mergeByName, fingerprint, newId, simplify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.G2PMerge = api;
})(typeof self !== 'undefined' ? self : this);
