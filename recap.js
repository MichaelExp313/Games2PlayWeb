/* Games2Play — «Tu año en juegos»: resumen por páginas de lo terminado en un año. Misma cuenta que Recap.kt en Android. */
'use strict';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const Recap = {
  build(year, history) {
    const games = history.filter(h => h.date.slice(0, 4) === year).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
    const mid = h => { const p = Hours.parse(h.hours); return p ? (p[0] + p[1]) / 2 : null; };
    const hours = Math.round(games.reduce((n, h) => n + (mid(h) || 0), 0)), before = history.filter(h => h.date.slice(0, 4) === String(year - 1)).length;
    const longest = games.filter(h => mid(h) != null).sort((a, b) => mid(b) - mid(a)), best = games.filter(h => h.score != null).sort((a, b) => b.score - a.score);
    const pl = new Map(); games.forEach(h => { const p = (h.platform || '').trim(); if (!p) return; const k = p.toLowerCase(); pl.has(k) ? pl.get(k)[1]++ : pl.set(k, [p, 1]); });
    const months = Array(12).fill(0); games.forEach(h => { if (validIso(h.date)) months[+h.date.slice(5, 7) - 1]++; });
    const n = games.length, platforms = [...pl.values()].sort((a, b) => b[1] - a[1]);
    return { year, games, hours, longest, best, platforms, months, top: months.indexOf(Math.max(...months)),
      average: best.length ? Math.round(best.reduce((a, h) => a + h.score, 0) / best.length) : null,
      compare: !before ? '' : n > before ? `${n - before} más que en ${year - 1}` : n < before ? `${before - n} menos que en ${year - 1}` : `Los mismos que en ${year - 1}`,
      covers: [...new Set([...best, ...longest, ...games])].filter(h => h.cover).slice(0, 6),
      pages: ['portada', 'total', hours > 0 && 'horas', longest.length && 'largos', platforms.length && 'plataformas', best.length && 'mejores', 'meses', 'resumen'].filter(Boolean) };
  },
  /** Año del botón de inicio: el actual en diciembre; en enero, todavía el que acaba de terminar. */
  featured(history, today = isoToday()) {
    const y = +today.slice(0, 4), m = +today.slice(5, 7);
    return m === 12 ? String(y) : m === 1 && history.some(h => h.date.slice(0, 4) === String(y - 1)) ? String(y - 1) : null;
  },
  available: (y, today = isoToday()) => !!y && (+y < +today.slice(0, 4) || (y === today.slice(0, 4) && today.slice(5, 7) === '12')),
};
const recapButton = y => `<button class="recapbtn" data-a="recap" data-id="${y}">${ic('star')}<span><b>Tu ${y} en juegos</b><small>Mira el resumen de tu año</small></span></button>`;

