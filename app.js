/* Games2Play web — versión PWA para iPhone y cualquier navegador.
   Todo se guarda en el propio dispositivo (localStorage). Las copias .json son compatibles con la app Android. */
'use strict';

// ---------------------------------------------------------------- Iconos (Material)
const P = {
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  more: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  trash: 'M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z',
  restore: 'M19 4h-3.5l-1-1h-5l-1 1H5v2h14zM6 7v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zm8 7v4h-4v-4H8l4-4 4 4h-2z',
  done: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  circle: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z',
  expand: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
  less: 'M7.41 18.59L8.83 20 12 16.83 15.17 20l1.41-1.41L12 14l-4.59 4.59zm9.18-13.18L15.17 4 12 7.17 8.83 4 7.41 5.41 12 10l4.59-4.59z',
  moreU: 'M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z',
  sort: 'M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z',
  filter: 'M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z',
  star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  thumb: 'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z',
  timer: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.96 8.96 0 0012 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z',
  sun: 'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z',
  moon: 'M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 01-4.4 2.26 5.4 5.4 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
  auto: 'M10.85 12.65h2.3L12 9l-1.15 3.65zM20 8.69V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12 20 8.69zM14.3 16l-.7-2h-3.2l-.7 2H7.8L11 7h2l3.2 9h-1.9z',
  pad: 'M21.58 16.09l-1.09-7.66A4 4 0 0016.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z',
  copy: 'M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  up: 'M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z',
  down: 'M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  save: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  upload: 'M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z',
  open: 'M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
  palette: 'M12 3a9 9 0 000 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
  play: 'M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z',
  grid: 'M3 3v8h8V3H3zm6 6H5V5h4v4zm-6 4v8h8v-8H3zm6 6H5v-4h4v4zm4-16v8h8V3h-8zm6 6h-4V5h4v4zm-6 4v8h8v-8h-8zm6 6h-4v-4h4v4z',
  list: 'M3 14h4v-4H3v4zm0 5h4v-4H3v4zM3 9h4V5H3v4zm5 5h13v-4H8v4zm0 5h13v-4H8v4zM8 5v4h13V5H8z',
  pad: 'M21.58 16.09l-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91zM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1zm4-1c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2 3c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z',
  cloudOk: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM10 17l-3.5-3.5 1.41-1.41L10 14.17 15.18 9l1.41 1.41L10 17z',
  cloudUp: 'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z',
  cloudOff: 'M19.35 10.04C18.67 6.59 15.64 4 12 4c-1.48 0-2.85.43-4.01 1.17l1.46 1.46C10.21 6.23 11.08 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3 0 1.13-.64 2.11-1.56 2.62l1.45 1.45C23.16 18.16 24 16.68 24 15c0-2.64-2.05-4.78-4.65-4.96zM3 5.27l2.75 2.74C2.56 8.15 0 10.77 0 14c0 3.31 2.69 6 6 6h11.73l2 2L21 20.73 4.27 4 3 5.27zM7.73 10l8 8H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h1.73z',
  event: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z',
  owned: 'M22 5.18L10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zM12 20c-4.41 0-8-3.59-8-8s3.59-8 8-8c1.57 0 3.04.46 4.28 1.25l1.45-1.45A10.02 10.02 0 0012 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.73 0 3.36-.44 4.78-1.22l-1.5-1.5c-1 .46-2.11.72-3.28.72z',
  cart: 'M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45C4.52 15.37 5.48 17 7 17h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0020 4H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z',
  trophy: 'M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z',
  dice: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM7.5 18a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0-9a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm4.5 4.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm4.5 4.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0-9a1.5 1.5 0 110-3 1.5 1.5 0 010 3z',
  boxOn: 'M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  boxOff: 'M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
  paste: 'M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z',
  share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
  check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  open: 'M19 19H5V5h7V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
  text: 'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
  sweep: 'M15 16h4v2h-4zm0-8h7v2h-7zm0 4h6v2h-6zM3 18c0 1.1.9 2 2 2h6c1.1 0 2-.9 2-2V8H3v10zM14 5h-3l-1-1H6L5 5H2v2h12z',
};
const ic = (name, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[name]}"/></svg>`;

// ---------------------------------------------------------------- Utilidades
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const simplify = s => String(s).normalize('NFD').replace(/\p{Mn}+/gu, '').toLowerCase().trim();
const collator = new Intl.Collator('es', { sensitivity: 'base' });
const today = () => new Date().toISOString().slice(0, 10);

const Hours = {
  normalize(raw) {
    let s = String(raw || '').trim().toLowerCase();
    s = s.replace(/\s*(horas?|hrs?|h)\.?$/, '').replace(/[–—/]/g, '-').replace(/\s+a\s+/g, '-').replace(/\s*-\s*/g, '-');
    return s.trim();
  },
  parse(h) {
    if (!h || !String(h).trim()) return null;
    const parts = Hours.normalize(h).split('-').map(x => Number(x.trim().replace(',', '.')));
    if (parts.some(isNaN)) return null;
    if (parts.length === 1) return [parts[0], parts[0]];
    if (parts.length === 2) return [Math.min(...parts), Math.max(...parts)];
    return null;
  },
  fmt: v => Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','),
  pending(games) {
    let lo = 0, hi = 0, any = false;
    games.filter(g => !g.done).forEach(g => { const p = Hours.parse(g.hours); if (p) { lo += p[0]; hi += p[1]; any = true; } });
    if (!any) return '';
    return lo === hi ? `${Hours.fmt(lo)} h` : `${Hours.fmt(lo)}-${Hours.fmt(hi)} h`;
  },
};

const Scores = {
  parseMeta: s => { const n = parseInt(String(s).trim(), 10); return String(s).trim() !== '' && n >= 0 && n <= 100 ? n : null; },
  // Usuarios: se escribe sin coma (77). Si alguien escribe 7,7 también vale.
  parseUser(s) {
    const t = String(s).trim().replace(',', '.'); if (!t) return null;
    const v = Number(t); if (isNaN(v)) return null;
    const x = t.includes('.') ? v : v / 10;
    return x >= 0 && x <= 10 ? x : null;
  },
  fmtUser: v => String(Math.round(v * 10)),
  parseSteam: s => { const t = String(s).trim().replace(/[%sS]$/, ''); const n = parseInt(t, 10); return t !== '' && n >= 0 && n <= 100 ? n : null; },
  cls: m => m >= 75 ? 'g' : m >= 50 ? 'y' : 'r',
};

const Platforms = {
  newest: ['Nintendo Switch 2', 'PlayStation 5', 'Xbox Series X|S', 'PC'],
  sony: ['PlayStation 4', 'PlayStation 3', 'PlayStation 2', 'PlayStation', 'PS Vita', 'PSP'],
  nintendo: ['Nintendo Switch', 'Wii U', 'Wii', 'GameCube', 'Nintendo 64', 'Super Nintendo', 'NES', 'Nintendo 3DS', 'Nintendo DS',
    'Game Boy Advance', 'Game Boy Color', 'Game Boy'],
  xbox: ['Xbox One', 'Xbox 360', 'Xbox'],
  get all() { return [...this.newest, ...this.sony, ...this.nintendo, ...this.xbox]; },
  SHORT: { 'Nintendo Switch 2': 'Switch 2', 'PlayStation 5': 'PS5', 'Xbox Series X|S': 'Series X|S', 'PlayStation 4': 'PS4', 'PlayStation 3': 'PS3',
    'PlayStation 2': 'PS2', 'PlayStation': 'PS1', 'PS Vita': 'Vita', 'Nintendo Switch': 'Switch', 'Nintendo 64': 'N64', 'Super Nintendo': 'SNES',
    'Nintendo 3DS': '3DS', 'Nintendo DS': 'DS', 'Game Boy Advance': 'GBA', 'Game Boy Color': 'GBC', 'Xbox 360': '360' },
  short(p) { return this.SHORT[p] || (p.length <= 10 ? p : p.slice(0, 9) + '…'); },
  custom() {
    const seen = new Map();
    allGames().forEach(({ game }) => { const p = (game.platform || '').trim();
      if (p && !this.all.some(x => x.toLowerCase() === p.toLowerCase()) && !seen.has(p.toLowerCase())) seen.set(p.toLowerCase(), p); });
    return [...seen.values()].sort(collator.compare);
  },
};

const SORTS = [['Manual (tu orden)', ''], ['Alfabético (A-Z)', 'A-Z'], ['Horas: menos primero', 'menos horas'], ['Horas: más primero', 'más horas'],
  ['Nota de la crítica', 'crítica'], ['Nota de los usuarios', 'usuarios'], ['Valoración de Steam', 'Steam'], ['Fecha de salida', 'salida']];
function applySort(games, m) {
  const last = (a, b) => (a == null) - (b == null);
  const g = [...games];
  switch (m) {
    case 1: return g.sort((a, b) => collator.compare(a.title, b.title));
    case 2: return g.sort((a, b) => { const x = Hours.parse(a.hours), y = Hours.parse(b.hours); return last(x, y) || ((x ? x[0] : 0) - (y ? y[0] : 0)); });
    case 3: return g.sort((a, b) => { const x = Hours.parse(a.hours), y = Hours.parse(b.hours); return last(x, y) || ((y ? y[1] : 0) - (x ? x[1] : 0)); });
    case 4: return g.sort((a, b) => last(a.meta, b.meta) || (b.meta ?? 0) - (a.meta ?? 0));
    case 5: return g.sort((a, b) => last(a.user, b.user) || (b.user ?? 0) - (a.user ?? 0));
    case 6: return g.sort((a, b) => last(a.steam, b.steam) || (b.steam ?? 0) - (a.steam ?? 0));
    case 7: return g.sort((a, b) => (!a.release) - (!b.release) || (a.release < b.release ? -1 : a.release > b.release ? 1 : 0));
    default: return g;
  }
}

