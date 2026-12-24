const KEEP = ['place', 'last', 'first', 'beds', 'assay', 'sex', 'smeth', 'soil', 'irr', 'step', 'eggs', 'done', 'notes', 'yard', 'pins'];
class FarmApp extends View {
  constructor() {
    super();
    this.state = { tab: 'today', stack: [], grow: 'crops', lens: 'dates', q: '', assay: {}, sex: true, sarea: 'garden', beds: { garden: 8, house: 3 }, smeth: 'kel', sview: 'area', snut: 'n', sgrp: 'veg', sopen: '', wx: 'live', live: null, liveAt: 0, liveErr: false, soil: 'loam', wg: 'out', wopen: '', irr: { out: 60, house: 90, fruit: 60 }, step: 2, month: new Date().getMonth(), last: 0, first: 0, place: 0, pq: '', all: false, yard: null, yardErr: '', pins: [], pin: -1, year: 0, bed: '', gh: 'c', pk: 'v', ani: 'hens', eggs: 0, done: {}, draft: '', notes: [], days: {}, bad: false, on: false };
    this.load();
  }
  // ---- Saved on this phone only. Eggs and the daily list belong to one day. ----
  load() {
    let old = null; try { old = JSON.parse(localStorage.getItem('farm-app')); } catch (e) { /* private browsing, or nothing saved */ }
    const today = dateKey(new Date()); this.day = today;
    if (!old || typeof old !== 'object') return;
    KEEP.forEach((k) => { if (old[k] !== undefined && old[k] !== null) this.state[k] = old[k]; });
    if (!PLACES[this.state.place]) this.state.place = 0;
    if (old.day !== today) { this.state.eggs = 0; this.state.done = {}; }
  }
  save() {
    const s = this.state; if (this.kept && KEEP.every((k) => this.kept[k] === s[k])) return; this.kept = s;
    const all = { day: this.day }; KEEP.forEach((k) => { all[k] = s[k]; });
    try { localStorage.setItem('farm-app', JSON.stringify(all)); } catch (e) {
      // The yard picture is the only big thing. If it does not fit, save the rest.
      delete all.yard; delete all.pins; try { localStorage.setItem('farm-app', JSON.stringify(all)); } catch (e2) { return; }
      if (s.yard && !s.yardErr) this.setState({ yardErr: 'This picture is too big to keep, so it will be gone when you close the app.' });
    }
  }
  // ---- Weather: use today's saved copy at once, then ask for a newer one. ----
  weather(force) {
    const place = this.state.place, name = PLACES[place].n;
    let old = null; try { old = JSON.parse(localStorage.getItem('farm-app-weather')); } catch (e) { /* nothing saved */ }
    if (old && old.name === name && old.day === dateKey(new Date())) { if (this.state.liveAt !== old.at) this.setState({ live: old.data, liveAt: old.at, liveErr: false }); if (!force && Date.now() - old.at < 18e5) return; }
    else this.setState({ live: null, liveAt: 0, liveErr: false });
    if (force) this.setState({ liveErr: false });
    getWeather(PLACES[place]).then((data) => {
      if (this.state.place !== place) return; const at = Date.now();
      try { localStorage.setItem('farm-app-weather', JSON.stringify({ name, day: dateKey(new Date()), at, data })); } catch (e) { /* still shown, just not kept */ }
      this.setState({ live: data, liveAt: at, liveErr: false });
    }).catch(() => { if (this.state.place === place) this.setState({ liveErr: true }); });
  }
  componentDidMount() {
    this.centreMonth(); this.weather();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return; const today = dateKey(new Date());
      if (today !== this.day) { this.day = today; this.setState({ eggs: 0, done: {} }); }
      this.weather();
    });
    window.addEventListener('online', () => this.weather());
  }
  stop() { clearInterval(this.tm); this.tm = null; }
  // The growing plant is painted straight into the page, so the slider stays smooth on a phone.
  paint() {
    const v = this.now; if (!this.pt || !v) return; const key = v.id + v.day + v.bad; if (this.pt.dataset.k === key && this.pt.firstChild) return; this.pt.dataset.k = key;
    const txt = v.sc.labels.map((l) => `<text x="${l.x}" y="${l.y}" text-anchor="${l.a}" font-size="12.5" font-weight="600" font-family="IBM Plex Mono, Menlo, monospace" fill="${INK}" stroke="${PAPER}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${l.t}</text>`).join('');
    this.pt.innerHTML = pth(v.sc.sky) + `<g transform="${v.sc.zoom}">${pth(v.sc.shapes)}</g>` + pth(v.sc.tip) + txt;
  }
  componentDidUpdate() {
    const s = this.state, prev = this.seen || { tab: 'today', stack: s.stack, grow: 'crops' };
    this.paint(); this.save();
    this.seen = { tab: s.tab, stack: s.stack, grow: s.grow };
    if (this.sc && (prev.tab !== s.tab || prev.stack !== s.stack || prev.grow !== s.grow)) this.sc.scrollTop = 0;
    if (prev.tab !== s.tab || prev.stack !== s.stack) { this.centreMonth(); this.centreVeg(); }
  }
  centreVeg() { const e = this.vr && this.vr.querySelector('[aria-pressed="true"]'); if (e) this.vr.scrollLeft = e.offsetLeft - this.vr.offsetLeft - this.vr.clientWidth / 2 + e.offsetWidth / 2; }
  centreMonth() { if (this.mr) this.mr.scrollLeft = Math.max(0, this.state.month * 60 - 140); }
  renderVals() {
    const s = this.state, set = (o) => () => this.setState(o);
    const now = new Date(), Y = now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear();
    const day = (m, d) => new Date(Y, m, d);
    const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    const fmt = (d) => MON[d.getMonth()] + ' ' + d.getDate();
    const pct = (d) => { const a = new Date(d.getFullYear(), 0, 1), b = new Date(d.getFullYear() + 1, 0, 1); return (d - a) / (b - a) * 100; };
    const pc = PLACES[s.place], LF = add(day(...pc.last), s.last * 7), FF = add(day(...pc.first), s.first * 7);
    const season = Math.round((FF - LF) / 864e5), zone = parseInt(pc.z, 10);
    const fit = (id) => HARDY[id] ? (zone >= HARDY[id][0] ? 'good' : zone >= HARDY[id][1] ? 'risky' : 'no') : !NEED[id] || season >= NEED[id] ? 'good' : (C.find((x) => x.id === id) || {}).gh === 'w' ? 'house' : season >= NEED[id] - 20 ? 'risky' : 'no';
    const why = (id) => { const f = fit(id); return HARDY[id] ? (f === 'good' ? 'Hardy enough for the winters.' : (f === 'risky' ? 'Risky. ' : 'Not suited. ') + 'Winter lows reach about ' + pc.cold.split(' to ')[0] + ' °C. ' + (f === 'risky' ? 'Look for the hardiest varieties and a sheltered spot.' : 'It is unlikely to survive.')) : f === 'good' ? 'Fits your ' + season + ' frost-free days.' : f === 'house' ? 'Grow it in a greenhouse. ' + season + ' frost-free days is short for it outside.' : f === 'risky' ? 'Risky. Choose the earliest variety you can find.' : 'Not suited. ' + season + ' frost-free days is too short outside.'; };
    const shown = (l) => s.all ? l : l.filter((x) => fit(x.id) !== 'no');
    const tag = (id) => { const f = FIT[fit(id)]; return f[0] ? { t: f[0], bg: f[1] } : null; };
    const deg = (n) => String(Math.round(n) || 0).replace('-', '−') + '°';
    const line = (i) => i ? '1px solid #1D203322' : '0';
    const open = (kind, id) => () => { this.stop(); this.setState((p) => ({ stack: [...p.stack, { kind, id }], bad: false, on: false })); };
    const li = (a) => a.map((t) => ({ t }));
    const chip = (list, cur, key) => list.map(([v, t]) => ({ t, on: v === cur, pick: set({ [key]: v }), bg: v === cur ? '#1D2033' : '#EBE4D4', fg: v === cur ? '#FFFDF7' : '#1D2033' }));

    const wins = (c) => {
      const mk = (a, b, label, color, kind) => ({ a, b, label, color, kind, left: pct(a) + '%', width: Math.max(2, pct(b) - pct(a)) + '%', when: fmt(a) + ' to ' + fmt(b) });
      const wk = (n) => add(LF, Math.round(n * 7));
      if (c.abs) return [mk(day(c.abs[0], c.abs[1]), day(c.abs[2], c.abs[3]), 'Plant cloves', '#2F6B45', 'sow')];
      if (c.sow) return [mk(wk(c.sow[0]), wk(c.sow[1]), c.id === 'potato' ? 'Plant outside' : 'Sow outside', '#2F6B45', 'sow')];
      const e = c.out[0] === c.out[1] ? c.out[1] + 1 : c.out[1];
      let a = wk(c.out[0] - c.ind[1]); if (a < day(0, 1)) a = day(0, 1);
      return [mk(a, wk(c.out[1] - c.ind[0]), 'Start indoors', '#F2B33D', 'ind'), mk(wk(c.out[0]), wk(e), 'Plant outside', '#2F6B45', 'out')];
    };
    const water = (c) => { const w = c.w || [25, 50]; return w[0] === w[1] ? w[0] + ' mm' : w[0] + ' to ' + w[1] + ' mm'; };
    const sun = (c) => c.sun ? '8 to 10 hours' : '6 hours or more';
    const right = (c) => s.lens === 'feed' ? (c.f === 'Fixer' ? 'Light, adds nitrogen' : c.f) : s.lens === 'water' ? water(c) : s.lens === 'light' ? sun(c) : '';
    const hit = shown(C).filter((c) => c.n.toLowerCase().includes(s.q.trim().toLowerCase()));

    const jobs = [], m = s.month;
    const inMonth = (kind) => C.filter((c) => fit(c.id) !== 'no' && wins(c).some((w) => w.kind === kind && w.a.getMonth() === m)).map((c) => ({ t: c.n, go: open('crop', c.id) }));
    [['ind', 'Start indoors'], ['sow', 'Sow or plant outside'], ['out', 'Move seedlings outside']].forEach(([k, h]) => { const l = inMonth(k); if (l.length) jobs.push({ head: h, links: l }); });
    const tr = (ids) => ids.filter((id) => fit(id) !== 'no').map((id) => { const t = T.find((x) => x.id === id); return { t: t.n, go: open('tree', id) }; });
    if (m >= 10 || m <= 2) jobs.push({ head: 'Prune while dormant', note: 'Open up the canopy so light and air get in.', links: tr(['apple', 'pear']) });
    if (m === 2 || m === 3) jobs.push({ head: 'Prune before the buds open', links: tr(['plum', 'apricot', 'peach']) });
    if (m === 5) jobs.push({ head: 'Thin young fruit', links: tr(['apple', 'pear', 'plum', 'peach']) });
    if (m === 5 || m === 6 || m === 7) jobs.push({ head: 'Harvest and check weekly', note: 'Pick up fallen fruit as you go.', links: tr(m === 5 ? ['apricot'] : ['apricot', 'peach']) });
    if (m === 8 || m === 9) jobs.push({ head: 'Harvest and clear every fruit', links: tr(['apple', 'pear', 'plum']) });
    if (m === 6 || m === 7) jobs.push({ head: 'Cut out old berry canes after harvest', links: [{ t: 'Raspberries', go: open('berry', 'raspberry') }] });
    if (m === 11 || m === 0) jobs.unshift({ head: 'Plan the year', note: 'Choose which group goes in each bed, then order seeds.', links: [{ t: 'See the bed plan', go: set({ tab: 'grow', grow: 'beds', stack: [] }) }] });
    if (m === 10) jobs.push({ head: 'Tidy the orchard floor', note: 'Clear old fruit, leaves and prunings where pests spend the winter.', links: [] });

    const top = s.stack[s.stack.length - 1];
    let d = { sections: [], src: [], facts: null, bars: null, links: null, soil: null }, title = '', subtitle = '';
    const facts = (a) => a.map(([k, v], i) => ({ k, v, line: line(i) }));
    const pl = (ids) => ids.length ? ids.map((id) => ({ t: P.find((x) => x.id === id).n, go: open('pest', id) })) : null;
    const isPlace = !!top && top.kind === 'place', isYard = !!top && top.kind === 'yard';
    if (isPlace) { title = 'Your place'; subtitle = 'Sets your season, dates and what to grow'; }
    else if (isYard) { title = 'Your yard map'; subtitle = s.yard ? 'Tap the picture to add a spot' : 'Add a picture of your yard'; }
    else if (top && top.kind === 'crop') {
      const c = C.find((x) => x.id === top.id); title = c.n;
      subtitle = c.abs ? 'Planted in fall for next year' : 'Based on a last frost of ' + fmt(LF);
      d = { bars: wins(c), soil: c.soil, facts: facts([['In ' + pc.n, why(c.id)], ['Feeding', FEED[c.f]], ['Water', water(c) + ' a week, counting rain.'], ['Light', sun(c) + ' of sun.' + (c.ind ? ' Seedlings need 12 to 16 hours under a grow light.' : '')], ['Rotation', 'Group: ' + G[c.g].n + '. Wait at least 3 years, ideally 4, before using the same bed.'], ['Greenhouse', c.gh === 'w' ? 'Yes, as a warm-season crop.' : c.gh === 'c' ? 'Yes, in spring, fall and winter.' : 'Better outside.']]), sections: c.tip ? [{ h: 'Good to know', items: li([c.tip]) }] : [], links: pl(c.p), src: [...GROW[c.id].src.map(([t, u]) => ({ t, u })), ...(c.x && c.x !== 'wcsT' ? [S[c.x]] : []), ...(c.abs ? [] : [S.unh]), S.usu, S.feed] };
    } else if (top && (top.kind === 'tree' || top.kind === 'berry')) {
      const c = (top.kind === 'tree' ? T : B).find((x) => x.id === top.id); title = c.n; subtitle = c.sub;
      d = { ...d, art: top.kind === 'tree' ? null : art(c.id), facts: facts([['In ' + pc.n, why(c.id)], ...c.facts]), links: pl(c.p), src: [...(c.src || ['berry']).map((k) => S[k]), ...(top.kind === 'tree' ? TREE[c.id].src.map(([t, u]) => ({ t, u })) : [])] };
    } else if (top && top.kind === 'animal') {
      const c = ANI[top.id]; title = c.name; subtitle = c.sub; d = { ...d, src: c.src.map(([t, u]) => ({ t, u })) };
    } else if (top) {
      const c = P.find((x) => x.id === top.id); title = c.n; subtitle = c.sub;
      d = { ...d, art: PEST_ART[c.id] ? vegArt(...PEST_ART[c.id], true) : null, sections: [{ h: 'What to look for', items: li(c.look) }, { h: 'Do this now', items: li(c.act) }, { h: 'Stop it coming back', items: li(c.prev) }], src: c.src.map((k) => S[k]) };
    } else {
      [title, subtitle] = { today: [now.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' }), 'Growing near ' + pc.n], grow: ['Grow', 'Vegetables, berries, beds and greenhouse'], orchard: ['Orchard', 'Pruning, thinning, harvest and pests'], animals: ['Animals', 'Daily counts, notes and health'], pests: ['Pests', 'Every fix here is pesticide-free'], water: ['Water', 'Weather, and what each crop has left'], soil: ['Soil', 'Lab results against what each crop needs'] }[s.tab];
    }
    let w = null; this.now = null;
    if (top && ['crop', 'tree', 'animal'].includes(top.kind)) {
      const kd = top.kind, tree = kd === 'tree', ani = kd === 'animal', c = ani ? { id: top.id, n: ANI[top.id].name } : (tree ? T : C).find((x) => x.id === top.id), g = ani ? ANI[c.id] : tree ? TREE[c.id] : GROW[c.id], draw = ani ? aniScene : tree ? treeScene : scene, mid = (a) => Math.round((a[0] + a[1]) / 2 * 7);
      const start = tree ? new Date(now.getFullYear() - (now.getMonth() === 11 ? 0 : 1), 11, 1) : ani ? now : c.abs ? day(8, 23) : c.sow ? add(LF, mid(c.sow)) : add(LF, mid(c.out) - g.out);
      const since = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 864e5), n0 = ani ? 3 : g.st.length - 2, first = !ani && since >= 0 && since <= g.end ? since : Math.round(g.st[n0].a + (g.st[n0 + 1].a - g.st[n0].a) * .6);
      const dd = s.days[c.id] === undefined ? first : s.days[c.id], sc = draw(g, dd, s.bad), i = sc.i, st = sc.st, stageAt = (d1) => g.st.reduce((k, q, j) => d1 >= q.a ? j : k, 0);
      const go = (d1, o) => { this.stop(); this.setState((p) => ({ days: { ...p.days, [c.id]: d1 }, bad: false, on: false, ...(o || {}) })); };
      this.now = { id: c.id, day: dd, bad: s.bad, sc }; const when = add(start, dd);
      w = { num: i + 1, count: g.st.length, st, day: dd, end: g.end, bad: s.bad, when: ani ? age(g, dd) : 'About ' + fmt(when), range: tree ? 'Time of year, from December to November' : ani ? 'Age, from birth to full grown' : 'Growth, from start to harvest', note: tree ? 'Opens on today. Blossom and harvest dates are typical for Kelowna, so ' + (pc.n === 'Kelowna' ? 'your own trees' : pc.n) + ' may differ. Your variety and the weather will shift them too.' : ani ? 'Ages and sizes are typical. Breed, feed and weather will shift them.' : 'Dates follow the last frost you set on Today. Stage lengths are typical, and your variety and the weather will shift them.', more: tree ? 'Year-round care' : ani ? 'Sources' : 'The whole season', alt: 'Drawing of ' + c.n.toLowerCase() + ' at the ' + st.n.toLowerCase() + ' stage' + (s.bad ? ', showing ' + st.p.toLowerCase() : ''),
        tabs: (ani ? [{ id: 'hen', n: 'Chickens' }, { id: 'pig', n: 'Pigs' }] : tree ? T : C).map((x) => ({ t: x.n, on: x.id === c.id, bg: x.id === c.id ? INK : '#EBE4D4', fg: x.id === c.id ? PAPER : INK, pick: () => { this.stop(); this.setState((p) => ({ stack: [...p.stack.slice(0, -1), { kind: kd, id: x.id }], ...(ani ? { ani: x.id === 'hen' ? 'hens' : 'pigs' } : {}), bad: false, on: false })); } })),
        slide: (e) => { const d1 = Number(e.target.value); go(d1, { bad: s.bad && stageAt(d1) === i }); },
        steps: g.st.map((q, k) => ({ i: k + 1, n: q.n, on: k === i, bg: k === i ? INK : PAPER, fg: k === i ? PAPER : INK, go: () => go(Math.round(q.a + ((g.st[k + 1] ? g.st[k + 1].a : g.end) - q.a) * .6)) })),
        needs: (g.keys || ['Warmth', 'Water', 'Light', 'Food']).map((k, n) => ({ k, v: st.need[n], bg: ['#F4CDB8', '#CFE0E6', '#F8E2A6', '#D5E2BC'][n] })), todo: li(st.todo),
        playText: s.on ? 'Pause' : dd >= g.end ? 'Play again' : tree ? 'Watch the year' : ani ? 'Watch them grow' : 'Watch it grow',
        play: () => {
          if (s.on) { this.stop(); this.setState({ on: false }); return; }
          if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { go(i < g.st.length - 1 ? g.st[i + 1].a + 4 : 0); return; }
          this.stop(); this.setState((p) => ({ on: true, bad: false, days: { ...p.days, [c.id]: dd >= g.end ? 0 : dd } })); const step = Math.max(1, Math.round(g.end / 130));
          this.tm = setInterval(() => { const cur = this.state.days[c.id] || 0; if (cur >= g.end) { this.stop(); this.setState({ on: false }); } else this.setState((p) => ({ days: { ...p.days, [c.id]: Math.min(g.end, cur + step) } })); }, 95);
        },
        toggle: () => { this.stop(); if (this.sc && this.dw) this.sc.scrollTo({ top: this.sc.scrollTop + this.dw.getBoundingClientRect().top - this.sc.getBoundingClientRect().top - 8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); this.setState((p) => ({ bad: !p.bad, on: false })); },
        badText: s.bad ? ani ? 'Back to healthy' : tree ? 'Back to a healthy tree' : 'Back to a healthy plant' : 'Show it on the drawing', badBg: s.bad ? INK : '#F4CDB8', badFg: s.bad ? PAPER : INK };
    }
    const at = (t) => !top && s.tab === t;
    let sl = null;
    if (at('soil')) {
      const Q = SOILT, data = s.sex ? Q.EX : s.assay, A = Q.AREAS.find((a) => a.id === s.sarea), cur = data[A.id] || {}, L = Q.LEVEL, byN = (id) => Q.N.find((x) => x.id === id), any = (id) => Object.values(data[id] || {}).some((v) => ('' + v).trim());
      const AB = s.beds[A.id] || 0, crops = (g, id) => id === 'orch' ? shown(T).map((c) => ({ c, kind: 'tree' })) : id === 'berry' ? shown(B).map((c) => ({ c, kind: 'berry' })) : g === 'fruit' ? [...crops('', 'berry'), ...crops('', 'orch')] : C.filter((c) => g === 'house' ? c.gh : g === 'veg' ? c.gh || out(c) : out(c)).map((c) => ({ c, kind: 'crop' }));
      const cell = (q, edge) => ({ bg: L[q.k][0], fg: L[q.k][1], m: L[q.k][2], edge: edge ? '2px solid #1D2033' : '0' }), unit = (id) => id === 'ph' ? '' : id === 'n' ? ' lb an acre' : ' ppm', word = (id, q) => id === 'ph' && !['ok', 'none'].includes(q.k) ? q.side : id === 'ph' && q.k === 'ok' ? 'Right' : L[q.k][3], wants = (id, w) => id === 'ph' ? w[0] + ' to ' + w[1] : w + unit(id);
      const out = (c) => fit(c.id) === 'good' || fit(c.id) === 'risky', isShort = (q) => ['red', 'org'].includes(q.k), lbN = (lb) => Math.max(.1, Math.round(lb * 100 / 43560 * 10) / 10), names = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
      const has = any(A.id), cols = Q.N;
      const aRows = crops(A.g, A.id).map(({ c, kind }) => {
        const qs = cols.map((x) => ({ x, q: Q.rate(c.id, x.id, cur, s.smeth) })), sh = qs.filter(({ q }) => isShort(q)), known = qs.filter(({ q }) => q.k !== 'none').length, hi = qs.filter(({ q }) => q.k === 'hi'), part = known < qs.length, op = s.sopen === 'a' + c.id, nq = qs[1].q;
        return { name: c.n, hi: hi.length, n: sh.length * 10 + hi.length * 7 + sh.filter(({ q }) => q.k === 'red').length * 5 + qs.filter(({ q }) => q.k === 'yel').length, sh: sh.length, known, open: op, go: set({ sopen: op ? '' : 'a' + c.id }), sub: !known ? 'No results yet' : sh.length ? sh.length + ' to fix' : hi.length ? 'Too much ' + hi[0].x.l : part ? 'Fine so far' : 'Good match', aria: c.n + ', ' + (!known ? 'no results yet' : !sh.length ? (hi.length ? 'too much ' + names(hi.map(({ x }) => x.n)) : part ? 'fine so far' : 'good match') : 'short of or off on ' + names(sh.map(({ x }) => x.n))),
          cells: qs.map(({ q }) => cell(q)), list: qs.map(({ x, q }) => ({ n: x.n, has: q.h === null ? '' : 'Has ' + q.h + ',', want: (q.h === null ? 'Needs ' : 'needs ') + wants(x.id, q.w), t: word(x.id, q), bg: L[q.k][0], fg: L[q.k][1] })),
          fixes: [...sh, ...hi].map(({ x, q }) => q.k === 'hi' ? { n: x.n, t: 'There is more than it needs, so do not add any.' } : ({ n: x.n, t: x.id === 'ph' ? (q.side === 'Too acidic' ? 'Add garden lime in fall, at the rate your lab gives.' : 'Add elemental sulfur, and avoid lime and wood ash.') : x.id === 'n' ? (kind === 'crop' ? 'It is about ' + lbN(q.w - q.h) + ' lb of nitrogen short for each 100 square feet. ' : '') + x.fix : x.fix })), page: open(kind, c.id), pageT: 'Open the ' + c.n.toLowerCase() + ' page' };
      }).sort((x, y) => x.n - y.n).map((x, i) => ({ ...x, line: line(i) }));
      const good = aRows.filter((x) => x.known && !x.sh && !x.hi), nKnown = cols.filter((x) => Q.have(cur, x.id) !== null).length, partial = nKnown < cols.length, X = byN(s.snut), G = Q.AREAS.filter((a) => (a.g === 'fruit') === (s.sgrp === 'fruit'));
      const nRows = crops(s.sgrp).map(({ c, kind }) => {
        const mine = G.map((a) => ({ a, q: (a.g === 'fruit' ? (a.id === 'orch') !== (kind === 'tree') : a.g === 'house' ? !c.gh : !out(c)) ? null : Q.rate(c.id, X.id, data[a.id] || {}, s.smeth) })), real = mine.filter(({ q }) => q && q.k !== 'none'), sh = real.filter(({ q }) => isShort(q)), top = real.filter(({ q }) => q.k === 'ok' || q.k === 'yel'), op = s.sopen === 'n' + c.id, w = Q.need(c.id, X.id, s.smeth), list = (l) => names(l.map(({ a }) => 'the ' + a.n.toLowerCase()));
        return { name: c.n, w: X.id === 'ph' ? -w[0] : w, open: op, go: set({ sopen: op ? '' : 'n' + c.id }), sub: 'Needs ' + (X.id === 'ph' ? wants('ph', w) : w), aria: c.n + ' needs ' + wants(X.id, w) + '. ' + (real.length ? 'Short in ' + sh.length + ' of ' + real.length : 'No results yet'),
          cells: mine.map(({ q }) => q ? cell(q) : { bg: 'transparent', fg: '#1D2033', m: '', edge: '0' }),
          say: !real.length ? 'Enter lab results to see where this crop fits.' : top.length ? (s.sgrp === 'fruit' ? (X.id === 'ph' ? 'The pH suits it.' : 'There is enough where it grows.') : (X.id === 'ph' ? 'Right pH in ' : 'Enough in ') + list(top) + '.') : real.every(({ q }) => q.k === 'hi') ? 'There is more than it needs. Do not add any.' : s.sgrp === 'fruit' ? (X.id === 'ph' ? 'The pH is wrong for it.' : 'It is short where it grows.') : 'No area suits it yet.', bad: sh.length && s.sgrp !== 'fruit' ? (X.id === 'ph' ? 'Wrong pH in ' : 'Short in ') + list(sh) + '.' : '', page: open(kind, c.id), pageT: 'Open the ' + c.n.toLowerCase() + ' page' };
      }).sort((x, y) => y.w - x.w).map((x, i) => ({ ...x, line: line(i) }));
      const put = (f) => (e) => { const v = e.target.value; this.setState((p) => ({ assay: { ...p.assay, [A.id]: { ...(p.assay[A.id] || {}), [f]: v } } })); };
      const nChip = (g) => Q.N.filter((x) => x.g === g).map((x) => ({ t: x.n, on: x.id === s.snut, pick: set({ snut: x.id, sopen: '' }), bg: x.id === s.snut ? '#1D2033' : '#EBE4D4', fg: x.id === s.snut ? '#FFFDF7' : '#1D2033' }));
      const areas = Q.AREAS.map((a) => ({ t: a.n, sub: a.g === 'fruit' ? (any(a.id) ? 'Results in' : 'No results yet') : s.beds[a.id] + (s.beds[a.id] === 1 ? ' bed' : ' beds'), on: a.id === A.id, pick: set({ sarea: a.id, sopen: '' }), bg: a.id === A.id ? '#1D2033' : any(a.id) ? '#D5E2BC' : '#EBE4D4', fg: a.id === A.id ? '#FFFDF7' : '#1D2033' }));
      sl = { ex: s.sex, mine: !s.sex, start: set({ sex: false, sopen: '' }), demo: set({ sex: true, sopen: '' }), areas, bedN: AB || null, bedT: AB + (AB === 1 ? ' bed' : ' beds'), bedSlide: (e) => { const n = +e.target.value; this.setState((p) => ({ beds: { ...p.beds, [A.id]: n } })); }, strip: Array.from({ length: AB }, (_, i) => i + 1), stripBg: has ? '#D5E2BC' : '#EBE4D4', area: A.n,
        fields: Q.FIELDS.map(([id, n, u, lo, hi]) => ({ id: 'soil-' + id, n, u, v: cur[id] == null ? '' : cur[id], show: (cur[id] || '') + (u ? ' ' + u : ''), put: put(id), err: Q.bad(id, cur[id]) ? 'Use a number from ' + lo + ' to ' + hi : '', edge: Q.bad(id, cur[id]) ? '#A8341B' : '#1D203366', inv: Q.bad(id, cur[id]) ? 'true' : 'false' })),
        meths: chip([['kel', 'Kelowna'], ['bray', 'Bray'], ['meh', 'Mehlich 3'], ['ols', 'Olsen']], s.smeth, 'smeth'), 
        views: chip([['area', 'One area, all nutrients'], ['nut', 'One nutrient, all areas']], s.sview, 'sview'), isArea: s.sview === 'area', isNut: s.sview === 'nut',
        head: !has ? 'No results yet: ' + A.n.toLowerCase() : good.length ? A.n + (A.g === 'fruit' ? ' suit ' : ' suits ') + good.length + ' of ' + aRows.length + (partial ? ' crops so far' : ' crops now') : A.n + (A.g === 'fruit' ? ' need' : ' needs') + ' work for every crop', tip: !has ? 'Type in the lab numbers above and the map fills in.' : (partial ? 'Based on ' + nKnown + ' of 12 results. ' : '') + (good.length ? 'Best matches: ' + names(good.slice(0, 4).map((x) => x.name.toLowerCase())) + '.' : 'Closest: ' + names(aRows.slice(0, 3).map((x) => x.name.toLowerCase())) + '.'),
        cols: cols.map((x) => x.l), aRows, macro: nChip('Macro'), micro: nChip('Micro'), phc: nChip('pH'), grps: chip([['veg', 'Vegetables'], ['fruit', 'Fruit']], s.sgrp, 'sgrp'), nHead: X.id === 'ph' ? 'pH, wanted against measured' : X.n + ', needed against available', nUnit: X.id === 'ph' ? 'Most crops like slightly acidic soil. Blueberries want it much more acidic.' : X.id === 'n' ? 'Amounts are pounds an acre, from nitrate plus what organic matter releases.' : 'Amounts are ppm in the soil.', nFix: X.fix ? 'If it is short: ' + X.fix : '', nCols: G.map((a) => a.l), nGrid: 'display: grid; grid-template-columns: 96px repeat(' + G.length + ', minmax(0, 1fr))', nRows,
        key: ['red', 'org', 'yel', 'ok', 'hi', 'none'].map((k) => ({ t: L[k][3], bg: L[k][0], fg: L[k][1], m: L[k][2] })),
        src: [['Michigan State, vegetable nutrient needs (E2934)', 'https://www.canr.msu.edu/fertrec/uploads/E-2934-MSU-Nutrient-recomdns-veg-crops.pdf'], ['Minnesota, fruit and vegetable nutrients', 'https://conservancy.umn.edu/server/api/core/bitstreams/5ec79b89-2ee9-4e35-9af6-2292ca155b25/content'], ['BC government, soil test ratings', 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/soil-nutrients/nutrient-management/info_for_soil_nutrient_test_result_interpretation.pdf'], ['Oregon State, soil test guide (EC 1478)', 'https://extension.oregonstate.edu/catalog/ec-1478-soil-test-interpretation-guide'], ['Washington State, orchard soil ranges', 'https://treefruit.wsu.edu/orchard-management/soils-nutrition/soil-recommended-ranges-for-washington-tree-fruit-production']].map(([t, u]) => ({ t, u })) , labs: 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/soil-nutrients/600-series/nutrient_testing_laboratories_factsheet_july_2026.pdf' };
    }
    let wt = null;
    if (at('water')) {
      const X = s.wx === 'live' ? s.live || { ...WX.june, blank: true } : WX[s.wx], base = new Date(X.live ? X.y : LF.getFullYear(), X.m, X.d), by = base.getFullYear(), LFb = new Date(by, LF.getMonth(), LF.getDate()), dayAt = (o) => add(base, o), SHOW = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const mid = (a) => Math.round((a[0] + a[1]) / 2 * 7), when = (o) => o <= 0 ? 'today' : o === 1 ? 'tomorrow' : DN[dayAt(o).getDay()] + ', ' + fmt(dayAt(o));
      // Which crops are in the ground on the day shown, and how far along they are.
      const veg = (c) => { const g = GROW[c.id], st = c.abs ? new Date(base < new Date(by, 8, 23) ? by - 1 : by, 8, 23) : c.sow ? add(LFb, mid(c.sow)) : add(LFb, mid(c.out) - g.out), n = Math.round((base - st) / 864e5); return { n, g, on: n >= (g.out || 0) && n <= g.end }; };
      const cover = (g, n) => { let i = 0; g.st.forEach((q, k) => { if (n >= q.a) i = k; }); const a = g.st[i], b = g.st[i + 1] || { a: g.end, g: 1 }; return { v: cl((a.g + (b.g - a.g) * cl((n - a.a) / (b.a - a.a))) / .75), last: i === g.st.length - 1 ? cl((n - a.a) / (g.end - a.a)) : 0 }; };
      const resting = s.wg === 'fruit' && X.live && (X.m >= 10 || X.m <= 2);
      const all = resting ? [] : s.wg === 'fruit' ? [...shown(T).map((c) => ({ c, kind: 'tree' })), ...shown(B).map((c) => ({ c, kind: 'berry' }))] : C.filter((c) => (s.wg === 'house' ? c.gh === 'w' : fit(c.id) === 'good' || fit(c.id) === 'risky') && veg(c).on).map((c) => ({ c, kind: 'crop' }));
      const fruit = s.wg === 'fruit', G = 100 * .092903 / 3.78541, GMAX = 200, GST = 5, unit = '100 square feet', gal = (mm) => Math.round(mm * G);
      const week = s.irr[s.wg], roof = s.wg === 'house', every = s.step === 1 ? 'a day' : s.step === 2 ? 'every 2nd day' : 'once a week';
      const base0 = all.map(({ c, kind }) => {
        const [a, m, e, dep, p] = KC[c.id], v = kind === 'crop' ? veg(c) : null, k = (o) => { if (!v) return m; const q = cover(v.g, v.n + o); return q.last ? m + (e - m) * q.last : a + (m - a) * q.v; };
        const z = v ? Math.max(.15, dep * (.4 + .6 * cover(v.g, v.n).v)) : dep, go = (w) => waterRun(X, SOIL[s.soil][1], k, z, p, roof, w, s.step), dry = go(0), firstLow = (o) => o.findIndex((q, i) => i >= NOW && q.left <= 0);
        // Smallest weekly amount that keeps today and the next 7 days out of the orange.
        let min = 0; while (min <= GMAX && firstLow(go(min / G).out) >= 0) min += GST;
        return { c, kind, dry, wet: go(week / G), min, firstLow, i0: firstLow(dry.out) };
      }).sort((x, y) => (x.i0 < 0 ? 99 : x.i0) - (y.i0 < 0 ? 99 : y.i0) || x.dry.out[NOW].f - y.dry.out[NOW].f);
      const mk = (w) => base0.map(({ c, kind, dry, wet, min, firstLow }, ix) => {
        const o = (w ? wet : dry).out, now1 = o[NOW], next = o.slice(NOW + 1), back = o.slice(0, NOW), sum = (l, f) => gal(l.reduce((n, q) => n + q[f], 0)), li0 = firstLow(o), low = li0 < 0 ? -1 : li0 - NOW, H = heat(now1.f), key = w + c.id, opened = s.wopen === key;
        const has = Math.max(0, gal(now1.left)), need = sum(next, 'use'), rain = sum(next, 'rain'), irr = sum(next, 'gave'), lost = sum(o, 'lost'), mx = Math.max(has + rain + irr, need, 1), pc1 = (n) => n / mx * 100 + '%';
        return { id: c.id, name: c.n, low, open: opened, go: set({ wopen: opened ? '' : key }), sub: low < 0 ? (o.slice(NOW).some((q) => q.f < .12) ? 'Just enough' : 'Fine all week') : low === 0 ? 'Short today' : low === 1 ? 'Short tomorrow' : 'Short ' + DN[dayAt(low).getDay()], strong: low >= 0 && low <= 1 ? 700 : 400, line: line(ix),
          cells: SHOW.map((d) => { const q = o[NOW + d], h = heat(q.f); return { bg: h[1], edge: d === 0 ? '2px solid #1D2033' : '0', dot: w && q.gave > 0 ? h[3] : 'transparent' }; }), aria: c.n + (w ? ' with irrigation, ' : ' with rain only, ') + H[2].toLowerCase() + ' today. ' + (low < 0 ? 'Enough all week' : 'Runs short ' + when(low)),
          state: H[2], stateBg: H[1], stateFg: H[3], bars: [['In the soil now', has, '#24597A'], ['Rain forecast', rain, '#7FB2CC'], ...(w ? [['Irrigation', irr, '#2F6B45']] : []), ['Crop needs', need, '#EE9A3A']].map(([l, n, bg]) => ({ l, v: n + ' gal', w: pc1(n), bg })),
          say: min > GMAX ? 'Even ' + GMAX + ' gallons a week is not enough when given this way. Water more often.' : min === 0 ? 'No irrigation needed. ' + (roof ? '' : (X.live ? 'What is in the soil and the rain forecast cover it.' : 'Rain is enough in this example.')) : 'It needs about ' + min + ' gallons a week of irrigation for each ' + unit + '.' + (w ? week >= min ? ' You are giving ' + week + ', which covers it.' : ' You are giving ' + week + ', so add about ' + (min - week) + '.' : ''),
          past: 'In the last 14 days a well watered crop would use ' + sum(back, 'use') + ' gallons for each ' + unit + '. Rain gave ' + sum(back, 'rain') + (w ? ' and irrigation gave ' + sum(back, 'gave') + '.' : '.') + (w && lost >= 5 * G ? ' About ' + lost + ' gallons of irrigation over the three weeks would drain past the roots.' : ''),
          page: open(kind, c.id), pageT: 'Open the ' + c.n.toLowerCase() + ' page' };
      });
      const rows = mk(0), rows2 = mk(1), okay = rows2.filter((x) => x.low < 0).length, fineDry = rows.filter((x) => x.low < 0).length, mins = base0.map((q) => q.min), top2 = Math.max(0, ...mins);
      const T0 = X.days[NOW], his = SHOW.map((d) => X.days[NOW + d]), top1 = Math.max(...his.map((d) => d[0])), bot = Math.min(...his.map((d) => d[1])), rmax = Math.max(12, ...his.map((d) => d[2])), past = X.days.slice(0, NOW), fut = X.days.slice(NOW + 1), rs = (l) => Math.round(l.reduce((n, d) => n + d[2], 0));
      wt = { src: [['BC Ministry of Agriculture, soil water and rooting depth', 'https://www.irrigationtoolbox.com/ReferenceDocuments/Extension/BCExtension/619000-1.pdf'], ['FAO, crop water use factors', 'https://www.fao.org/4/x0490e/x0490e0b.htm'], ['FAO, soil water balance', 'https://www.fao.org/4/x0490e/x0490e0e.htm']].map(([t, u]) => ({ t, u })), rows, none: rows.length ? '' : resting ? 'Trees and berries are resting for the winter, so there is nothing to water.' : 'Nothing in this group is in the ground ' + (X.live ? 'right now. Tap Hot July above to see how the watering maps work in summer.' : 'on the example day.'), date: DN[base.getDay()] + ', ' + fmt(base), now: deg(X.live ? X.temp : T0[0]), low: (X.live ? 'High ' + deg(T0[0]) + ', low ' : 'Low ') + deg(T0[1]), sum: X.sum, exs: chip([['live', 'Live now'], ...Object.keys(WX).map((k) => [k, WX[k].t])], s.wx, 'wx').map((q, i) => ({ ...q, pick: set({ wx: ['live', ...Object.keys(WX)][i], wopen: '' }) })), ok: !X.blank, any: rows.length > 0, credit: s.wx === 'live',
        noteBg: s.wx === 'live' ? '#CFE0E6' : '#F8E2A6', noteHead: s.wx !== 'live' ? 'Example weather.' : X.blank && s.liveErr ? 'No weather yet.' : X.blank ? 'Getting the weather.' : 'Live weather for ' + pc.n + '.',
        note: s.wx !== 'live' ? 'This is a made-up week, to show how the maps work.' : X.blank ? (s.liveErr ? 'The weather service did not answer. Check your signal, or try an example week.' : 'This takes a moment.') : 'Updated ' + new Date(s.liveAt).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' }).replace(/\.$/, '') + '.' + (s.liveErr ? ' A newer update did not load.' : '') + (X.snow ? ' Snow is counted as melted water.' : ''), retry: s.wx === 'live' && s.liveErr ? () => this.weather(true) : null,
        soils: chip(Object.keys(SOIL).map((k) => [k, SOIL[k][0]]), s.soil, 'soil'), groups: chip([['out', 'Outdoor veggies'], ['house', 'Greenhouse'], ['fruit', 'Fruit']], s.wg, 'wg'),
        facts: [{ k: 'Last 14 days', v: rs(past) + ' mm rain' }, { k: 'Today', v: 'Crops use up to ' + r1(eto(T0, X.ra) * 1.15) + ' mm' }, { k: 'Next 7 days', v: rs(fut) + ' mm rain' }],
        days: SHOW.map((d, i) => ({ l: d === 0 ? 'Now' : 'SMTWTFS'[dayAt(d).getDay()], hi: Math.round(his[i][0]), w: d === 0 ? 700 : 400, top: (top1 - his[i][0]) / (top1 - bot) * 46 + 'px', h: Math.max(6, (his[i][0] - his[i][1]) / (top1 - bot) * 46) + 'px', rh: his[i][2] / rmax * 30 + 'px', r: his[i][2] >= 1 ? Math.round(his[i][2]) : '', bg: d > 0 ? '#F2B33D88' : '#F2B33D', rb: d > 0 ? '#7FB2CC' : '#24597A' })),
        key: HEAT.map((h) => ({ t: h[2], bg: h[1] })), head: !rows.length ? 'Weather, day by day' : (rows.length === 1 ? rows[0].name + (fineDry ? ': enough water with ' : ': not enough water with ') : fineDry + ' of ' + rows.length + ' crops have enough water with ') + (roof ? 'no watering' : 'rain alone'), head2: !rows.length ? '' : (rows.length === 1 ? rows[0].name + (okay ? ': enough' : ': not enough') + ' water with irrigation' : okay + ' of ' + rows.length + ' crops have enough water with irrigation'),
        rows2, week, weekT: week + ' gal', forT: 'US gallons for each ' + unit, gmax: GMAX, gstep: GST, unitT: 'Gallons are for each ' + unit + '.', per: week ? 'That is ' + Math.round(week / 7 * s.step) + ' gallons ' + every + ', the same as ' + r1(week / G) + ' mm of rain a week.' + (fruit ? ' Size it to the ground under the branches: a 10 by 10 ft patch is 100 square feet.' : ' A bed 4 ft wide and 25 ft long is 100 square feet.') : 'No irrigation, so both maps match.', slide: (ev) => { const n = +ev.target.value; this.setState((q) => ({ irr: { ...q.irr, [q.wg]: n } })); }, steps: chip([[1, 'Every day'], [2, 'Every 2nd day'], [7, 'Once a week']], s.step, 'step'),
        best: !rows.length ? '' : top2 > GMAX ? 'Some crops here need more than ' + GMAX + ' gallons a week.' : top2 === 0 ? 'Nothing here needs irrigation ' + (X.live ? 'this week.' : 'in this example.') : 'The thirstiest crop here needs about ' + top2 + ' gallons a week.',
        house: roof ? 'Greenhouse beds get no rain, so this shows them with no watering at all.' : '' };
    }
    const list = s.tab === 'orchard' ? shown(T).map((x) => [x, 'tree']) : s.tab === 'pests' ? P.filter((x) => x.k.includes(s.pk)).map((x) => [x, 'pest']) : shown(B).map((x) => [x, 'berry']);
    const daily = ['Animals: fresh water and feed', 'Animals: all up, eating and moving well', 'Chickens: eggs and coop check', 'Seedlings and greenhouse: check the soil'];
    const warm = s.gh === 'w';
    const gov = 'https://www2.gov.bc.ca/gov/content/industry/agriculture-seafood/programs/premises-id';
    const prem = { h: 'Paperwork', items: li(['BC requires a Premises ID for pigs and poultry, hobby farms included. It is free.']), src: 'Government of BC', url: gov };
    const pigs = [
      { h: 'Feed safely', items: li(['It is illegal in Canada to feed pigs meat, or food waste that may contain it.', 'Kitchen and table scraps are not recommended at all, since they may have touched meat.']), src: 'Canadian Food Inspection Agency', url: 'https://inspection.canada.ca/en/inspect-and-protect/feed-pigs' },
      { h: 'Call the vet if you see', items: li(['Eating or drinking less, weakness or limping', 'Coughing, vomiting or diarrhea', 'Skin colour changes, shivering or huddling', 'Keep a sick pig apart, and feed the healthy ones first.']), src: 'Canadian Food Inspection Agency', url: 'https://inspection.canada.ca/en/inspect-and-protect/sick-pigs' },
      { h: 'Manure', items: li(['Keep pig manure off vegetable beds and out of garden compost, because its parasites can infect people.']), src: 'University of Maine Extension', url: 'https://extension.umaine.edu/publications/2510e/' }, prem];
    const hens = [
      { h: 'Keep avian flu out', items: li(['Keep wild birds away with netting, and cover the feed.', 'Keep the flock off ponds and standing water.', 'Wear boots that you use only in the coop.', 'Report unexplained illness or deaths to a vet or the CFIA.']), src: 'Government of BC', url: 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/animal-health/ai_enhanced_biosecurity_for_small_scale_poultry_producers.pdf' },
      { h: 'Manure', items: li(['Raw manure goes on at least 120 days before you harvest anything that touches the soil.', 'Hot composting to 60 °C lowers the risk further.']), src: 'University of Maine Extension', url: 'https://extension.umaine.edu/publications/2510e/' }, prem];
    const bed = (id, no, set3, k) => {
      const at = (y) => set3[(k + y) % set3.length], g = at(s.year), on = s.bed === id;
      return { no, name: g.n, crops: g.c, bg: g.bg, fg: g.fg, open: on, pick: set({ bed: on ? '' : id }), plan: [1, 2, 3].map((n) => ({ y: String(Y + s.year + n), n: at(s.year + n).n })) };
    };
    const count = (id) => (e) => { const n = +e.target.value; this.setState((p) => ({ beds: { ...p.beds, [id]: n } })); };
    const FN = (key, label, date) => ({ label, date: fmt(date), minus: () => this.setState((p) => ({ [key]: Math.max(-6, p[key] - 1) })), plus: () => this.setState((p) => ({ [key]: Math.min(6, p[key] + 1) })), minusLabel: label + ', one week earlier', plusLabel: label + ', one week later' });
    const L = s.live, ahead = L ? L.days.slice(14) : [], cold = ahead.reduce((a, d, i) => d[1] < ahead[a][1] ? i : a, 0);
    const wxCard = { go: set({ tab: 'water', wx: 'live', stack: [] }), ...(L ? { temp: deg(L.temp), sum: L.sum, line: 'High ' + deg(L.days[14][0]) + ', low ' + deg(L.days[14][1]) + '. Coldest in the next week: ' + deg(ahead[cold][1]) + ' ' + (cold ? 'on ' + new Date(L.y, L.m, L.d + cold).toLocaleDateString('en-CA', { weekday: 'long' }) : 'today') + '.' } : { temp: '', sum: s.liveErr ? 'No weather yet' : 'Getting the weather', line: s.liveErr ? 'It will load when there is signal.' : 'One moment.' }) };
    return {
      wxCard, w, paint: this.ptRef || (this.ptRef = (el) => { this.pt = el; if (el) this.paint(); }), drawing: this.dwRef || (this.dwRef = (el) => { this.dw = el; }), vegRow: this.vrRef || (this.vrRef = (el) => { this.vr = el; if (el) this.centreVeg(); }),
      scroller: this.scRef || (this.scRef = (el) => { this.sc = el; }), monthRow: this.mrRef || (this.mrRef = (el) => { this.mr = el; }),
      title, subtitle, d, isDetail: !!top, isInfo: !!top && !isPlace && !isYard, isPlace, isYard, openYard: open('yard', ''), openPlace: open('place', ''),
      mapSub: s.yard ? 'Your picture, with ' + s.pins.length + (s.pins.length === 1 ? ' spot' : ' spots') : 'Add a picture of your yard',
      placeName: pc.n, placeLine: season + ' frost-free days, winter zone ' + pc.z, pq: s.pq, setPq: (e) => this.setState({ pq: e.target.value }),
      placeList: PLACES.map((x, i) => [x, i]).filter(([x]) => (x.n + ' ' + x.r).toLowerCase().includes(s.pq.trim().toLowerCase())).map(([x, i]) => ({ t: x.n + ', ' + x.r, on: i === s.place, bg: i === s.place ? INK : '#EBE4D4', fg: i === s.place ? PAPER : INK, pick: () => { this.setState({ place: i, last: 0, first: 0, pq: '', all: false, days: {} }); this.weather(); } })),
      placeNone: s.pq.trim() && !PLACES.some((x) => (x.n + ' ' + x.r).toLowerCase().includes(s.pq.trim().toLowerCase())) ? 'This test version only knows the towns listed here. Clear the box to see them.' : '',
      placeFacts: facts([['Last frost', fmt(LF)], ['First frost', fmt(FF)], ['Season', season + ' frost-free days'], ['Winter low', 'About ' + pc.cold + ' in a typical year, zone ' + pc.z]]), placeVia: pc.via || '',
      suits: [['good', 'Grows well outside'], ['house', 'Best in a greenhouse'], ['risky', 'Risky'], ['no', 'Not suited, so hidden']].map(([k, h]) => { const l = [...C, ...T, ...B].filter((x) => fit(x.id) === k); return { h, n: l.length, bg: k === 'good' ? '#D5E2BC' : FIT[k][1], list: l.map((x) => x.n).join(', ') }; }).filter((x) => x.n),
      placeSrc: PLACE_SRC.map(([t, u]) => ({ t, u })),
      filter: (() => { const l = s.tab === 'orchard' ? T : s.tab === 'grow' && s.grow === 'crops' ? C : s.tab === 'grow' && s.grow === 'berries' ? B : null; if (!l || top) return null; const out = l.filter((x) => fit(x.id) === 'no'); return { t: !out.length ? (l.some((x) => fit(x.id) !== 'good') ? 'All shown for ' + pc.n + '. Labels mark the ones that need extra care.' : 'Everything here suits ' + pc.n + '.') : s.all ? 'Showing all. Some do not suit ' + pc.n + '.' : 'Hidden for ' + pc.n + ': ' + out.map((x) => x.n.toLowerCase()).join(', ') + '.', btn: out.length ? (s.all ? 'Hide them' : 'Show all') : null, go: set({ all: !s.all }) }; })(),
      yard: s.yard, noYard: !s.yard, yardErr: s.yardErr, yardRef: this.ydRef || (this.ydRef = (el) => { this.yd = el; }),
      pickYard: (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
        im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); this.setState({ yard: cv.toDataURL('image/jpeg', .85), pins: [], pin: -1, yardErr: '' }); };
        im.onerror = () => { URL.revokeObjectURL(url); this.setState({ yardErr: 'That file did not open as a picture. Try a photo or a screenshot.' }); }; im.src = url;
      },
      addPin: (e) => { const b = this.yd.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100; this.setState((p) => ({ pins: [...p.pins, { x, y, l: '' }], pin: p.pins.length })); },
      pins: s.pins.map((p, i) => ({ no: i + 1, left: p.x + '%', top: p.y + '%', on: i === s.pin, ring: i === s.pin ? '#D9482B' : INK, bg: p.l ? INK : '#F2B33D', fg: p.l ? PAPER : INK, label: p.l || 'Not named yet', line: line(i), aria: 'Spot ' + (i + 1) + ', ' + (p.l || 'not named yet'), pick: set({ pin: i }) })), hasPins: s.pins.length > 0,
      pinNow: s.pins[s.pin] ? { head: 'What is spot ' + (s.pin + 1) + '?', choices: SPOT_NAMES.map((t) => ({ t, on: s.pins[s.pin].l === t, bg: s.pins[s.pin].l === t ? INK : '#EBE4D4', fg: s.pins[s.pin].l === t ? PAPER : INK, pick: () => this.setState((p) => ({ pins: p.pins.map((q, i) => i === p.pin ? { ...q, l: t } : q) })) })), del: () => this.setState((p) => ({ pins: p.pins.filter((_, i) => i !== p.pin), pin: -1 })) } : null,
      dropYard: () => this.setState({ yard: null, pins: [], pin: -1 }),
      back: () => { this.stop(); this.setState((p) => ({ stack: p.stack.slice(0, -1), bad: false, on: false })); },
      isToday: at('today'), isGrow: at('grow'), isAnimals: at('animals'), isPests: at('pests'), wt, sl, isList: at('orchard') || at('pests') || (at('grow') && s.grow === 'berries'),
      letters: li('JFMAMJJASOND'.split('')),
      season: { left: pct(LF) + '%', width: pct(FF) - pct(LF) + '%', now: pct(now) + '%', days: Math.round((FF - LF) / 864e5) },
      frost: [FN('last', 'Last spring frost', LF), FN('first', 'First fall frost', FF)],
      daily: daily.map((text, i) => ({ text, on: !!s.done[i], line: line(i), box: s.done[i] ? '#2F6B45' : '#FFFDF7', ink: s.done[i] ? '#545867' : '#1D2033', strike: s.done[i] ? 'line-through' : 'none', toggle: () => this.setState((p) => ({ done: { ...p.done, [i]: !p.done[i] } })) })),
      months: MON.map((t, i) => ({ t, on: i === m, pick: set({ month: i }), bg: i === m ? '#1D2033' : '#EBE4D4', fg: i === m ? '#FFFDF7' : '#1D2033' })), jobs,
      growTabs: [['crops', 'Veggies'], ['berries', 'Berries'], ['beds', 'Beds'], ['house', 'Greenhouse']].map(([v, t]) => ({ t, on: v === s.grow, pick: set({ grow: v }), bg: v === s.grow ? '#FFFDF7' : 'transparent' })),
      gCrops: s.grow === 'crops', gBeds: s.grow === 'beds', gHouse: s.grow === 'house',
      query: s.q, setQuery: (e) => this.setState({ q: e.target.value }),
      lenses: chip([['dates', 'Dates'], ['feed', 'Feeding'], ['water', 'Water'], ['light', 'Light']], s.lens, 'lens'), lensDates: s.lens === 'dates',
      lensNote: { dates: 'Worked out from a last frost of ' + fmt(LF) + '. Tap a crop for exact dates.', feed: 'How hungry each crop is. Heavy feeders want the most compost.', water: 'Rain plus watering each week. One millimetre is one litre per square metre.', light: 'Direct sun each day. Leafy and root crops cope best with some shade.' }[s.lens],
      crops: (s.tab === 'grow' && s.grow === 'crops' && !top ? hit : []).map((c, i) => ({ tag: tag(c.id), img: vegArt(c.id), name: c.n, right: right(c), bars: s.lens === 'dates' ? wins(c) : null, line: line(i), go: open('crop', c.id) })), noCrops: !hit.length,
      year: Y + s.year, yearUp: () => this.setState((p) => ({ year: Math.min(7, p.year + 1) })), yearDown: () => this.setState((p) => ({ year: Math.max(0, p.year - 1) })),
      firstYear: Y, beds: Array.from({ length: s.beds.garden }, (_, i) => bed('o' + i, i + 1, G, Math.floor(i * 4 / s.beds.garden))), bedCount: s.beds.garden, houseCount: s.beds.house, setBeds: count('garden'), setHouse: count('house'),
      houses: [{ n: 'Greenhouse', size: s.beds.house + (s.beds.house === 1 ? ' bed' : ' beds'), beds: Array.from({ length: s.beds.house }, (_, i) => bed('h' + i, i + 1, warm ? GW : GC, i)) }],
      ghNote: warm ? 'Summer crops. Each family moves to the next bed every year and comes back after three.' : 'Cool-season crops that follow the summer ones. Each family comes back to a bed after three years.',
      ghTabs: chip([['c', 'Fall to spring'], ['w', 'Summer']], s.gh, 'gh'),
      gh: { temps: [{ k: 'Aim for, by day', v: warm ? '16 to 29 °C' : '10 to 21 °C' }, { k: 'At night', v: warm ? '13 to 18 °C' : '7 to 13 °C' }], crops: C.filter((c) => c.gh === s.gh).map((c) => ({ t: c.n, go: open('crop', c.id) })), tips: li(warm ? ['Give these crops as much light as you can.', 'Pollinate tomatoes, peppers, eggplant, melons and squash by hand.', 'Keep air moving to hold back powdery mildew.', 'Cucumbers like it warmest, at 24 to 27 °C by day.'] : ['These crops cope with short dips close to freezing.', 'Bright light matters less than it does for summer crops.', 'Vent on mild days, because cabbage and broccoli heads split when it is warm and humid.']) },
      pestTabs: chip([['v', 'Veggies'], ['b', 'Berries'], ['t', 'Fruit trees']], s.pk, 'pk'),
      rows: list.map(([x, k], i) => ({ tag: k === 'pest' ? null : tag(x.id), img: k !== 'pest' ? art(x.id) : s.pk === 'v' ? vegArt(...PEST_ART[x.id], true) : null, name: x.n, sub: x.sub, line: line(i), go: open(k, x.id) })),
      listNote: s.tab === 'orchard' ? (s.place === 0 ? 'Bears come for ripe fruit around Castlegar, so pick as it ripens and clear what falls. If you have too much, Harvest Match Castlegar connects you with volunteer pickers.' : 'Pick fruit as it ripens and clear what falls, because it draws wildlife and pests.') : s.tab === 'pests' ? 'Tap what you are seeing.' : 'More berries can be added later.',
      aniTabs: chip([['hens', 'Chickens'], ['pigs', 'Pigs']], s.ani, 'ani'), isHens: s.ani === 'hens', aniArt: s.tab === 'animals' ? art(s.ani === 'hens' ? 'hen' : 'pig') : '', aniHead: ANI[s.ani === 'hens' ? 'hen' : 'pig'].sub, aniOpen: open('animal', s.ani === 'hens' ? 'hen' : 'pig'), eggs: s.eggs, eggUp: () => this.setState((p) => ({ eggs: p.eggs + 1 })), eggDown: () => this.setState((p) => ({ eggs: Math.max(0, p.eggs - 1) })),
      draft: s.draft, setDraft: (e) => this.setState({ draft: e.target.value }), addNote: () => this.setState((p) => p.draft.trim() ? { notes: [{ t: p.draft.trim(), a: p.ani, d: fmt(new Date()) }, ...p.notes], draft: '' } : null),
      notes: s.notes.filter((n) => n.a === s.ani).map((n) => ({ t: n.t, d: n.d })), aniSections: s.ani === 'hens' ? hens : pigs,
      nav: [['today', 'Today'], ['grow', 'Grow'], ['orchard', 'Orchard'], ['water', 'Water'], ['soil', 'Soil'], ['animals', 'Animals'], ['pests', 'Pests']].map(([v, t]) => ({ t, icon: ICON[v], cur: s.tab === v ? 'page' : 'false', go: () => { this.stop(); this.setState({ tab: v, stack: [], bad: false, on: false }); }, fg: s.tab === v ? '#1D2033' : '#545867', bg: s.tab === v ? '#D5E2BC' : 'transparent' }))
    };
  }
}

new FarmApp().mount(document.getElementById('app'), document.getElementById('view'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
