// ---- Everything typed in is kept on this phone only, in the browser's own database. ----
// 'kv' holds settings. 'log' holds one record for each farm log entry, pictures included, so saving one entry never rewrites the rest.
const KEEP = ['place', 'last', 'first', 'beds', 'assay', 'sex', 'smeth', 'soil', 'irr', 'step', 'yard', 'pins', 'tdone', 'toff', 'fam', 'ext', 'putup', 'sto', 'lex', 'lyears', 'rsaved', 'eggs'];
const NOT_SAVED = 'This phone could not save your last change. Free up some space, or check that private browsing is off. Until then, changes are lost when you close the app.';
let farmDb = null;
const openDb = () => new Promise((yes, no) => {
  const q = indexedDB.open('farm-app', 1);
  q.onupgradeneeded = () => { q.result.createObjectStore('kv'); q.result.createObjectStore('log', { keyPath: 'id' }); };
  q.onsuccess = () => yes(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(new Error('Database is busy'));
});
const readDb = (store, how) => new Promise((yes, no) => { const q = farmDb.transaction(store).objectStore(store)[how](); q.onsuccess = () => yes(q.result); q.onerror = () => no(q.error); });
const writeDb = (work) => new Promise((yes, no) => { const t = farmDb.transaction(['kv', 'log'], 'readwrite'); t.oncomplete = () => yes(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); work(t.objectStore('kv'), t.objectStore('log')); });

// The first public version kept everything in localStorage. Bring that over once, animal notes included.
const fromFirstVersion = () => {
  let old = null; try { old = JSON.parse(localStorage.getItem('farm-app')); } catch (e) { /* nothing saved */ }
  if (!old || typeof old !== 'object') return null;
  const now = new Date(), two = (n) => (n < 10 ? '0' : '') + n;
  const log = (Array.isArray(old.notes) ? old.notes : []).map((n, i) => {
    const [mon, d] = String(n.d || '').split(' '), m = MON.indexOf(mon); let when = m >= 0 && +d ? new Date(now.getFullYear(), m, +d) : now; if (when > now) when = new Date(now.getFullYear() - 1, m, +d);
    return { id: 'old' + i, date: when.getFullYear() + '-' + two(when.getMonth() + 1) + '-' + two(when.getDate()), type: 'note', area: 'coop', bed: 0, crop: n.a || '', amt: 0, unit: '', note: n.t || '', pics: [] };
  });
  if (old.irr) old.irr = { out: old.irr.out, house: old.irr.house, berry: old.irr.fruit, tree: old.irr.fruit };
  if (log.length) old.lex = false;
  return { kv: old, log };
};

const loadSaved = async (app) => {
  const today = dateKey(new Date()); app.day = today; let kv = {}, log = [];
  try {
    farmDb = await Promise.race([openDb(), new Promise((_, no) => setTimeout(() => no(new Error('Database did not open')), 4000))]);
    const [keys, values, entries] = await Promise.all([readDb('kv', 'getAllKeys'), readDb('kv', 'getAll'), readDb('log', 'getAll')]);
    keys.forEach((k, i) => { kv[k] = values[i]; }); log = entries;
    if (!keys.length) {
      const old = fromFirstVersion();
      if (old) { kv = old.kv; log = old.log; await writeDb((a, b) => { [...KEEP, 'day'].forEach((k) => { if (kv[k] !== undefined && kv[k] !== null) a.put(kv[k], k); }); log.forEach((e) => b.put(e)); }); localStorage.removeItem('farm-app'); }
    }
  } catch (e) { app.state.saveErr = NOT_SAVED; }
  KEEP.forEach((k) => { const v = kv[k], was = app.state[k]; if (v === undefined || v === null) return; app.state[k] = was && typeof was === 'object' && !Array.isArray(was) ? { ...was, ...v } : v; });
  app.state.log = log;
  if (!PLACES[app.state.place]) app.state.place = 0;
  if (kv.day !== today) app.state.eggs = 0;
};

class Keeper {
  constructor(app) { this.app = app; this.kept = app.state; this.day = app.day; this.queue = Promise.resolve(); }
  save() {
    const s = this.app.state, was = this.kept, keys = KEEP.filter((k) => s[k] !== was[k]);
    if (!keys.length && s.log === was.log && this.day === this.app.day) return;
    this.kept = s; this.day = this.app.day;
    const day = this.day, before = new Map(was.log.map((e) => [e.id, e])), now = new Set(s.log.map((e) => e.id)), put = s.log.filter((e) => before.get(e.id) !== e), gone = was.log.filter((e) => !now.has(e.id));
    if (put.length && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    this.queue = this.queue.then(() => writeDb((kv, log) => { keys.forEach((k) => kv.put(s[k], k)); kv.put(day, 'day'); put.forEach((e) => log.put(e)); gone.forEach((e) => log.delete(e.id)); }))
      .then(() => { if (this.app.state.saveErr) this.app.setState({ saveErr: '' }); })
      .catch(() => { if (!this.app.state.saveErr) this.app.setState({ saveErr: NOT_SAVED }); });
  }
}