// ---------------------------------------------------------------- Lector de notas (mismo formato que la app Android)
const NoteParser = {
  bullet: /^[-•*·–—+]\s*/, doneMark: /^(\[[xX✓✔]\]|✓|✔|☑|✅)\s*/, todoMark: /^(\[ \]|☐|⬜)\s*/, strike: /^~~(.+)~~$/,
  hoursAtEnd: /^(.*?)[\s:,(]*(\d+(?:[.,]\d+)?(?:(?:\s*[-–—/]\s*|\s+a\s+)\d+(?:[.,]\d+)?)?)\s*(?:h|hrs?|horas?)\.?\)?$/i,
  parseLine(raw) {
    let s = raw.trim(), done = false, m;
    if ((m = s.match(this.doneMark))) { done = true; s = s.slice(m[0].length).trim(); }
    if ((m = s.match(this.todoMark))) s = s.slice(m[0].length).trim();
    if ((m = s.match(this.strike))) { done = true; s = m[1].trim(); }
    m = s.match(this.hoursAtEnd);
    if (m && m[1].trim()) return { title: m[1].trim().replace(/[-:,\s]+$/, '').trim(), hours: Hours.normalize(m[2]), done };
    return { title: s, hours: '', done };
  },
  parse(text, groups = true, def = 'General') {
    const order = [], map = new Map(); let current = def;
    const target = name => { const k = simplify(name); if (!map.has(k)) { map.set(k, []); order.push(name); } return map.get(k); };
    text.split(/\r?\n/).forEach(l0 => {
      const line = l0.trim(); if (!line) return;
      const b = line.match(this.bullet);
      const isItem = b || this.doneMark.test(line) || this.todoMark.test(line) || this.strike.test(line);
      if (!isItem && groups) { current = line.replace(/:+$/, '').trim(); target(current); return; }
      const body = b ? line.slice(b[0].length) : line; if (!body.trim()) return;
      const g = this.parseLine(body); if (g.title) target(current).push(g);
    });
    return order.map(n => ({ name: n, games: map.get(simplify(n)) })).filter(g => g.games.length || groups);
  },
  exportCategory(c) {
    return c.groups.map(g => [g.name, ...g.games.filter(j => !j.dropped).map(j => `- ${j.done ? '✓ ' : ''}${j.title}${j.hours ? ' ' + j.hours + 'h' : ''}`)].join('\n')).join('\n\n') + '\n';
  },
};

// ---------------------------------------------------------------- Datos
const KEY = 'games2play-data', SKEY = 'games2play-ajustes';
let data = { categories: [], nextId: 1, history: [] };
let settings = { theme: 0 };
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } } };

function encode(d) { return JSON.stringify({ app: 'Games2Play', version: 3, nextId: d.nextId, categories: d.categories, history: d.history || [] }, null, 1); }
function decode(text) {
  const root = JSON.parse(text);
  if (!root || !Array.isArray(root.categories)) throw new Error('No es una copia de Games2Play');
  let next = 1; const seen = new Set();
  const fix = id => { id = Number(id) || 0; if (id <= 0 || seen.has(id)) id = 0; if (id) { seen.add(id); next = Math.max(next, id + 1); } return id; };
  const cats = root.categories.map(c => ({ id: fix(c.id), name: String(c.name || 'Sin nombre'), sort: Number(c.sort) || 0,
    groups: (c.groups || []).map(g => ({ id: fix(g.id), name: String(g.name || 'Grupo'), expanded: g.expanded !== false,
      games: (g.games || []).map(j => ({ id: fix(j.id), title: String(j.title || ''), hours: String(j.hours || ''), done: !!j.done,
        meta: j.meta ?? null, user: j.user ?? null, steam: j.steam ?? null, platform: String(j.platform || ''), cover: String(j.cover || ''), link: String(j.link || ''), color: String(j.color || ''),
        note: String(j.note || ''), release: String(j.release || ''), owned: String(j.owned || ''), dropped: !!(j.done && j.dropped) })) })) }));
  next = Math.max(next, Number(root.nextId) || 1);
  const assign = o => { if (!o.id) o.id = next++; };
  cats.forEach(c => { assign(c); c.groups.forEach(g => { assign(g); g.games.forEach(assign); }); });
  const seenH = new Set();
  // Copia anterior al historial: los que ya estaban tachados entran sin fecha
  const history = Array.isArray(root.history) ? root.history.map(h => { let id = Number(h.id) || 0; if (id <= 0 || seenH.has(id)) id = next++; seenH.add(id);
    return { id, title: String(h.title || ''), date: String(h.date || ''), score: h.score ?? null, comment: String(h.comment || ''),
      hours: String(h.hours || ''), platform: String(h.platform || ''), cover: String(h.cover || '') }; })
    : cats.flatMap(c => c.groups.flatMap(g => g.games)).filter(j => j.done).map(j => asFinished(j, ''));
  return { categories: cats, nextId: next, history };
}
const asFinished = (j, date) => ({ id: j.id, title: j.title, date, score: null, comment: '', hours: j.hours, platform: j.platform, cover: j.cover || '' });
/** Tacha o recupera. Al tachar entra en el historial con la fecha de hoy; al recuperar sale, salvo que tuviera nota o comentario. */
function setDone(games, done) {
  games.filter(j => j.done !== done).forEach(j => {
    j.done = done; j.dropped = false;
    const h = data.history.find(x => x.id === j.id);
    if (done) { if (h) h.date = isoToday(); else data.history.push(asFinished(j, isoToday())); }
    else if (h && h.score == null && !h.comment) data.history = data.history.filter(x => x !== h);
  });
}
/** Elimina sin dar por terminado: a la papelera, en «Eliminados», y sin tocar el historial. */
function dropGames(games) { games.forEach(j => { if (!j.done) { j.done = true; j.dropped = true; } }); }
function load() {
  const raw = ls.get(KEY);
  if (raw) try { data = decode(raw); } catch { ls.set(KEY + '-danado', raw); }
  try { settings = Object.assign(settings, JSON.parse(ls.get(SKEY) || '{}')); } catch { }
}
function save() { if (!ls.set(KEY, encode(data))) toast('No se pudo guardar: el almacenamiento está lleno o bloqueado'); self.G2PSync?.changed(); }
self.G2PDecode = decode;
function saveSettings() { ls.set(SKEY, JSON.stringify(settings)); }
const nid = () => G2PMerge.newId(data);   // ids que no chocan con los de otro dispositivo
const cat = id => data.categories.find(c => c.id === id);
function findGroup(gid) { for (const c of data.categories) for (const g of c.groups) if (g.id === gid) return { cat: c, group: g }; return null; }
function findGame(id) { for (const c of data.categories) for (const g of c.groups) for (const j of g.games) if (j.id === id) return { cat: c, group: g, game: j }; return null; }
function allGames() { const r = []; data.categories.forEach(c => c.groups.forEach(g => g.games.forEach(j => r.push({ cat: c, group: g, game: j })))); return r; }
const catGames = c => c.groups.flatMap(g => g.games).filter(j => !j.dropped);   // sin los eliminados
const inTrash = j => j.done && j.dropped === !!st.dropped;                       // los de la pestaña abierta de la papelera
const trashCount = () => allGames().filter(o => o.game.done).length;
const move = (arr, i, d) => { const j = i + d; if (i < 0 || j < 0 || j >= arr.length) return; arr.splice(j, 0, arr.splice(i, 1)[0]); };
const newGame = (t, h = '', o = {}) => ({ id: nid(), title: t.trim(), hours: Hours.normalize(h), done: !!o.done, meta: o.meta ?? null,
  user: o.user ?? null, steam: o.steam ?? null, platform: (o.platform || '').trim(),
  cover: o.cover || '', link: o.link || '', color: o.color || '', note: o.note || '', release: o.release || '', owned: o.owned || '', dropped: !!(o.done && o.dropped) });

/** Cambio con opción de deshacer. */
let syncGen = 0;   // sube cada vez que llegan cambios de otro dispositivo
function change(msg, fn) {
  const snap = encode(data), gen = syncGen; fn(); save(); render();
  if (msg) toast(msg, () => {
    if (gen !== syncGen) return toast('No se puede deshacer: acaban de llegar cambios de otro dispositivo');
    data = decode(snap); save(); render();
  });
}
function commit() { save(); render(); }

function importInto(catId, parsed, merging) {
  const c = cat(catId); let ng = 0, nj = 0;
  parsed.forEach(pg => {
    let g = c.groups.find(x => simplify(x.name) === simplify(pg.name));
    if (!g) { g = { id: nid(), name: pg.name.trim(), expanded: true, games: [] }; c.groups.push(g); ng++; }
    const have = new Set(g.games.filter(j => merging || !j.dropped).map(j => simplify(j.title)));   // lo eliminado se puede volver a añadir
    pg.games.forEach(p => { if (have.has(simplify(p.title))) return; have.add(simplify(p.title)); g.games.push(newGame(p.title, p.hours, p)); nj++; });
  });
  return [ng, nj];
}
function addMany(gid, text) {
  const { group } = findGroup(gid) || {}; if (!group) return 0;
  const have = new Set(group.games.filter(j => !j.dropped).map(j => simplify(j.title))), ids = []; let n = 0;
  NoteParser.parse(text, false).flatMap(g => g.games).forEach(p => {
    if (have.has(simplify(p.title))) return; have.add(simplify(p.title)); const g = newGame(p.title, p.hours, p); group.games.push(g); if (!g.done) ids.push(g.id); n++;
  });
  gamesAdded(ids);
  return n;
}
function mergeData(incoming) {
  incoming.categories.forEach(ic => {
    let c = data.categories.find(x => simplify(x.name) === simplify(ic.name));
    if (!c) { c = { id: nid(), name: ic.name, sort: ic.sort || 0, groups: [] }; data.categories.push(c); }
    importInto(c.id, ic.groups.map(g => ({ name: g.name, games: g.games })), true);
  });
  const key = h => simplify(h.title) + h.date, have = new Set(data.history.map(key)), ids = new Set(data.history.map(h => h.id));
  (incoming.history || []).forEach(h => { if (have.has(key(h))) return; have.add(key(h)); const id = ids.has(h.id) ? nid() : h.id; ids.add(id); data.history.push({ ...h, id }); });
}

// ---------------------------------------------------------------- Repetidos
const Dups = {
  key: t => simplify(String(t).replace(/\([^)]*\)?/g, ' ')).replace(/[^a-z0-9]+/g, ' ').trim(),
  find() {
    const m = new Map();
    allGames().forEach(o => { const k = this.key(o.game.title); if (!k || o.game.dropped) return; if (!m.has(k)) m.set(k, []); m.get(k).push(o); });
    return [...m.values()].filter(s => s.length > 1).sort((a, b) => collator.compare(a[0].game.title, b[0].game.title));
  },
  resolve(remove, fill) {
    if (fill) this.find().forEach(set => {
      const keep = set.filter(o => !remove.has(o.game.id)), gone = set.filter(o => remove.has(o.game.id));
      if (keep.length !== 1 || !gone.length) return;
      const k = keep[0].game;
      gone.forEach(({ game: x }) => { k.hours ||= x.hours; k.meta ??= x.meta; k.user ??= x.user; k.steam ??= x.steam; k.platform ||= x.platform; k.cover ||= x.cover; k.note ||= x.note; k.release ||= x.release; k.owned ||= x.owned; });
    });
    data.categories.forEach(c => c.groups.forEach(g => { g.games = g.games.filter(j => !remove.has(j.id)); }));
  },
};

// ---------------------------------------------------------------- Estado de pantalla
const st = { screen: 'home', catId: null, search: null, filter: {}, quick: null, lastGroup: {}, own: {}, sel: new Set(), hsel: new Set(), year: null, dupRemove: new Set(), flash: null };

