/* Games2Play — sincronización al momento con Google Drive (versión Windows).
   Usa el mismo archivo que la app Android: carpeta «Games2Play» → games2play-sync.json.
   Cada cambio se sube a los ~1,5 s y se mira cada 10 s si hay novedades.
   La cuenta de Google la gestiona el programa de Windows (window.chrome.webview); en el navegador no hace nada. */
(function () {
  'use strict';
  const FILE = 'games2play-sync.json', FOLDER = 'Games2Play';
  const API = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files';
  const MKEY = 'g2p-sync', BKEY = 'g2p-sync-base';
  const M = self.G2PMerge;

  // ---------- Puente con el programa de Windows
  const wv = self.chrome && self.chrome.webview;
  let seq = 0; const waiting = new Map();
  if (wv) wv.addEventListener('message', e => {
    const m = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
    if (m && m.reply && waiting.has(m.reply)) { waiting.get(m.reply)(m); waiting.delete(m.reply); }
    if (m && m.event === 'flush') run().finally(() => wv.postMessage({ cmd: 'flushed' }));
  });
  const ask = (cmd, extra = {}) => new Promise(res => {
    if (!wv) return res({ ok: false, error: 'Solo en el programa de Windows' });
    const id = ++seq; waiting.set(id, res); wv.postMessage({ cmd, id, ...extra });
  });

  // Para otras funciones que necesitan al programa de Windows (p. ej. el tráiler)
  self.G2PHost = { available: !!wv, ask };

  const st = { available: !!wv, connected: false, email: null, busy: false, pending: false, lastOk: 0, error: null };
  let hooks = { getData: () => null, setData: () => {}, canApply: () => true, onState: () => {} };
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { } },
    del(k) { try { localStorage.removeItem(k); } catch { } },
  };
  const meta = () => { try { return JSON.parse(ls.get(MKEY) || '{}'); } catch { return {}; } };
  const setMeta = o => ls.set(MKEY, JSON.stringify(Object.assign(meta(), o)));
  const base = () => { const t = ls.get(BKEY); if (!t) return null; try { return self.G2PDecode(t); } catch { return null; } };
  const setBase = d => ls.set(BKEY, encode(d));
  const emit = () => { try { hooks.onState({ ...st }); } catch { } };
  const isEmpty = d => !d || !d.categories.length;
  const clone = d => JSON.parse(JSON.stringify(d));

  class Reconnect extends Error { constructor() { super('Hay que volver a conectar la cuenta de Google'); } }

  // ---------- Drive
  let token = null;
  async function getToken(force) {
    if (token && !force) return token;
    const r = await ask('token', { force: !!force });
    if (!r.ok || !r.token) { if (r.reconnect) throw new Reconnect(); throw new Error(r.error || 'Sin cuenta'); }
    return (token = r.token);
  }
  async function drive(method, url, body, type, retried) {
    const t = await getToken();
    let r;
    try {
      r = await fetch(url, { method, headers: Object.assign({ Authorization: 'Bearer ' + t }, type ? { 'Content-Type': type } : {}), body });
    } catch (e) { const x = new Error('Sin conexión: se subirá al volver la red'); x.offline = true; throw x; }
    if (r.status === 401 && !retried) { token = null; await getToken(true); return drive(method, url, body, type, true); }
    if (r.status === 401) throw new Reconnect();
    return r;
  }
  async function json(method, url, body, type) {
    const r = await drive(method, url, body, type);
    if (!r.ok) throw new Error('Drive respondió ' + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : {};
  }
  const q = s => encodeURIComponent(s);

  async function folder() {
    const m = meta();
    if (m.folderId) {
      const r = await drive('GET', `${API}/${m.folderId}?fields=id,trashed`);
      if (r.ok && !(await r.json()).trashed) return m.folderId;
    }
    const f = await json('GET', `${API}?fields=files(id)&q=` + q(`name='${FOLDER}' and mimeType='application/vnd.google-apps.folder' and trashed=false`));
    const id = f.files && f.files.length ? f.files[0].id
      : (await json('POST', `${API}?fields=id`, JSON.stringify({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }), 'application/json; charset=UTF-8')).id;
    setMeta({ folderId: id }); return id;
  }
  async function find(fid) {
    const m = meta();
    if (m.fileId) {
      const r = await drive('GET', `${API}/${m.fileId}?fields=id,version,trashed`);
      if (r.ok) { const o = await r.json(); if (!o.trashed) return { id: o.id, version: Number(o.version) }; }
      else if (r.status !== 404) throw new Error('Drive respondió ' + r.status);
    }
    const f = await json('GET', `${API}?fields=files(id,version)&q=` + q(`name='${FILE}' and '${fid}' in parents and trashed=false`));
    if (!f.files || !f.files.length) return null;
    setMeta({ fileId: f.files[0].id });
    return { id: f.files[0].id, version: Number(f.files[0].version) };
  }
  const encode = d => JSON.stringify({ app: 'Games2Play', version: 3, nextId: d.nextId, categories: d.categories, history: d.history || [] }, null, 1);
  async function upload(fid, id, d) {
    let o;
    if (id) o = await json('PATCH', `${UP}/${id}?uploadType=media&fields=id,version`, encode(d), 'application/json');
    else {
      const b = 'g2psync_' + Date.now();
      const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: FILE, mimeType: 'application/json', parents: [fid] })}\r\n` +
        `--${b}\r\nContent-Type: application/json\r\n\r\n${encode(d)}\r\n--${b}--\r\n`;
      o = await json('POST', `${UP}?uploadType=multipart&fields=id,version`, body, 'multipart/related; boundary=' + b);
    }
    setMeta({ fileId: o.id, version: Number(o.version) });
  }

  // ---------- Una vuelta (igual que Sync.syncOnce de Android)
  async function syncOnce() {
    const fid = await folder();
    const local = clone(hooks.getData());
    const b = base();
    const remote = await find(fid);
    if (!remote) { if (isEmpty(local)) return; await upload(fid, null, local); setBase(local); return; }
    if (b && remote.version === meta().version) {
      if (M.fingerprint(local) === M.fingerprint(b)) return;
      await upload(fid, remote.id, local); setBase(local); return;
    }
    if (!hooks.canApply()) { st.pending = true; return; }   // hay una ventana abierta: se aplica en la siguiente vuelta
    const r = await drive('GET', `${API}/${remote.id}?alt=media`);
    if (!r.ok) throw new Error('Drive respondió ' + r.status);
    const raw = await r.text(), old = M.isOld(JSON.parse(raw));
    const rd = old ? M.repairOld(self.G2PDecode(raw), b, JSON.parse(raw).version) : self.G2PDecode(raw);
    let merged = !b && isEmpty(local) ? rd : !b ? M.mergeByName(local, rd) : M.merge3(b, local, rd);
    const now = hooks.getData();
    if (M.fingerprint(now) !== M.fingerprint(local) || JSON.stringify(now) !== JSON.stringify(local)) merged = M.merge3(local, clone(now), merged);
    if (M.fingerprint(merged) !== M.fingerprint(now)) hooks.setData(merged);
    if (old || M.fingerprint(merged) !== M.fingerprint(rd)) await upload(fid, remote.id, merged);
    else setMeta({ version: remote.version });
    setBase(merged);
  }

  let chain = Promise.resolve(), timer = null;
  function run() {
    chain = chain.then(async () => {
      if (!st.connected) return;
      st.busy = true; st.pending = false; emit();
      try { await syncOnce(); st.error = null; st.lastOk = Date.now(); ls.set('g2p-sync-ok', String(st.lastOk)); }
      catch (e) { st.error = e.message || String(e); st.pending = !(e instanceof Reconnect); if (e instanceof Reconnect) st.reconnect = true; }
      st.busy = false; emit();
    });
    return chain;
  }

  self.G2PSync = {
    state: () => ({ ...st }),
    init(h) {
      hooks = Object.assign(hooks, h);
      st.lastOk = Number(ls.get('g2p-sync-ok')) || 0;
      if (!wv) return;
      ask('status').then(r => { st.connected = !!r.connected; st.email = r.email || null; emit(); if (st.connected) run(); });
      setInterval(() => { if (st.connected) run(); }, 10000);
      addEventListener('online', () => { if (st.connected) run(); });
    },
    /** Llamar tras cada cambio guardado. */
    changed() {
      if (!st.connected) return;
      st.pending = true; emit();
      clearTimeout(timer); timer = setTimeout(run, 1500);
    },
    now: run,
    async connect() {
      const r = await ask('connect');
      if (!r.ok) { st.error = r.error || null; emit(); return false; }
      st.connected = true; st.email = r.email || null; st.reconnect = false; token = null; emit();
      await run(); return true;
    },
    async disconnect() {
      await ask('disconnect');
      Object.assign(st, { connected: false, email: null, error: null, pending: false, reconnect: false });
      token = null; ls.del(MKEY); ls.del(BKEY); emit();
    },
  };
})();