function recapPage(r, p) {
  const cv = h => `<div class="cv mini">${coverImg(h)}</div>`;
  const rank = (t, l, v) => `<h2>${t}</h2><ol class="rank">${l.slice(0, 5).map((h, i) => `<li><i>${i + 1}</i>${cv(h)}<span>${esc(h.title)}</span><b>${v(h)}</b></li>`).join('')}</ol>`;
  switch (p) {
    case 'portada': return `<div class="rcov">${r.covers.map(cv).join('')}</div><div class="r1">Tu ${r.year}</div><div class="r2">en juegos</div><p>Haz clic para empezar</p>`;
    case 'total': return `<p>Este año has terminado</p><div class="rnum">${r.games.length}</div><div class="r2">${r.games.length === 1 ? 'juego' : 'juegos'}</div>${r.compare ? `<p>${r.compare}</p>` : ''}`;
    case 'horas': return `<p>Eso son unas</p><div class="rnum">${r.hours}</div><div class="r2">${r.hours === 1 ? 'hora' : 'horas'} de juego</div>${r.hours >= 48 ? `<p>Como jugar ${Math.floor(r.hours / 24)} días enteros sin parar</p>` : ''}`;
    case 'largos': return rank('Los que más horas te llevaron', r.longest, h => esc(h.hours) + ' h');
    case 'mejores': return rank('Tus mejor puntuados', r.best, h => h.score) + `<p>Tu nota media ha sido ${r.average}</p>`;
    case 'plataformas': return `<h2>Dónde has jugado</h2>${r.platforms.slice(0, 6).map(([n, c]) => `<div class="rbar"><div><b>${esc(n)}</b><b>${c}</b></div><div class="tr"><div style="width:${c / r.platforms[0][1] * 100}%"></div></div></div>`).join('')}`;
    case 'meses': return `<p>Tu mejor mes fue</p><div class="r1">${MESES[r.top]}</div><p>con ${plural(r.months[r.top], 'juego terminado', 'juegos terminados')}</p>
      <div class="rmon">${r.months.map((n, i) => `<div><small>${n || ''}</small><div class="${i === r.top ? 'top' : ''}" style="height:${3 + 120 * n / Math.max(1, r.months[r.top])}px"></div><small>${MESES[i][0].toUpperCase()}</small></div>`).join('')}</div>`;
    default: {
      const l = (r.best.length ? r.best : r.longest.length ? r.longest : r.games).slice(0, 3);
      return `<div class="rsum"><h3>Mi ${r.year} en juegos</h3><div class="rn"><div><b>${r.games.length}</b>${r.games.length === 1 ? 'juego' : 'juegos'}</div>${r.hours ? `<div><b>${r.hours}</b>horas</div>` : ''}${r.average != null ? `<div><b>${r.average}</b>nota media</div>` : ''}</div>
        <small>${r.best.length ? 'Mis mejores juegos' : r.longest.length ? 'Los más largos' : 'Algunos de ellos'}</small><ol class="rank">${l.map(h => `<li>${cv(h)}<span>${esc(h.title)}</span><b>${h.score ?? (h.hours ? esc(h.hours) + ' h' : '')}</b></li>`).join('')}</ol>
        ${r.platforms.length ? `<p>Plataforma favorita: ${esc(r.platforms[0][0])}</p>` : ''}<p>Mejor mes: ${MESES[r.top]}</p><small>Games2Play</small></div><button class="btn rsave">${ic('save')}Guardar imagen</button>`;
    }
  }
}
function openRecap(year) {
  const r = Recap.build(year, data.history);
  if (!r.games.length) return toast(`Aún no hay juegos terminados con fecha de ${year}. Ponles la fecha en el Historial.`);
  let i = 0; const el = document.createElement('div'); el.id = 'recap'; document.body.appendChild(el);
  const close = () => { el.remove(); document.removeEventListener('keydown', key, true); };
  const go = n => { if (n >= 0 && n < r.pages.length) { i = n; draw(); } };
  const draw = () => {
    el.className = 'p-' + r.pages[i];
    el.innerHTML = `<div class="rtop">${r.pages.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}<button class="ib" aria-label="Cerrar el resumen">${ic('close')}</button></div><div class="rbody">${recapPage(r, r.pages[i])}</div>`;
  };
  const key = e => { const k = e.key; if (!['Escape', 'ArrowRight', 'ArrowLeft', ' ', 'Enter'].includes(k)) return; e.preventDefault(); e.stopPropagation(); k === 'Escape' ? close() : go(i + (k === 'ArrowLeft' ? -1 : 1)); };
  el.onclick = e => { if (e.target.closest('.ib')) return close(); if (e.target.closest('.rsave')) return recapImage(r); if (r.pages[i] !== 'resumen' || e.clientX < innerWidth * .3) go(i + (e.clientX < innerWidth * .3 ? -1 : 1)); };
  document.addEventListener('keydown', key, true); draw();
}
/** Imagen para guardar o compartir. Sin carátulas: el navegador no deja copiar imágenes de otras webs. */
function recapImage(r) {
  const W = 1080, l = (r.best.length ? r.best : r.longest.length ? r.longest : r.games).slice(0, 5), H = 700 + l.length * 84;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#3d1a9e'); g.addColorStop(1, '#9c1f68'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff';
  const t = (s, px, py, size, w = 600, al = 'left', max = 940) => { x.font = `${w} ${size}px "Segoe UI", Roboto, sans-serif`; x.textAlign = al; s = String(s);
    if (x.measureText(s).width > max) { while (s && x.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; } x.fillText(s, px, py); };
  t(`Mi ${r.year} en juegos`, 70, 130, 72, 800);
  [[r.games.length, r.games.length === 1 ? 'juego' : 'juegos'], r.hours && [r.hours, 'horas'], r.average != null && [r.average, 'nota media']].filter(Boolean).forEach(([n, s], k) => { t(n, 70 + k * 320, 290, 100, 800); t(s, 70 + k * 320, 340, 34); });
  t(r.best.length ? 'Mis mejores juegos' : r.longest.length ? 'Los más largos' : 'Algunos de ellos', 70, 440, 36, 700);
  l.forEach((h, k) => { const y = 520 + k * 84; t(`${k + 1}. ${h.title}`, 70, y, 46, 700, 'left', 720); t(h.score ?? (h.hours ? h.hours + ' h' : ''), W - 70, y, 46, 800, 'right'); });
  const y = 520 + l.length * 84 + 10; if (r.platforms.length) t('Plataforma favorita: ' + r.platforms[0][0], 70, y, 34); t('Mejor mes: ' + MESES[r.top], 70, y + 52, 34); t('Games2Play', W - 70, H - 50, 30, 600, 'right');
  c.toBlob(b => shareOrDownload(`Mi-${r.year}-en-juegos.png`, b, 'image/png'));
}