// ---------------------------------------------------------------- Pintar
function applyTheme() {
  const dark = settings.theme === 2 || (settings.theme === 0 && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name=theme-color]').content = dark ? '#141218' : '#fcf8ff';
}
const themeIcon = () => ['auto', 'sun', 'moon'][settings.theme];

function render() {
  applyTheme();
  if (st.screen === 'home' && st.search != null && $('#search') && $('#results')) { $('#results').innerHTML = searchResults(); return; }
  const app = $('#app');
  let html;
  if (st.screen === 'trash') html = renderTrash();
  else if (st.screen === 'dups') html = renderDups();
  else if (st.screen === 'history') html = renderHistory();
  else if (st.screen === 'cat' && cat(st.catId)) html = renderCat(cat(st.catId));
  else { st.screen = 'home'; html = renderHome(); }
  app.innerHTML = html;
  if (st.screen === 'home' && st.search != null) { const s = $('#search'); s && s.focus(); }
  if (st.flash) { const el = document.querySelector(`[data-row="${st.flash}"]`); if (el) { el.classList.add('flash'); el.scrollIntoView({ block: 'center' }); } st.flash = null; }
}

function scoreTags(j) {
  let h = '';
  const soon = j.done ? '' : relLabel(j.release);
  if (soon) h += `<span class="rel" title="Sale el ${showDate(j.release)}">${ic('event')}${soon}</span>`;
  if (j.owned) h += `<span class="own" title="${j.owned === 'si' ? 'Lo tengo' : 'Por comprar'}">${ic(j.owned === 'si' ? 'owned' : 'cart')}</span>`;
  if (j.platform) h += `<span class="plat" title="${esc(j.platform)}">${esc(Platforms.short(j.platform))}</span>`;
  if (j.meta != null || j.user != null) h += ic('star', 'star');
  if (j.meta != null) h += `<span class="mc bg-${Scores.cls(j.meta)}" aria-label="Crítica ${j.meta}">${j.meta}</span>`;
  if (j.user != null) h += `<span class="us ${Scores.cls(Math.round(j.user * 10))}" aria-label="Usuarios ${Scores.fmtUser(j.user)}">${Scores.fmtUser(j.user)}</span>`;
  if (j.steam != null) h += `<span class="st" aria-label="Steam ${j.steam}">${ic('thumb')}<span class="${Scores.cls(j.steam)}">${j.steam}%</span></span>`;
  if (j.hours) h += `<span class="hr">${ic('timer')}${esc(j.hours)}h</span>`;
  return h ? `<span class="tags">${h}</span>` : '';
}

// Colores de las filas: los mismos que la app Android y Mis Notas (paleta de Google Keep); los tonos están en styles.css
const ROW_COLORS = [['rojo', 'Rojo'], ['naranja', 'Naranja'], ['amarillo', 'Amarillo'], ['verde', 'Verde'], ['menta', 'Menta'], ['azul', 'Azul'],
  ['azuloscuro', 'Azul oscuro'], ['morado', 'Morado'], ['rosa', 'Rosa'], ['marron', 'Marrón'], ['gris', 'Gris']];
const colorCls = c => (c && ROW_COLORS.some(([k]) => k === c) ? ` rc rc-${c}` : '');
function colorPicker(sel) {
  return `<div class="cpick" id="gColors">${[['', 'Sin color'], ...ROW_COLORS].map(([k, l]) =>
    `<button type="button" class="cdot${k ? ' rc-' + k : ' none'}${k === sel ? ' on' : ''}" data-c="${k}" title="${l}" aria-label="Color ${l}"></button>`).join('')}</div>`;
}
function gameRow(j, sub = '', gid = '') {
  return `<div class="row${colorCls(j.color)}${st.sel.has(j.id) ? ' sel' : ''}" data-row="${j.id}" ${gid ? `data-gid="${gid}"` : ''}>
    <button class="tick" data-a="tick" data-id="${j.id}" aria-label="${j.done ? 'Recuperar' : 'Tachar'} ${esc(j.title)}">${ic(selecting() ? (st.sel.has(j.id) ? 'boxOn' : 'boxOff') : j.done ? 'done' : 'circle')}</button>
    <div class="t ${j.done ? 'done-t' : ''}" data-a="edit" data-id="${j.id}">${esc(j.title)}${sub ? `<small>${esc(sub)}</small>` : ''}${j.note ? `<small class="nt">${esc(j.note.split('\n')[0])}</small>` : ''}</div>
    ${scoreTags(j)}</div>`;
}

function installHint() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!ios || standalone || ls.get('g2p-hint') === 'no') return '';
  return `<div class="note" style="background:var(--primary-c);color:var(--on-primary-c);margin:4px 12px 8px;border-radius:12px;display:flex;gap:8px;align-items:center">
    <span style="flex:1">Para tenerla como app: pulsa <b>Compartir</b> ${ic('share')} y luego <b>«Añadir a pantalla de inicio»</b>.</span>
    <button class="ib" data-a="hideHint" aria-label="Ocultar">${ic('close')}</button></div>`;
}

