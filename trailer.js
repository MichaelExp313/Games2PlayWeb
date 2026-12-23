/* Games2Play — tráiler en YouTube (misma lógica que Trailer.kt de la app Android).
   El programa de Windows descarga la página de resultados (orden «trailerPage») y aquí se elige el vídeo.
   En el navegador normal (iPhone) no se puede descargar esa página: se abre la búsqueda de YouTube. */
(function (root) {
  'use strict';
  const ROMAN = { ii: '2', iii: '3', iv: '4', v: '5', vi: '6', vii: '7', viii: '8', ix: '9', x: '10' };
  const NOT_GAME = new Set(['movie', 'film', 'cinemas', 'cinema', 'pelicula', 'netflix', 'series', 'season', 'episode', 'song', 'lyrics',
    'fan', 'fanmade', 'reaction', 'reacts', 'review', 'analysis', 'reacciono', 'reaccion', 'reaccionando', 'analisis']);
  const SPANISH = new Set(['espanol', 'castellano', 'lanzamiento', 'anuncio', 'actualizacion', 'oficial', 'doblado', 'subtitulado',
    'subtitulos', 'presentacion', 'estreno', 'jugabilidad', 'historia', 'personajes']);
  const STOP = new Set(['the', 'of', 'a', 'and', 'el', 'la', 'de']);
  const simplify = s => String(s || '').normalize('NFD').replace(/\p{Mn}+/gu, '').toLowerCase().trim();
  const words = s => simplify(s).replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(Boolean).map(w => ROMAN[w] || w);

  const searchUrl = t => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(t + ' game trailer').replace(/%20/g, '+');
  /** Primero se busca en español. */
  const searchUrlEs = t => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(t + ' tráiler español').replace(/%20/g, '+');
  const isSpanish = v => /tr[áÁ]iler/i.test(v.title) || words(v.title).some(w => SPANISH.has(w));
  const watchUrl = id => 'https://www.youtube.com/watch?v=' + id;

  function views(t) {
    const m = /([0-9][0-9.,]*)\s*([KMB])?/i.exec(t || ''); if (!m) return 0;
    const mult = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] || '').toUpperCase()] || 1;
    const n = mult > 1 ? parseFloat(m[1].replace(',', '.')) : parseFloat(m[1].replace(/[.,]/g, ''));
    return Math.floor((n || 0) * mult);
  }
  function ageDays(t) {
    const m = /(\d+)\s*(years?|yrs?|y|months?|mo|weeks?|wks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\b/i.exec(t || '');
    if (!m) return null;
    const n = +m[1], u = m[2].toLowerCase();
    return u[0] === 'y' ? n * 365 : u.startsWith('mo') ? n * 30 : u[0] === 'w' ? n * 7 : u[0] === 'd' ? n : 0;
  }
  function seconds(t) {
    if (!t) return null; const p = t.split(':').map(x => parseInt(x, 10));
    return p.some(isNaN) ? null : p.reduce((a, x) => a * 60 + x, 0);
  }
  const text = o => !o ? '' : o.simpleText || (o.runs || []).map(r => r.text).join('');

  /** Vídeos de la página (o del JSON «ytInitialData» que manda el programa de Windows). */
  function parse(src) {
    let data = src;
    if (typeof src === 'string') {
      const i = src.indexOf('ytInitialData = ');
      let t = i >= 0 ? src.slice(i + 'ytInitialData = '.length) : src;
      const j = t.indexOf(';</script>'); if (j >= 0) t = t.slice(0, j);
      try { data = JSON.parse(t); } catch { return []; }
    }
    const out = [], seen = new Set();
    (function walk(o) {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      const v = o.videoRenderer;
      if (v && v.videoId && !seen.has(v.videoId)) {
        seen.add(v.videoId);
        out.push({ id: v.videoId, title: text(v.title), views: views(text(v.viewCountText)), ageDays: ageDays(text(v.publishedTimeText)), seconds: seconds(text(v.lengthText)) });
      }
      for (const k in o) walk(o[k]);
    })(data);
    return out;
  }

  function isTrailerOf(v, game) {
    const vw = words(v.title), tw = new Set(vw), all = words(game), gw = all.filter(w => !STOP.has(w));
    if (!(tw.has('trailer') || tw.has('teaser')) || !gw.length || !gw.every(w => tw.has(w))) return false;
    if ([...tw].some(w => NOT_GAME.has(w)) || (v.seconds != null && v.seconds > 600)) return false;
    if (/^\d+$/.test(all[all.length - 1])) return true;
    for (let k = 0; k + all.length <= vw.length; k++) {
      if (all.every((w, i) => vw[k + i] === w)) { const n = vw[k + all.length]; if (n && /^\d{1,2}$/.test(n)) return false; }
    }
    return true;
  }
  function startsWithGame(v, game) {
    const vw = words(v.title).filter(w => !STOP.has(w)), gw = words(game).filter(w => !STOP.has(w));
    return vw.length >= gw.length && gw.every((w, i) => vw[i] === w);
  }
  /** mode: 'views' (el más visto) o 'new' (el más reciente con visitas de verdad). */
  function pick(list, game, mode) {
    const all = list.filter(v => isTrailerOf(v, game));
    let c = all.filter(v => startsWithGame(v, game)); if (!c.length) c = all;
    if (!c.length) return null;
    const top = c.reduce((a, b) => (b.views > a.views ? b : a));
    if (mode === 'views') return top;
    const ok = c.filter(v => v.views >= Math.max(5000, Math.floor(top.views / 20)));
    if (!ok.length) return top;
    return ok.reduce((a, b) => ((b.ageDays ?? Infinity) < (a.ageDays ?? Infinity) ? b : a));
  }

  const pickSpanish = (list, game, mode) => pick(list.filter(isSpanish), game, mode);
  const api = { parse, pick, pickSpanish, isSpanish, isTrailerOf, searchUrl, searchUrlEs, watchUrl, views, ageDays, seconds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.G2PTrailer = api;
})(typeof self !== 'undefined' ? self : this);