function cloudButton() {
  const s = self.G2PSync?.state(); if (!s || !s.connected) return '';
  const [i, l] = s.busy || s.pending ? ['cloudUp', 'Sincronizando'] : s.error ? ['cloudOff', 'Sin sincronizar'] : ['cloudOk', 'Sincronizado'];
  return `<button class="ib cloud" data-a="driveDlg" aria-label="${l}" title="${l}">${ic(i)}</button>`;
}
const when = t => t ? new Date(t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
function syncText(s) {
  if (s.busy) return 'Sincronizando…';
  if (s.error) return s.error;
  if (s.pending) return 'Cambios pendientes de subir';
  return s.lastOk ? 'Sincronizado · ' + when(s.lastOk) : 'Aún no se ha sincronizado';
}
function driveDialog() {
  const s = G2PSync.state();
  const body = s.connected
    ? `<p><b>${esc(s.email || 'Cuenta de Google conectada')}</b></p><p id="syncLine" class="${s.error ? 'err' : 'ok'}">${esc(syncText(s))}</p>
       <p class="small">Cada cambio se sube a tu Drive en un par de segundos y lo de la app del móvil llega aquí en unos 10.
       Si cambias lo mismo en los dos a la vez, se combinan sin perder nada.</p>`
    : `<p>Sincroniza estas listas con la app del móvil a través de tu Google Drive (carpeta «Games2Play»).</p>
       <p class="small">La primera vez te pedirá el archivo .json del «cliente de escritorio» de Google Cloud y entrar con tu cuenta en el navegador.</p>`;
  dialog('Google Drive', body, s.connected
    ? [{ label: 'Desconectar', cls: 'danger', fn: () => { confirmDlg('¿Desconectar Google Drive?', 'Las listas se quedan en este PC, pero dejarán de sincronizarse.', 'Desconectar', async () => { await G2PSync.disconnect(); render(); toast('Cuenta desconectada'); }); return false; } },
       ...(s.reconnect ? [{ label: 'Volver a conectar', fn: () => connectDrive() }] : []),
       { label: 'Sincronizar ahora', cls: 'fill', fn: async () => { await G2PSync.now(); const x = G2PSync.state(); toast(x.error || 'Sincronizado'); } }]
    : [{ label: 'Cancelar' }, { label: 'Conectar Google Drive', cls: 'fill', fn: () => connectDrive() }]);
}
async function connectDrive() {
  toast('Sigue los pasos en la ventana de Google…');
  const ok = await G2PSync.connect(); render();
  toast(ok ? (G2PSync.state().error || 'Conectado y sincronizado') : (G2PSync.state().error || 'No se conectó la cuenta'));
}

function renderHome() {
  const tc = trashCount();
  if (st.search != null) {
    return `<div class="top"><button class="ib" data-a="closeSearch" aria-label="Cerrar búsqueda">${ic('back')}</button>
      <input id="search" class="searchbox" placeholder="Buscar juego" value="${esc(st.search)}" autocomplete="off" enterkeyhint="search"></div>
      <main id="results">${searchResults()}</main>`;
  }
  const cards = data.categories.map((c, i) => {
    const gs = catGames(c), done = gs.filter(j => j.done).length, h = Hours.pending(gs);
    return `<div class="card"><div class="body" data-a="openCat" data-id="${c.id}">
      <h2>${esc(c.name)}</h2>
      <div class="small">${plural(gs.length - done, 'pendiente', 'pendientes')}${done ? ` · ${plural(done, 'completado', 'completados')}` : ''}${h ? ' · ' + h : ''}</div>
      ${c.groups.length ? `<div class="groups-line">${esc(c.groups.map(g => g.name).join(' · '))}</div>` : ''}
      ${gs.length ? `<div class="progress"><div style="width:${done / gs.length * 100}%"></div></div>` : ''}
    </div><button class="ib" data-a="catMenu" data-id="${c.id}" aria-label="Opciones de ${esc(c.name)}">${ic('more')}</button></div>`;
  }).join('');
  return `<div class="top"><div class="title"><h1>Games2Play</h1></div>
    <button class="ib" data-a="openSearch" aria-label="Buscar">${ic('search')}</button>
    <button class="ib" data-a="openTrash" aria-label="Papelera">${ic('trash')}${tc ? `<span class="badge">${tc > 99 ? '99+' : tc}</span>` : ''}</button>
    ${cloudButton()}
    <button class="ib" data-a="theme" aria-label="Cambiar tema">${ic(themeIcon())}</button>
    <button class="ib" data-a="homeMenu" aria-label="Más opciones">${ic('more')}</button></div>
    <main>${installHint()}${Recap.featured(data.history) ? recapButton(Recap.featured(data.history)) : ''}<div class="quickbtns"><button class="btn tonal" data-a="pickGame">${ic('dice')}¿A qué juego?</button>
      <button class="btn tonal" data-a="openHistory">${ic('trophy')}Historial</button></div>${data.categories.length ? `<div class="cards">${cards}</div>` :
      `<div class="empty">${ic('pad')}<h2>Aún no tienes listas</h2><p>Crea una categoría, por ejemplo «Juegos por salir», y dentro tus grupos: General, Terror…
      También puedes pegar una nota que ya tengas.</p><p><button class="btn fill" data-a="newCat">Crear categoría</button></p>
      <p><button class="btn" data-a="paste" data-id="0">Pegar una nota</button></p></div>`}</main>
    <div class="fabs"><button class="fab" data-a="newCat">${ic('add')}Categoría</button></div>`;
}

function searchResults() {
  const q = simplify(st.search || '');
  const res = q ? allGames().filter(o => simplify(o.game.title).includes(q) || simplify(o.game.note || '').includes(q)) : [];
  return q && !res.length ? `<div class="empty">No hay ningún juego con «${esc(st.search)}»</div>` :
    res.map(o => gameRow(o.game, (o.game.done ? 'Papelera › ' : '') + `${o.cat.name} › ${o.group.name}`)).join('');
}

function catPlatforms(c) {
  const m = new Map();
  catGames(c).filter(j => !j.done && j.platform).forEach(j => m.set(j.platform, (m.get(j.platform) || 0) + 1));
  const idx = p => { const i = Platforms.all.indexOf(p); return i < 0 ? 999 : i; };
  return [...m.entries()].sort((a, b) => idx(a[0]) - idx(b[0]) || collator.compare(a[0], b[0]));
}
const filtering = c => !!(st.filter[c.id] || st.own[c.id]);
const matches = (c, j) => { const f = st.filter[c.id], o = st.own[c.id]; return (!f || (j.platform || '').toLowerCase() === f.toLowerCase()) && (!o || j.owned === o); };
const visible = (c, g) => applySort(g.games, c.sort).filter(j => !j.done && matches(c, j));
const shown = (c, g) => !filtering(c) || g.games.some(j => !j.done && matches(c, j));

function groupHeader(c, g) {
  const games = filtering(c) ? g.games.filter(j => matches(c, j)) : g.games;
  const pend = games.filter(j => !j.done).length, h = Hours.pending(games);
  return `<div class="ghead ${g.expanded ? '' : 'closed'}" data-gid="${g.id}">
    <div class="tg" data-a="toggleGroup" data-id="${g.id}" aria-label="Grupo ${esc(g.name)}" role="button">${ic('expand')}<span class="name">${esc(g.name)}</span>
    ${h ? `<span class="hrs">${h}</span>` : ''}<span class="pill">${pend}</span></div>
    <button class="ib" data-a="groupMenu" data-id="${g.id}" aria-label="Opciones del grupo ${esc(g.name)}">${ic('more')}</button></div>`;
}
function groupGames(c, g) {
  if (!g.expanded) return '';
  if (settings.covers) return `<div class="grid">${visible(c, g).map(j => coverCell(j, g.id)).join('')}</div>`;
  return visible(c, g).map(j => gameRow(j, '', g.id)).join('');
}

/** Color de fondo de un juego sin carátula: el mismo que en la app del móvil. */
function coverHue(t) {
  let h = 0; const s = String(t).toLowerCase();
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h & 0x7fffffff) % 360;
}
function coverImg(j) {
  const hue = coverHue(j.title);
  return `<div class="cvbg" style="background:linear-gradient(hsl(${hue} 45% 42%),hsl(${(hue + 40) % 360} 55% 24%))">${ic('pad')}<span>${esc(j.title)}</span></div>` +
    (j.cover ? `<img src="${esc(j.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '');
}
function coverCell(j, gid) {
  return `<div class="cell${colorCls(j.color)}${st.sel.has(j.id) ? ' sel' : ''}" data-row="${j.id}" data-gid="${gid}">
    <div class="cv" data-a="edit" data-id="${j.id}" aria-label="Carátula ${esc(j.title)}">${coverImg(j)}
      <button class="ctick" data-a="tick" data-id="${j.id}" aria-label="Tachar ${esc(j.title)}">${ic(selecting() ? (st.sel.has(j.id) ? 'boxOn' : 'boxOff') : 'circle')}</button>
      ${j.platform ? `<span class="cplat">${esc(Platforms.short(j.platform))}</span>` : ''}</div>
    <div class="ct" data-a="edit" data-id="${j.id}">${esc(j.title)}</div>${scoreTags({ ...j, platform: '' })}</div>`;
}
function adder(g) {
  if (!g.expanded) return '';
  return st.quick === g.id
    ? `<div class="quick" data-gid="${g.id}"><textarea id="quick" rows="1" enterkeyhint="done" placeholder="Hades 25h · o pega varios, uno por línea"></textarea>
       <button class="ib" data-a="quickAdd" data-id="${g.id}" aria-label="Añadir">${ic('check')}</button>
       <button class="ib" data-a="quickClose" aria-label="Cerrar">${ic('close')}</button></div>`
    : `<div class="addrow" data-a="quickOpen" data-id="${g.id}" data-gid="${g.id}">${ic('add')}Añadir juego</div>`;
}

/** Lista para copiar (igual que en el móvil): nombre del grupo y sus juegos con guion. Se puede volver a pegar. */
function listText(groups, withHours, withDone, names = true) {
  return groups.map(g => {
    const gs = g.games.filter(j => !j.dropped && (withDone || !j.done));
    if (!gs.length) return '';
    return (names ? g.name + '\n' : '') + gs.map(j => '- ' + (j.done ? '✓ ' : '') + j.title + (withHours && j.hours ? ` ${j.hours}h` : '')).join('\n');
  }).filter(Boolean).join('\n\n');
}
function listTextAll(withHours, withDone) {
  return data.categories.map(c => [c, listText(c.groups, withHours, withDone)]).filter(([, t]) => t)
    .map(([c, t]) => `==== ${c.name.toUpperCase()} ====\n\n${t}`).join('\n\n');
}
function copyListDialog(title, groups, names = true) {
  const opts = { hours: false, done: false };
  const text = () => groups ? listText(groups, opts.hours, opts.done, names) : listTextAll(opts.hours, opts.done);
  const count = t => t.split('\n').filter(l => l.startsWith('- ')).length;
  dialog(title, `<div class="chips"><button class="chip on" data-h="0">Solo nombres</button><button class="chip" data-h="1">Con horas</button></div>
    <label class="check"><input type="checkbox" id="cDone"> Incluir los de la papelera (con ✓)</label>
    <div class="small" id="cCount"></div><pre class="listprev" id="cPrev"></pre>`,
    [{ label: 'Cancelar' }, { label: 'Copiar', cls: 'fill', fn: async () => {
      const t = text();
      try { await navigator.clipboard.writeText(t); }
      catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      toast(`Copiada la lista: ${plural(count(t), 'juego', 'juegos')}`);
    } }],
    d => {
      const upd = () => { const t = text(); d.querySelector('#cPrev').textContent = t || '—';
        d.querySelector('#cCount').textContent = count(t) ? `Así quedará (${plural(count(t), 'juego', 'juegos')}):` : 'No hay juegos que copiar'; };
      d.querySelectorAll('.chip[data-h]').forEach(ch => ch.onclick = () => {
        d.querySelectorAll('.chip[data-h]').forEach(x => x.classList.remove('on')); ch.classList.add('on'); opts.hours = ch.dataset.h === '1'; upd(); });
      d.querySelector('#cDone').onchange = e => { opts.done = e.target.checked; upd(); };
      upd();
    });
}

function renderCat(c) {
  const gs = catGames(c), done = gs.filter(j => j.done).length, h = Hours.pending(gs), any = c.groups.some(g => g.expanded);
  const f = [st.filter[c.id], { si: 'los que tengo', no: 'por comprar' }[st.own[c.id]]].filter(Boolean).join(' · '), plats = catPlatforms(c);
  st.sel = new Set([...st.sel].filter(id => gs.some(j => j.id === id && !j.done)));
  const body = c.groups.length ? c.groups.filter(g => shown(c, g)).map(g =>
    `<section id="grp-${g.id}">${groupHeader(c, g)}<div class="games">${groupGames(c, g)}</div><div class="adder">${adder(g)}</div></section>`).join('')
    : `<div class="empty">${ic('folder')}<h2>Esta categoría está vacía</h2><p>Crea grupos (General, Terror, AAA…) o pega una nota que ya tengas.</p>
      <p><button class="btn fill" data-a="newGroup">Crear grupo</button></p><p><button class="btn" data-a="paste" data-id="${c.id}">Pegar lista de juegos</button></p></div>`;
  return `${selecting() ? selectionBar() : ''}<div class="top${selecting() ? ' hidden' : ''}"><button class="ib" data-a="home" aria-label="Volver">${ic('back')}</button>
    <div class="title"><h1>${esc(c.name)}</h1><div class="sub" id="catsub">${plural(gs.length - done, 'pendiente', 'pendientes')}${h ? ' · ' + h : ''}</div></div>
    ${plats.length || f || gs.some(j => !j.done && j.owned) ? `<button class="ib ${f ? 'on' : ''}" data-a="filterMenu" aria-label="Filtrar por plataforma">${ic('filter')}</button>` : ''}
    <button class="ib ${c.sort ? 'on' : ''}" data-a="sortMenu" aria-label="Ordenar">${ic('sort')}</button>
    <button class="ib" data-a="toggleView" aria-label="${settings.covers ? 'Ver en lista' : 'Ver carátulas'}" title="${settings.covers ? 'Ver en lista' : 'Ver carátulas'}">${ic(settings.covers ? 'list' : 'grid')}</button>
    ${c.groups.length ? `<button class="ib" data-a="allGroups" aria-label="${any ? 'Cerrar' : 'Abrir'} todos los grupos">${ic(any ? 'less' : 'moreU')}</button>` : ''}
    <button class="ib" data-a="catScreenMenu" aria-label="Más opciones">${ic('more')}</button></div>
    ${f ? `<div class="filterbar">${ic('filter')}<span style="flex:1">Solo ${esc(f)} · ${plural(gs.filter(j => !j.done && matches(c, j)).length, 'juego', 'juegos')}</span>
      <button class="ib" data-a="clearFilter" aria-label="Quitar filtro">${ic('close')}</button></div>` : ''}
    <main>${body}</main>
    <div class="fabs"><button class="fab sec" data-a="newGroup">${ic('add')}Grupo</button>
    ${c.groups.length ? `<button class="fab" data-a="newGame">${ic('add')}Juego</button>` : ''}</div>`;
}

/** Tras añadir rápido, solo se repinta ese grupo: el cuadro de texto sigue con el teclado abierto. */
function refreshGroup(gid) {
  const c = cat(st.catId), g = findGroup(gid)?.group, sec = document.getElementById('grp-' + gid);
  if (!c || !g || !sec) return render();
  sec.querySelector('.ghead').outerHTML = groupHeader(c, g);
  sec.querySelector('.games').innerHTML = groupGames(c, g);
  const gs = catGames(c), h = Hours.pending(gs), sub = $('#catsub');
  if (sub) sub.textContent = plural(gs.filter(j => !j.done).length, 'pendiente', 'pendientes') + (h ? ' · ' + h : '');
}

function renderTrash() {
  const cnts = [false, true].map(x => allGames().filter(o => o.game.done && o.game.dropped === x).length), dr = !!st.dropped, n = cnts[+dr];
  let body = '';
  data.categories.forEach(c => {
    const cnt = c.groups.flatMap(g => g.games).filter(inTrash).length; if (!cnt) return;
    body += `<div class="sechead"><h3>${esc(c.name)}</h3><button class="btn" data-a="emptyCat" data-id="${c.id}">Vaciar (${cnt})</button></div>`;
    c.groups.forEach(g => {
      const d = g.games.filter(inTrash); if (!d.length) return;
      body += `<div class="ghead"><span class="name" style="padding-left:8px">${esc(g.name)}</span>
        <button class="btn" data-a="restoreGroup" data-id="${g.id}">Recuperar todos</button></div>`;
      body += d.map(j => `<div class="row"><span class="tick" style="color:var(--${dr ? 'outline' : 'tertiary'})">${ic(dr ? 'trash' : 'done')}</span>
        <div class="t done-t">${esc(j.title)}</div>${scoreTags(j)}
        <button class="ib" data-a="tick" data-id="${j.id}" aria-label="Recuperar ${esc(j.title)}" style="color:var(--primary)">${ic('restore')}</button>
        <button class="ib" data-a="delGame" data-id="${j.id}" aria-label="Borrar para siempre ${esc(j.title)}" style="color:var(--error)">${ic('trash')}</button></div>`).join('');
    });
  });
  return `<div class="top"><button class="ib" data-a="home" aria-label="Volver">${ic('back')}</button>
    <div class="title"><h1>Papelera</h1><div class="sub">${dr ? plural(n, 'juego eliminado', 'juegos eliminados') : plural(n, 'juego completado', 'juegos completados')}</div></div>
    ${n ? `<button class="btn" data-a="emptyAll">Vaciar</button>` : ''}</div>
    <main><div class="chips" style="padding:0 12px"><button class="chip ${dr ? '' : 'on'}" data-a="trashTab" data-id="0">Completados (${cnts[0]})</button><button class="chip ${dr ? 'on' : ''}" data-a="trashTab" data-id="1">Eliminados (${cnts[1]})</button></div>
    ${n ? body : `<div class="empty">${ic('trash')}<h2>No hay juegos ${dr ? 'eliminados' : 'completados'}</h2><p>${dr ? 'Los que quites con el icono de la papelera vendrán aquí. No cuentan como completados ni salen en el historial.' : 'Cuando taches un juego vendrá aquí, ordenado por su categoría y grupo.'}</p></div>`}</main>`;
}

function renderDups() {
  const sets = Dups.find();
  const ids = new Set(sets.flat().map(o => o.game.id));
  st.dupRemove = new Set([...st.dupRemove].filter(id => ids.has(id)));
  const r = st.dupRemove;
  const body = sets.map(set => `<div class="ghead"><div style="flex:1;padding-left:8px"><div class="name">${esc(set[0].game.title)}</div>
      <div class="small">Aparece ${set.length} veces</div></div><button class="btn" data-a="dupFirst" data-id="${set[0].game.id}">Dejar el 1.º</button></div>` +
    set.map(o => { const j = o.game, m = r.has(j.id);
      const det = [j.done && 'en la papelera', j.platform, j.hours && j.hours + 'h', j.meta != null && 'crítica ' + j.meta,
        j.user != null && 'usuarios ' + Scores.fmtUser(j.user), j.steam != null && 'Steam ' + j.steam + '%'].filter(Boolean);
      return `<div class="occ ${m ? 'marked' : ''}" data-a="dupToggle" data-id="${j.id}"><div class="w"><div style="font-weight:600">${esc(o.cat.name)} › ${esc(o.group.name)}</div>
        <div class="small">${esc(j.title)}${det.length ? ' · ' + esc(det.join(' · ')) : ''}</div>${m ? '<div class="gone">Se borrará</div>' : ''}</div>
        <span class="ib" style="color:${m ? 'var(--error)' : 'var(--outline)'}">${ic('trash')}</span></div>`; }).join('')).join('');
  return `<div class="top"><button class="ib" data-a="home" aria-label="Volver">${ic('back')}</button>
    <div class="title"><h1>Repetidos</h1><div class="sub">${sets.length ? plural(sets.length, 'juego repetido', 'juegos repetidos') : 'Ninguno'}</div></div></div>
    <main>${sets.length ? `<div class="note">Toca las copias que quieras borrar. Si no marcas nada, todo se queda tal cual.</div>${body}` :
      `<div class="empty">${ic('copy')}<h2>No hay juegos repetidos</h2><p>Se comparan los nombres sin tener en cuenta mayúsculas, tildes ni lo que vaya entre paréntesis.</p></div>`}</main>
    ${sets.length ? `<div class="fabs" style="left:16px;justify-content:flex-end;align-items:center">
      <span class="small" style="flex:1;background:var(--s-high);padding:8px 12px;border-radius:12px">${r.size ? plural(r.size, 'marcado', 'marcados') : 'Nada marcado'}</span>
      ${r.size ? `<button class="fab sec" data-a="dupClear">Desmarcar</button>` : ''}
      <button class="fab" data-a="dupDelete" ${r.size ? '' : 'disabled style="opacity:.5"'}>${ic('trash')}Borrar</button></div>` : ''}`;
}

// ---------------------------------------------------------------- Hojas, diálogos y avisos
let toastTimer;
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button id="undo">Deshacer</button>' : ''}`;
  t.classList.add('show');
  if (undo) $('#undo').onclick = () => { t.classList.remove('show'); undo(); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), undo ? 5000 : 2500);
}
function closeOverlay() { const o = $('#overlay'); o.className = ''; o.innerHTML = ''; }
$('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeOverlay(); });

/** Hoja inferior con opciones: items = [{label, icon, fn, danger, checked, header}] */
function sheet(items) {
  const o = $('#overlay');
  o.className = 'show';
  o.innerHTML = `<div class="sheet"><div class="grab"></div>${items.map((it, i) => it.header ? `<h4>${esc(it.header)}</h4>` :
    `<button class="mi ${it.danger ? 'danger' : ''}" data-i="${i}">${it.icon ? ic(it.icon) : ''}<span>${esc(it.label)}</span>${it.checked ? `<span class="chk">${ic('check')}</span>` : ''}</button>`).join('')}</div>`;
  o.querySelectorAll('.mi').forEach(b => b.onclick = () => { closeOverlay(); items[+b.dataset.i].fn(); });
}

/** Diálogo: buttons = [{label, fn, cls, keep}] ; fn recibe el diálogo y si devuelve false no se cierra. */
function dialog(title, content, buttons, onMount) {
  const o = $('#overlay');
  o.className = 'show center';
  o.innerHTML = `<div class="dlg" role="dialog" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="content">${content}</div>
    <div class="btns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-b="${i}" ${b.style ? `style="${b.style}"` : ''}>${b.label}</button>`).join('')}</div></div>`;
  const d = o.querySelector('.dlg');
  d.querySelectorAll('[data-b]').forEach(el => el.onclick = () => { const b = buttons[+el.dataset.b]; if (!b.fn || b.fn(d) !== false) closeOverlay(); });
  onMount && onMount(d);
  const first = d.querySelector('[autofocus]'); first && setTimeout(() => first.focus(), 50);
  return d;
}
function ask(title, label, initial, okLabel, fn) {
  dialog(title, `<label class="field"><span>${esc(label)}</span><input id="dlgIn" value="${esc(initial)}" autofocus autocapitalize="sentences"></label>`,
    [{ label: 'Cancelar' }, { label: okLabel, cls: 'fill', fn: d => { const v = d.querySelector('#dlgIn').value.trim(); if (!v) return false; fn(v); } }],
    d => d.querySelector('#dlgIn').addEventListener('keydown', e => { if (e.key === 'Enter') d.querySelector('[data-b="1"]').click(); }));
}
function confirmDlg(title, text, okLabel, fn) { dialog(title, `<p>${esc(text)}</p>`, [{ label: 'Cancelar' }, { label: okLabel, cls: 'danger', fn }]); }

function platformField(value, id = 'plat') {
  const custom = Platforms.custom(), known = !value || Platforms.all.includes(value) || custom.includes(value);
  const opt = p => `<option ${p === value ? 'selected' : ''}>${esc(p)}</option>`;
  return `<label class="field"><span>Plataforma</span><select id="${id}">
    <option value="" ${!value ? 'selected' : ''}>Sin plataforma</option>
    <optgroup label="Más recientes">${Platforms.newest.map(opt).join('')}</optgroup>
    <optgroup label="Sony">${Platforms.sony.map(opt).join('')}</optgroup>
    <optgroup label="Nintendo">${Platforms.nintendo.map(opt).join('')}</optgroup>
    <optgroup label="Xbox">${Platforms.xbox.map(opt).join('')}</optgroup>
    ${custom.length ? `<optgroup label="Tus plataformas">${custom.map(opt).join('')}</optgroup>` : ''}
    <option value="__otro__" ${known ? '' : 'selected'}>Otro…</option></select></label>
    <label class="field ${known ? 'hidden' : ''}" id="${id}OtroBox"><span>Escribe la plataforma</span>
    <input id="${id}Otro" value="${known ? '' : esc(value)}" placeholder="PC, Steam Deck, Mega Drive…" autocapitalize="words"></label>`;
}
function wirePlatform(d, id = 'plat') {
  const sel = d.querySelector('#' + id), box = d.querySelector(`#${id}OtroBox`);
  sel.onchange = () => { box.classList.toggle('hidden', sel.value !== '__otro__'); if (sel.value === '__otro__') d.querySelector(`#${id}Otro`).focus(); };
}
const readPlatform = (d, id = 'plat') => { const v = d.querySelector('#' + id).value; return (v === '__otro__' ? d.querySelector(`#${id}Otro`).value : v).trim(); };

/** Grupo en el que «está» el usuario: el desplegado que más ocupa en pantalla. */
function currentGroup(c) {
  const exp = c.groups.filter(g => g.expanded && shown(c, g));
  if (exp.length === 1) return exp[0].id;
  const area = new Map(), H = innerHeight;
  document.querySelectorAll('[data-gid]').forEach(el => {
    const gid = +el.dataset.gid; if (!exp.some(g => g.id === gid)) return;
    const r = el.getBoundingClientRect(); const v = Math.min(r.bottom, H) - Math.max(r.top, 0);
    if (v > 0) area.set(gid, (area.get(gid) || 0) + v);
  });
  let best = null, max = 0; area.forEach((v, k) => { if (v > max) { max = v; best = k; } });
  return best ?? (c.groups.some(g => g.id === st.lastGroup[c.id]) ? st.lastGroup[c.id] : (exp[0] || c.groups[0]).id);
}

function gameDialog(c, game, gid) {
  const isNew = !game, j = game || {};
  const enc = encodeURIComponent;
  // Si el juego ya tiene su ficha de HowLongToBeat (la guarda el móvil), se abre directamente para puntuarlo
  const links = t => `<a href="${j.link && t === j.title ? esc(j.link) : `https://howlongtobeat.com/?q=${enc(t)}`}" target="_blank" rel="noopener">${ic('timer')}HowLongToBeat</a>
    <a href="https://www.metacritic.com/search/${enc(noColon(t))}/?category=13" target="_blank" rel="noopener">${ic('star')}Metacritic</a>
    <a href="https://store.steampowered.com/search/?term=${enc(noColon(t))}&category1=998" target="_blank" rel="noopener">${ic('thumb')}Steam</a>`;
  const group = findGroup(gid)?.group;
  const sorted = !!c.sort;
  dialog(isNew ? 'Añadir juego' : 'Editar juego', `
    <label class="field"><span>Nombre del juego</span>${isNew
      ? `<textarea id="gTitle" rows="1" autofocus placeholder="Hades · o pega varios, uno por línea"></textarea><div class="hint" id="gLines">Puedes pegar varios, uno por línea</div>`
      : `<input id="gTitle" value="${esc(j.title)}">`}</label>
    <label class="field"><span>Horas (opcional)</span><input id="gHours" value="${esc(j.hours || '')}" placeholder="30 · 25-50 · 2,5" inputmode="decimal"></label>
    <div class="three"><label class="field"><span>Crítica</span><input id="gMeta" inputmode="numeric" placeholder="0-100" value="${j.meta ?? ''}"></label>
      <label class="field"><span>Usuarios</span><input id="gUser" inputmode="numeric" placeholder="0-100" value="${j.user != null ? Scores.fmtUser(j.user) : ''}"></label>
      <label class="field"><span>Steam %</span><input id="gSteam" inputmode="numeric" placeholder="0-100" value="${j.steam ?? ''}"></label></div>
    <div class="links" id="gLinks">${links(j.title || '')}</div>
    <button class="btn hltbbtn" type="button" id="gTrailer">${ic('play')}Tráiler en YouTube</button>
    <div class="chips hidden" id="gTrailerOpts"><button class="chip" type="button" data-t="views">El más visto</button>
      <button class="chip" type="button" data-t="new">El más reciente</button><button class="chip" type="button" data-t="search">Buscarlo yo</button></div>
    ${isNew ? '' : `<a class="btn hltbbtn" id="gHltb" target="_blank" rel="noopener"
      href="${j.link ? esc(j.link) : `https://howlongtobeat.com/?q=${encodeURIComponent(j.title)}`}">${ic('open')}Abrir en HowLongToBeat (puntuar)</a>`}
    ${j.cover ? `<div class="cvrow" id="gCover"><div class="cv mini">${coverImg(j)}</div><span>Carátula de HowLongToBeat</span>
      <button class="btn" type="button" id="gCoverDel">Quitar</button></div>` : ''}
    ${!isNew && self.G2PHost?.available ? `<button class="btn hltbbtn" type="button" id="gAuto">${ic('globe')}Completar los datos que faltan</button>${j.cover || j.link || j.hours || j.meta != null || j.steam != null ? '<button class="btn" type="button" id="gRedo" style="width:100%">Son de otro juego: borrarlos y buscar de nuevo</button>' : ''}` : ''}
    ${platformField(j.platform || '')}
    <div class="chips" id="gOwned"><button class="chip ${j.owned === 'si' ? 'on' : ''}" type="button" data-o="si">${ic('owned')}Ya lo tengo</button>
      <button class="chip ${j.owned === 'no' ? 'on' : ''}" type="button" data-o="no">${ic('cart')}Por comprar</button></div>
    <label class="field"><span>Fecha de salida (opcional)</span><input id="gRelease" type="date" value="${esc(j.release || '')}"></label>
    <label class="field"><span>Notas</span><textarea id="gNote" rows="2" placeholder="Versión recomp, voy por el capítulo 4…">${esc(j.note || '')}</textarea></label>
    <div class="lbl">Color de la fila</div>${colorPicker(j.color || '')}
    ${c.groups.length > 1 ? `<div class="small" style="margin-top:8px">Grupo</div><div class="chips" id="gGroups">${c.groups.map(g =>
      `<button class="chip ${g.id === gid ? 'on' : ''}" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>` : ''}`,
    [...(isNew ? [] : [
      { label: ic('trash'), cls: 'danger', fn: () => change(`«${j.title}» a la papelera, en Eliminados`, () => dropGames([j])) },
      ...(sorted ? [] : [
        { label: ic('up'), fn: () => { move(group.games, group.games.indexOf(j), -1); commit(); return false; } },
        { label: ic('down'), fn: () => { move(group.games, group.games.indexOf(j), 1); commit(); return false; } }]),
      { label: '', style: 'flex:1;padding:0;pointer-events:none' }]),
    { label: 'Cancelar' },
    { label: isNew ? 'Añadir' : 'Guardar', cls: 'fill', fn: d => {
      const v = id => d.querySelector(id).value;
      const target = +(d.querySelector('#gGroups .chip.on')?.dataset.g || gid);
      const title = v('#gTitle');
      if (isNew && title.split('\n').filter(x => x.trim()).length > 1) {
        const n = addMany(target, title); st.lastGroup[c.id] = target; findGroup(target).group.expanded = true; commit();
        toast(n ? `Añadidos ${plural(n, 'juego', 'juegos')}` : 'Ya estaban todos en el grupo'); return;
      }
      const meta = v('#gMeta').trim() ? Scores.parseMeta(v('#gMeta')) : null, user = v('#gUser').trim() ? Scores.parseUser(v('#gUser')) : null,
        steam = v('#gSteam').trim() ? Scores.parseSteam(v('#gSteam')) : null;
      const bad = [['#gMeta', meta], ['#gUser', user], ['#gSteam', steam]].filter(([id, x]) => v(id).trim() && x == null);
      d.querySelectorAll('.three .field').forEach(f => f.classList.remove('bad'));
      if (bad.length) { bad.forEach(([id]) => d.querySelector(id).closest('.field').classList.add('bad')); return false; }
      let t = title.trim(), h = v('#gHours').trim();
      if (!t) return false;
      if (!h) { const p = NoteParser.parseLine(t); t = p.title; h = p.hours; }
      const platform = readPlatform(d);
      const extra = { note: v('#gNote').trim(), release: v('#gRelease'), owned: d.querySelector('#gOwned .chip.on')?.dataset.o || '', color: d.querySelector('#gColors .cdot.on')?.dataset.c || '' };
      if (isNew) {
        const nj = newGame(t, h, { meta, user, steam, platform, ...extra }); findGroup(target).group.games.push(nj); gamesAdded([nj.id]);
        st.lastGroup[c.id] = target; findGroup(target).group.expanded = true;
      } else {
        Object.assign(j, { title: t, hours: Hours.normalize(h), meta, user, steam, platform, ...extra });
        if (d.querySelector('#gCover')?.dataset.del) j.cover = '';
        if (target !== gid) { group.games = group.games.filter(x => x.id !== j.id); findGroup(target).group.games.push(j); }
      }
      commit();
    } }],
    d => {
      wirePlatform(d);
      d.querySelectorAll('#gOwned .chip').forEach(ch => ch.onclick = () => { const on = !ch.classList.contains('on');
        d.querySelectorAll('#gOwned .chip').forEach(x => x.classList.remove('on')); ch.classList.toggle('on', on); });
      const au = d.querySelector('#gAuto'), re = d.querySelector('#gRedo');
      if (re) re.onclick = () => { d.querySelector('.btn.fill').click(); if ($('#overlay').className) return;
        change(`Buscando de nuevo los datos de «${j.title}»`, () => { const x = findGame(j.id).game; Object.assign(x, { hours: '', meta: null, user: null, steam: null, cover: '', link: '', release: '' }); }); AutoFill.enqueue([j.id]); };
      if (au) au.onclick = () => { d.querySelector('.btn.fill').click(); if ($('#overlay').className) return;   // guarda antes lo cambiado
        AutoFill.sitesFor(j).length ? AutoFill.enqueue([j.id]) : toast(`A «${j.title}» no le falta ningún dato`); };
      // Tráiler: el programa de Windows trae los resultados de YouTube y aquí se elige; se abre en el navegador
      const tb = d.querySelector('#gTrailer'), topts = d.querySelector('#gTrailerOpts');
      tb.onclick = () => topts.classList.toggle('hidden');
      topts.querySelectorAll('.chip').forEach(ch => ch.onclick = async () => {
        const t = NoteParser.parseLine(d.querySelector('#gTitle').value.split('\n')[0]).title.trim();
        if (!t) return;
        topts.classList.add('hidden');
        const T = self.G2PTrailer, search = T.searchUrlEs(t);
        if (ch.dataset.t === 'search' || !self.G2PHost?.available) { window.open(search, '_blank'); return; }
        tb.disabled = true; const old = tb.innerHTML; tb.innerHTML = ic('play') + 'Buscando el tráiler…';
        let v = null;
        // Primero en español; si no hay, en inglés
        try { const r = await G2PHost.ask('trailerPage', { url: search }); if (r.ok && r.data) v = T.pickSpanish(T.parse(r.data), t, ch.dataset.t); } catch { }
        if (!v) try { const r = await G2PHost.ask('trailerPage', { url: T.searchUrl(t) }); if (r.ok && r.data) v = T.pick(T.parse(r.data), t, ch.dataset.t); } catch { }
        tb.disabled = false; tb.innerHTML = old;
        if (!v) toast('No he podido elegir uno: te abro la búsqueda');
        window.open(v ? T.watchUrl(v.id) : search, '_blank');
      });
      d.querySelectorAll('#gColors .cdot').forEach(b => b.onclick = () => {
        d.querySelectorAll('#gColors .cdot').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
      const del = d.querySelector('#gCoverDel');
      if (del) del.onclick = () => { const r = d.querySelector('#gCover'); r.dataset.del = '1'; r.style.display = 'none'; };
      d.querySelectorAll('#gGroups .chip').forEach(ch => ch.onclick = () => { d.querySelectorAll('#gGroups .chip').forEach(x => x.classList.remove('on')); ch.classList.add('on'); });
      const ti = d.querySelector('#gTitle');
      ti.addEventListener('input', () => {
        d.querySelector('#gLinks').innerHTML = links(NoteParser.parseLine(ti.value.split('\n')[0]).title);
        const n = ti.value.split('\n').filter(x => x.trim()).length, hint = d.querySelector('#gLines');
        if (hint) { hint.textContent = n > 1 ? `Se añadirán ${n} juegos, uno por línea` : 'Puedes pegar varios, uno por línea';
          d.querySelector('.btn.fill').textContent = n > 1 ? `Añadir ${n}` : 'Añadir'; }
      });
    });
}

function importDialog(fixedCat) {
  const c = fixedCat ? cat(fixedCat) : null;
  let target = c ? c.id : (st.catId || data.categories[0]?.id || -1);
  dialog(c ? `Pegar en «${c.name}»` : 'Importar lista', `
    <label class="field"><span>Pega aquí tu nota</span><textarea id="nota" rows="7" autofocus placeholder="NEXT\n- The Forgotten City 6h\n- Castlevania 20-25h"></textarea></label>
    <label class="check"><input type="checkbox" id="asGroups" checked>Las líneas sin guion son nombres de grupo</label>
    <div class="small" id="preview"></div>
    ${c ? '' : `<div class="small" style="margin-top:10px">¿En qué categoría?</div><div class="chips" id="cats">
      ${data.categories.map(x => `<button class="chip ${x.id === target ? 'on' : ''}" data-c="${x.id}">${esc(x.name)}</button>`).join('')}
      <button class="chip ${target === -1 ? 'on' : ''}" data-c="-1">${ic('add')}Nueva…</button></div>
      <label class="field ${target === -1 ? '' : 'hidden'}" id="newCatBox"><span>Nombre de la categoría nueva</span><input id="newCatName"></label>`}
    <div class="small">Si un grupo ya existe, los juegos se añaden a él y no se repiten.</div>`,
    [{ label: 'Cancelar' }, { label: 'Importar', cls: 'fill', fn: d => {
      const parsed = NoteParser.parse(d.querySelector('#nota').value, d.querySelector('#asGroups').checked);
      if (!parsed.some(g => g.games.length)) return false;
      let id = target;
      if (id === -1) { const n = d.querySelector('#newCatName').value.trim(); if (!n) return false; id = nid(); data.categories.push({ id, name: n, sort: 0, groups: [] }); }
      const [ng, nj] = importInto(id, parsed);
      st.screen = 'cat'; st.catId = id; commit();
      toast(!ng && !nj ? 'No había nada nuevo que añadir' : `Añadidos ${plural(nj, 'juego', 'juegos')}${ng ? ` en ${plural(ng, 'grupo nuevo', 'grupos nuevos')}` : ''}`);
    } }],
    d => {
      const upd = () => {
        const p = NoteParser.parse(d.querySelector('#nota').value, d.querySelector('#asGroups').checked), n = p.reduce((a, g) => a + g.games.length, 0);
        d.querySelector('#preview').textContent = !d.querySelector('#nota').value.trim() ? '' : n ? `Se leerán ${plural(n, 'juego', 'juegos')} en ${plural(p.length, 'grupo', 'grupos')}: ` +
          p.map(g => `${g.name} (${g.games.length})`).join(', ') : 'No he encontrado juegos. Cada juego debe ir en una línea que empiece por «-».';
      };
      d.querySelector('#nota').oninput = upd; d.querySelector('#asGroups').onchange = upd;
      d.querySelectorAll('#cats .chip').forEach(ch => ch.onclick = () => {
        target = +ch.dataset.c; d.querySelectorAll('#cats .chip').forEach(x => x.classList.toggle('on', x === ch));
        d.querySelector('#newCatBox').classList.toggle('hidden', target !== -1);
      });
    });
}

// ---------------------------------------------------------------- Copias de seguridad
async function shareOrDownload(name, text, type) {
  const file = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function restoreDialog(incoming) {
  const n = incoming.categories.reduce((a, c) => a + catGames(c).length, 0);
  dialog('Restaurar copia', `<p>La copia tiene ${plural(incoming.categories.length, 'categoría', 'categorías')} y ${plural(n, 'juego', 'juegos')}.</p>
    <p>• <b>Reemplazar:</b> borra lo que tienes ahora y deja solo la copia.<br>• <b>Combinar:</b> añade lo que falte sin repetir juegos.</p>`,
    [{ label: 'Cancelar' }, { label: 'Combinar', fn: () => change('Copia combinada con tus listas', () => mergeData(incoming)) },
     { label: 'Reemplazar', cls: 'fill', fn: () => change('Copia restaurada', () => { data = incoming; st.screen = 'home'; }) }]);
}
$('#fileInput').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { restoreDialog(decode(await f.text())); } catch { toast('Ese archivo no es una copia de Games2Play'); }
});

// ---------------------------------------------------------------- Acciones
const A = {
  home() { st.screen = 'home'; st.quick = null; st.sel.clear(); render(); scrollTo(0, 0); },
  openCat(id) { st.screen = 'cat'; st.catId = +id; st.quick = null; render(); scrollTo(0, 0); },
  openSearch() { st.search = ''; $('#app').innerHTML = ''; render(); },
  closeSearch() { st.search = null; $('#app').innerHTML = ''; render(); },
  trashTab(x) { st.dropped = x === '1'; render(); },
  openTrash() { const all = allGames(); st.dropped = !all.some(o => o.game.done && !o.game.dropped) && all.some(o => o.game.dropped); st.screen = 'trash'; st.search = null; render(); scrollTo(0, 0); },
  hideHint() { ls.set('g2p-hint', 'no'); render(); },
  toggleView() { settings.covers = !settings.covers; saveSettings(); render(); },
  theme() { settings.theme = (settings.theme + 1) % 3; saveSettings(); render(); toast('Tema ' + ['automático', 'claro', 'oscuro'][settings.theme]); },
  newCat() { ask('Nueva categoría', 'Nombre (p. ej. Juegos por salir)', '', 'Crear', v => { const id = nid(); data.categories.push({ id, name: v, sort: 0, groups: [] }); A.openCat(id); save(); }); },
  paste(id) { importDialog(+id || null); },
  driveDlg() { driveDialog(); },
  homeMenu() {
    sheet([
      ...(self.G2PSync?.state().available ? [{ label: 'Google Drive (sincronizar con el móvil)', icon: 'cloudOk', fn: () => driveDialog() }] : []),
      { label: 'Pegar una nota', icon: 'paste', fn: () => importDialog(null) },
      ...autoMenu(data.categories.flatMap(c => c.groups)),
      { label: 'Buscar repetidos', icon: 'copy', fn: () => { st.screen = 'dups'; st.dupRemove = new Set(); render(); } },
      { label: 'Copiar todo como lista', icon: 'copy', fn: () => copyListDialog('Copiar todas las listas', null) },
      { label: 'Exportar copia de seguridad', icon: 'save', fn: () => shareOrDownload(`Games2Play-copia-${today()}.json`, encode(data), 'application/json') },
      { label: 'Restaurar copia de seguridad', icon: 'upload', fn: () => $('#fileInput').click() },
      { label: 'Guardar todo como texto', icon: 'text', fn: () => shareOrDownload(`Games2Play-${today()}.txt`,
        data.categories.map(c => `==== ${c.name.toUpperCase()} ====\n\n` + NoteParser.exportCategory(c)).join('\n'), 'text/plain') },
    ]);
  },
  catMenu(id) {
    const c = cat(+id), i = data.categories.indexOf(c);
    sheet([{ header: c.name },
      { label: 'Cambiar nombre', icon: 'edit', fn: () => ask('Cambiar nombre', 'Nombre', c.name, 'Guardar', v => { c.name = v; commit(); }) },
      ...(i > 0 ? [{ label: 'Subir', icon: 'up', fn: () => { move(data.categories, i, -1); commit(); } }] : []),
      ...(i < data.categories.length - 1 ? [{ label: 'Bajar', icon: 'down', fn: () => { move(data.categories, i, 1); commit(); } }] : []),
      { label: 'Eliminar', icon: 'trash', danger: true, fn: () => confirmDlg(`¿Eliminar «${c.name}»?`,
        `Se borrarán ${plural(c.groups.length, 'grupo', 'grupos')} y ${plural(catGames(c).length, 'juego', 'juegos')}. Podrás deshacerlo justo después.`, 'Eliminar',
        () => change('Categoría eliminada', () => { data.categories = data.categories.filter(x => x !== c); })) }]);
  },
  catScreenMenu() {
    const c = cat(st.catId), done = catGames(c).filter(j => j.done).length;
    sheet([
      { label: 'Nuevo grupo', icon: 'folder', fn: A.newGroup },
      { label: 'Pegar lista de juegos', icon: 'paste', fn: () => importDialog(c.id) },
      { label: 'Copiar lista', icon: 'copy', fn: () => copyListDialog(`Copiar «${c.name}»`, c.groups) },
      { label: 'Marcar varios juegos', icon: 'boxOn', fn: () => { st.selMode = true; render(); } },
      { label: '¿A qué juego?', icon: 'dice', fn: () => pickDialog(c.id) },
      ...autoMenu(c.groups),
      { label: 'Compartir como texto', icon: 'share', fn: async () => {
        const text = NoteParser.exportCategory(c);
        if (navigator.share) { try { await navigator.share({ title: c.name, text }); } catch { } }
        else { try { await navigator.clipboard.writeText(text); toast('Lista copiada'); } catch { toast('No se pudo copiar'); } } } },
      { label: 'Papelera' + (done ? ` (${done})` : ''), icon: 'trash', fn: A.openTrash },
      { label: 'Buscar repetidos', icon: 'copy', fn: () => { st.screen = 'dups'; st.dupRemove = new Set(); render(); } },
      { label: 'Cambiar nombre', icon: 'edit', fn: () => ask('Cambiar nombre', 'Nombre', c.name, 'Guardar', v => { c.name = v; commit(); }) },
      { label: 'Eliminar categoría', icon: 'trash', danger: true, fn: () => confirmDlg(`¿Eliminar «${c.name}»?`,
        `Se borrarán ${plural(c.groups.length, 'grupo', 'grupos')} y ${plural(catGames(c).length, 'juego', 'juegos')}. Podrás deshacerlo justo después.`, 'Eliminar',
        () => change('Categoría eliminada', () => { data.categories = data.categories.filter(x => x !== c); st.screen = 'home'; })) }]);
  },
  sortMenu() {
    const c = cat(st.catId);
    sheet([{ header: 'Ordenar juegos' }, ...SORTS.map(([l], i) => ({ label: l, checked: (c.sort || 0) === i, fn: () => { c.sort = i; commit(); } }))]);
  },
  filterMenu() {
    const c = cat(st.catId), f = st.filter[c.id];
    sheet([{ header: 'Filtrar' }, ...[['si', 'Ya los tengo', 'owned'], ['no', 'Por comprar', 'cart']].map(([k, l, i]) => ({ label: l, icon: i, checked: st.own[c.id] === k,
        fn: () => { if (st.own[c.id] === k) delete st.own[c.id]; else st.own[c.id] = k; render(); } })),
      { header: 'Plataforma' }, { label: 'Todas', checked: !f, fn: () => { delete st.filter[c.id]; render(); } },
      ...catPlatforms(c).map(([p, n]) => ({ label: `${p} (${n})`, checked: f === p, fn: () => { st.filter[c.id] = p; render(); } }))]);
  },
  clearFilter() { delete st.filter[st.catId]; delete st.own[st.catId]; render(); },
  allGroups() { const c = cat(st.catId), any = c.groups.some(g => g.expanded); c.groups.forEach(g => { g.expanded = !any; }); commit(); },
  toggleGroup(id) { const g = findGroup(+id).group; g.expanded = !g.expanded; if (!g.expanded && st.quick === g.id) st.quick = null; commit(); },
  newGroup() {
    const c = cat(st.catId);
    ask('Nuevo grupo', 'Nombre (p. ej. Terror, NEXT, AAA)', '', 'Crear', v => {
      const g = { id: nid(), name: v, expanded: true, games: [] }; c.groups.push(g); st.lastGroup[c.id] = g.id; st.quick = g.id; commit();
      const sec = document.getElementById('grp-' + g.id); sec && sec.scrollIntoView({ block: 'center' });
      const q = $('#quick'); q && q.focus();
    });
  },
  newGame() { const c = cat(st.catId); gameDialog(c, null, currentGroup(c)); },
  edit(id) { const f = findGame(+id); if (!f) return; if (st.screen !== 'cat' || f.cat.id !== st.catId) {
      if (f.game.done) { st.search = null; const dr = f.game.dropped; A.openTrash(); st.dropped = dr; return render(); } f.group.expanded = true; st.search = null; st.screen = 'cat'; st.catId = f.cat.id; st.flash = f.game.id; return commit(); }
    if (selecting()) return toggleSel(+id);
    gameDialog(f.cat, f.game, f.group.id); },
  tick(id) {
    const f = findGame(+id); if (!f) return;
    if (selecting() && st.screen === 'cat') return toggleSel(+id);
    change(f.game.done ? `«${f.game.title}» recuperado` : `«${f.game.title}» completado`, () => setDone([f.game], !f.game.done));
  },
  delGame(id) { const f = findGame(+id); change(`«${f.game.title}» borrado`, () => { f.group.games = f.group.games.filter(j => j !== f.game); }); },
  emptyAll() { confirmDlg(st.dropped ? '¿Vaciar los eliminados?' : '¿Vaciar los completados?', `Se borrarán de la papelera ${plural(allGames().filter(o => inTrash(o.game)).length, 'juego', 'juegos')}.${st.dropped ? '' : ' En el historial seguirán guardados.'}`, 'Vaciar',
    () => change('Papelera vaciada', () => data.categories.forEach(c => c.groups.forEach(g => { g.games = g.games.filter(j => !inTrash(j)); })))); },
  emptyCat(id) { const c = cat(+id); confirmDlg(`¿Vaciar la papelera de «${c.name}»?`, st.dropped ? 'Se borrarán de la papelera sus juegos eliminados.' : 'Se borrarán de la papelera sus juegos completados. En el historial seguirán guardados.', 'Vaciar',
    () => change(`Papelera de «${c.name}» vaciada`, () => c.groups.forEach(g => { g.games = g.games.filter(j => !inTrash(j)); }))); },
  restoreGroup(id) { const g = findGroup(+id).group; change('Juegos recuperados', () => setDone(g.games.filter(inTrash), false)); },
  groupMenu(id) {
    const { cat: c, group: g } = findGroup(+id), i = c.groups.indexOf(g), done = g.games.filter(j => j.done && !j.dropped).length;
    sheet([{ header: g.name }, ...autoMenu([g], true),
      ...(g.games.length ? [{ label: 'Copiar lista del grupo', icon: 'copy', fn: () => copyListDialog(`Copiar «${g.name}»`, [g], false) }] : []),
      { label: 'Cambiar nombre', icon: 'edit', fn: () => ask('Cambiar nombre del grupo', 'Nombre', g.name, 'Guardar', v => { g.name = v; commit(); }) },
      ...(i > 0 ? [{ label: 'Subir grupo', icon: 'up', fn: () => { move(c.groups, i, -1); commit(); } }] : []),
      ...(i < c.groups.length - 1 ? [{ label: 'Bajar grupo', icon: 'down', fn: () => { move(c.groups, i, 1); commit(); } }] : []),
      ...(data.categories.length > 1 ? [{ label: 'Mover a otra categoría', icon: 'folder', fn: () => sheet([{ header: `Mover «${g.name}» a…` },
        ...data.categories.filter(x => x !== c).map(x => ({ label: x.name, icon: 'folder', fn: () => change(`«${g.name}» movido a «${x.name}»`, () => {
          c.groups = c.groups.filter(y => y !== g); x.groups.push(g); }) }))]) }] : []),
      ...(g.games.length ? [{ label: 'Color de todo el grupo', icon: 'palette', fn: () => {
        const cur = [...new Set(g.games.map(x => x.color || ''))];
        dialog(`Color de «${g.name}»`, `<p class="small">Se pinta la fila de todos sus juegos (luego puedes cambiar el de uno solo desde su ficha).</p>${colorPicker(cur.length === 1 ? cur[0] : '-')}`,
          [{ label: 'Cancelar' }], dd => dd.querySelectorAll('.cdot').forEach(b => b.onclick = () => {
            const c = b.dataset.c; change(c ? `«${g.name}» pintado` : `Quitado el color de «${g.name}»`, () => g.games.forEach(x => { x.color = c; }));
            closeOverlay();
          }));
      } }] : []),
      ...(g.games.length ? [{ label: 'Plataforma de todo el grupo', icon: 'pad', fn: () => {
        const common = [...new Set(g.games.map(j => j.platform || ''))].length === 1 ? g.games[0].platform || '' : '';
        dialog(`Plataforma de «${g.name}»`, `<p class="small">Se cambiará la plataforma de los ${plural(g.games.length, 'juego', 'juegos')} del grupo, también los que están en la papelera.</p>${platformField(common, 'gp')}`,
          [{ label: 'Cancelar' }, { label: 'Aplicar', cls: 'fill', fn: d => { const p = readPlatform(d, 'gp');
            change(p ? `${p} puesta a ${plural(g.games.length, 'juego', 'juegos')}` : 'Plataforma quitada', () => g.games.forEach(j => { j.platform = p; })); } }],
          d => wirePlatform(d, 'gp'));
      } }] : []),
      ...(done ? [{ label: `Recuperar sus tachados (${done})`, icon: 'restore', fn: () => change('Recuperados de la papelera', () => setDone(g.games.filter(j => !j.dropped), false)) }] : []),
      ...(g.games.some(j => j.done) ? [{ label: 'Vaciar su papelera', icon: 'sweep', fn: () => change('Papelera del grupo vaciada', () => { g.games = g.games.filter(j => !j.done); }) }] : []),
      { label: 'Eliminar grupo', icon: 'trash', danger: true, fn: () => confirmDlg(`¿Eliminar el grupo «${g.name}»?`,
        `Se borrarán sus ${plural(g.games.length, 'juego', 'juegos')}. Podrás deshacerlo justo después.`, 'Eliminar',
        () => change('Grupo eliminado', () => { c.groups = c.groups.filter(x => x !== g); })) }]);
  },
  quickOpen(id) { st.quick = +id; render(); const q = $('#quick'); q && q.focus(); },
  quickClose() { st.quick = null; render(); },
  quickAdd(id) { submitQuick(+id); },
  dupToggle(id) { id = +id; st.dupRemove.has(id) ? st.dupRemove.delete(id) : st.dupRemove.add(id); render(); },
  dupFirst(id) { const set = Dups.find().find(s => s[0].game.id === +id); set.forEach((o, i) => i ? st.dupRemove.add(o.game.id) : st.dupRemove.delete(o.game.id)); render(); },
  dupClear() { st.dupRemove.clear(); render(); },
  dupDelete() {
    const ids = new Set(st.dupRemove); if (!ids.size) return;
    dialog(`¿Borrar ${plural(ids.size, 'juego', 'juegos')}?`, `<p>Se borrarán para siempre las copias marcadas. Podrás deshacerlo justo después.</p>
      <label class="check"><input type="checkbox" id="fill" checked>Copiar al que se queda las horas, notas y plataforma que le falten</label>`,
      [{ label: 'Cancelar' }, { label: 'Borrar', cls: 'danger', fn: d => { const fill = d.querySelector('#fill').checked; st.dupRemove.clear();
        change(plural(ids.size, 'repetido borrado', 'repetidos borrados'), () => Dups.resolve(ids, fill)); } }]);
  },
};

function submitQuick(gid) {
  const q = $('#quick'); if (!q) return;
  const text = q.value; q.value = '';
  if (!text.trim()) { st.quick = null; return render(); }
  const n = addMany(gid, text); st.lastGroup[st.catId] = gid; save(); refreshGroup(gid);
  if (!n) toast('Ya estaba en este grupo'); else if (n > 1) toast(`Añadidos ${n} juegos`);
  q.focus();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el || !$('#app').contains(el)) return;
  const fn = A[el.dataset.a]; if (fn) { e.preventDefault(); fn(el.dataset.id); }
});
document.addEventListener('input', e => {
  // Solo se repintan los resultados: el cuadro de búsqueda no se toca y el teclado sigue abierto
  if (e.target.id === 'search') { st.search = e.target.value; $('#results').innerHTML = searchResults(); }
  // En el cuadro rápido, un salto de línea (Intro o pegar varias líneas) añade todo lo escrito
  if (e.target.id === 'quick' && e.target.value.includes('\n')) submitQuick(+e.target.closest('[data-gid]').dataset.gid);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#overlay').className) closeOverlay(); else if (selecting()) ExtraActions.selClear(); else if (histPicking()) ExtraActions.histSelClear(); else if (st.search != null) A.closeSearch(); else if (st.screen !== 'home') A.home(); }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => settings.theme === 0 && applyTheme());
// El botón atrás del navegador o del móvil vuelve atrás dentro de la app
addEventListener('popstate', () => { if ($('#overlay').className) closeOverlay(); else if (st.screen !== 'home') { st.screen = 'home'; render(); } });

// ---------------------------------------------------------------- Arranque
Object.assign(A, ExtraActions);
load();
render();
AutoFill.start();
self.G2PSync?.init({
  getData: () => data,
  setData: d => { data = d; syncGen++; ls.set(KEY, encode(data)); $('#toast').classList.remove('show'); render(); },
  // No se cambia la pantalla mientras hay una ventana abierta o se está escribiendo
  canApply: () => !$('#overlay').className && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)),
  onState: s => {
    const b = document.querySelector('.cloud'), html = cloudButton();
    if (b) b.outerHTML = html || ''; else if (html && st.screen === 'home' && st.search == null) render();
    const l = $('#syncLine'); if (l) { l.textContent = syncText(s); l.className = s.error ? 'err' : 'ok'; }
  },
});
navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !self.chrome?.webview) navigator.serviceWorker.register('sw.js').catch(() => { });
