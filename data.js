// Crops, drawings, pests, soil and water figures.
// ---- Drawing: one soil block, cut through at the plant, for every vegetable ----
const INK = '#1D2033', PAPER = '#FFFDF7';
const cl = (v) => Math.max(0, Math.min(1, v)), r1 = (v) => Math.round(v * 10) / 10;
const circ = (x, y, r, q) => { q = q || r; return `M${r1(x - r)} ${r1(y)}a${r1(r)} ${r1(q)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(q)} 0 1 0 ${r1(-2 * r)} 0Z`; };
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const X = 195, Y = 326, UP = -Math.PI / 2;
// Leaf shapes: stalk share, width, edge ripple, ripples, where it is widest, rib colour.
const LEAF = {
  strap: { s: 0, w: .055, p: .25 }, tube: { s: 0, w: .035, p: .2 }, ovate: { s: .18, w: .24, p: .45 }, jag: { s: .1, w: .3, r: .2, k: 5, p: .45 },
  spoon: { s: .42, w: .2, p: .45 }, chard: { s: .36, w: .23, r: .14, k: 5, p: .5 }, beet: { s: .42, w: .16, r: .06, k: 4, p: .45, rib: '#A3284F' },
  radish: { s: .16, w: .17, r: .3, k: 4, p: .72 }, cole: { s: .22, w: .31, r: .07, k: 5, p: .58, rib: '#CFE0B8' }, frill: { s: .3, w: .23, r: .34, k: 8, p: .55, rib: '#CFE0B8' }, lett: { s: 0, w: .36, r: .13, k: 6, p: .7, rib: '#E4EDC4' }
};
function scene(c, day, bad) {
  let i = 0; c.st.forEach((s, k) => { if (day >= s.a) i = k; });
  const st = c.st[i], nx = c.st[i + 1], b = bad ? st.b : '', fr = (day - st.a) / ((nx ? nx.a : c.end) - st.a);
  const g0 = st.g, g1 = nx ? nx.g : 1, F = c.f;
  let G = i === 0 ? cl((fr - .75) * 4) * g1 : g0 + (g1 - g0) * cl(fr);
  if (b === 'rot') G = 0;
  const inside = !!c.out && day < c.out, close = day < (c.out || c.close), lampOn = inside && i < 2, snow = st.k === 'winter';
  const zg = ['rosette', 'root', 'bulb'].includes(F.form) ? 1.36 : 1, S = close ? 56 : 150 / zg, D = close ? 54 : F.root ? 66 : 74 / Math.sqrt(zg), fit = S / 150, an = {};
  let out = []; const add = (d, f, s, w) => out.push({ d, f: f || 'none', s: s || INK, w: w || 1.6 });
  const at = (n) => (c.st.find((s) => s.k === n) || { a: 1e6 }).a;
  // Sky
  if (!lampOn) {
    add(circ(50, 52, 20), snow ? '#EADFC2' : '#F2B33D');
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; add(`M${r1(50 + 27 * Math.cos(a))} ${r1(52 + 27 * Math.sin(a))}L${r1(50 + 35 * Math.cos(a))} ${r1(52 + 35 * Math.sin(a))}`); }
  }
  const sky = out; out = [];
  // Soil block
  const L = [X - S, Y - S / 2], R = [X + S, Y - S / 2], B = [X, Y - S];
  if (inside) {
    const m = 84, y = Y + D + 1, hot = lampOn && c.mat;
    add(`M${X} ${y + 14}L${X - m} ${y + 14 - m / 2}L${X} ${y + 14 - m}L${X + m} ${y + 14 - m / 2}Z`, hot ? '#D98B5F' : '#E3D9C3');
    add(`M${X - m} ${y + 14 - m / 2}v5L${X} ${y + 19}L${X + m} ${y + 14 - m / 2}v-5L${X} ${y + 14}Z`, hot ? '#B96A41' : '#C9BC9E');
    an.mat = [122, 354];
  }
  add(`M${X} ${Y}L${L}L${B}L${R}Z`, snow ? '#F4F6F7' : close ? '#7A5A41' : '#8B684A');
  const lay = close ? D : 34;
  add(`M${X} ${Y}L${L}v${lay}L${X} ${Y + lay}Z`, '#6B4C36'); add(`M${X} ${Y}L${R}v${lay}L${X} ${Y + lay}Z`, '#5A3F2D');
  if (snow) add(`M${L}L${X} ${Y}L${R}v7q-14 6 -28 12q-10 -3 -28 9L${X} ${Y + 7}q-14 -2 -28 -10q-14 -1 -28 -12Z`, '#F4F6F7');
  const tick = [[-70, -44], [-40, -62], [-96, -50], [-16, -88], [28, -100], [60, -58], [96, -46], [44, -36], [-30, -34], [10, -122], [-58, -78], [74, -82]];
  if (!close) {
    add(`M${X} ${Y + lay}L${L[0]} ${L[1] + lay}V${L[1] + D}L${X} ${Y + D}Z`, '#B08A62'); add(`M${X} ${Y + lay}L${R[0]} ${R[1] + lay}V${R[1] + D}L${X} ${Y + D}Z`, '#997550');
    for (const [dx, dz, q] of [[-96, 50, 4], [-120, 62, 6], [82, 50, 4], [118, 60, 5]]) add(circ(X + dx * fit, Y - Math.abs(dx * fit) / 2 + dz * D / 74, q * fit), '#D8C7A6', INK, 1.2);
    for (const [tx, ty] of tick) { const dx = tx * fit, dy = ty * fit; add(`M${r1(X + dx)} ${r1(Y + dy)}l7 -3M${r1(X + dx + 9)} ${r1(Y + dy + 2)}l5 2`, 'none', '#4A3324', 1.4); }
    if (st.mulch) for (const [dx, dy] of [[-34, -26], [-54, -40], [-20, -48], [22, -26], [44, -44], [6, -64], [-8, -26], [30, -62], [-40, -56], [64, -46], [-80, -52], [88, -56], [-10, -100], [24, -84]]) { const x = X + dx * fit, y = Y + dy * fit; add(`M${r1(x - 11 * fit)} ${r1(y + 3)}L${r1(x + 11 * fit)} ${r1(y - 4)}M${r1(x - 8 * fit)} ${r1(y - 4)}L${r1(x + 9 * fit)} ${r1(y + 4)}`, 'none', '#E3C67C', 2.6 * fit); }
  }
  an.soil = close ? [X - 24, Y + 34] : [X - 60 * fit, Y + 20 * fit]; an.mulch = [X - 80 * fit, Y - 52 * fit]; an.tray = [X - 40, Y + 26];
  // Fine roots
  const rg = cl(st.k === 'winter' ? .35 + fr * .3 : G * 2.4) * (F.form === 'root' ? .6 : 1);
  if (rg > 0) for (const sd of [-1, 1]) for (const [dx, dz, s0] of [[8, 46, 0], [30, 40, .06], [62, 28, .25], [96, 40, .5], [44, 60, .4], [120, 24, .7]]) {
    const k = cl((rg - s0) * 3); if (!k) continue;
    const ex = Math.min(dx * k, S - 8), ez = Math.min(8 + dz * k, D - 8), mx = ex * .55;
    add(`M${X} ${Y + 8}Q${r1(X + sd * mx)} ${r1(Y + 8 - mx / 2 + ez * .2)} ${r1(X + sd * ex)} ${r1(Y - ex / 2 + ez)}`, 'none', '#F3E6CC', r1(1 + rg));
  }
  an.roots = close ? [X - 20, Y + 24] : [X - 45 * fit, Y + 26 * fit];
  // Seed
  const sd = c.seed || [6, 4, '#E8CF9A'];
  if (i === 0 || (i === 1 && fr < .35) || snow) { const y = Y + (c.big ? 20 : 12); if (F.clove) { const u = b === 'lift' ? 17 : 0; add(`M${X} ${y - 15 - u}q12 10 8 20q-8 6 -16 0q-4 -10 8 -20Z`, b === 'weak' ? '#CDB08C' : '#F1E3E4'); if (b === 'weak') for (const [x, q] of [[-3, -2], [3, 2], [0, -7]]) add(circ(X + x, y + q, 1.8), '#6B4A2C', INK, .5); } else { add(circ(X, y, sd[0], sd[1]), sd[2]); if (F.tubers) for (const [x, q] of [[-7, -2], [4, 3], [8, -3]]) add(circ(X + x, y + q, 1.2), '#7A5532', INK, .6); } an.seed = [X + sd[0], y]; }
  else an.seed = [X + 5, Y + 12];
  if (b === 'rot') for (let k = 0; k < 9; k++) add(`M${X - 30 + k * 7} ${Y - 14 - (k % 3) * 5}q4 -9 8 0q3 6 7 -2`, 'none', '#FFFFFF', 1.8);
  // ---- plant helpers ----
  const tint = { yellow: ['#D9C24E', .75], wilt: ['#B9A94A', .55], scorch: ['#E3DDAE', .8], silver: ['#C9CFC6', .75], cold: ['#8E7FA0', .5] }[b];
  const shade = (col) => tint ? mix(col, tint[0], tint[1]) : F.tubers && st.k === 'ripe' ? mix(col, '#C9B25A', .25 + .6 * cl(fr)) : col;
  const greens = F.col || ['#5E9447', '#3F7536', '#7FAE5C'];
  const stem = (d, w, col) => { add(d, 'none', INK, r1(w + 2.4)); add(d, 'none', col || '#7FAE5C', r1(w)); };
  const marks = (P, len, seed) => { // P(t, o) gives a point on the leaf
    const put = (n, r, f, s, sw, span) => { for (let k = 0; k < n; k++) { const t = .42 + .5 * ((k * .37 + seed * .13) % 1), o = (((k * .61 + seed * .29) % 1) - .5) * (span || 1); const [x, y] = P(t, o); add(circ(x, y, r * (.7 + (k % 3) * .25)), f, s, sw); } };
    if (b === 'holes') put(Math.max(3, Math.round(len / 9)), 1.7, PAPER, INK, .7, 1.1);
    if (b === 'chew') put(Math.max(2, Math.round(len / 26)), Math.min(5.5, len * .08), '#5A3F2D', INK, 1.2, 1.6);
    if (b === 'mildew') put(Math.max(3, Math.round(len / 10)), Math.min(5, len * .07), '#FFFFFF', '#C9CCD6', .8, 1.1);
    if (b === 'spots') put(Math.max(3, Math.round(len / 11)), 2.3, '#7A4A2A', INK, .6, 1.1);
    if (b === 'tip') put(4, 3.2, '#8A5A32', INK, .5, 2);
    if (b === 'aphid') put(Math.max(3, Math.round(len / 9)), 1.7, '#20301C', INK, .4, .7);
    if (b === 'trail' && len > 14) { let d = ''; for (let k = 0; k < 7; k++) { const [x, y] = P(.48 + k * .065, k % 2 ? .45 : -.3); d += (k ? 'L' : 'M') + r1(x) + ' ' + r1(y); } add(d, 'none', '#F5EFCF', 2.6); }
  };
  let nLeaf = 0;
  const leaf = (kind, x, y, ang, len, col, bend, o) => {
    if (len < 3) return; o = o || {}; nLeaf++; col = shade(col || greens[nLeaf % 3 ? 0 : 1]);
    const side = Math.cos(ang) >= 0 ? 1 : -1; bend = (bend === undefined ? .5 : bend) * side;
    if (b === 'wilt') { ang += side * .75; bend += side * .9; }
    if (kind === 'palm') return palm(x, y, ang, len, col, bend);
    if (kind === 'fern') return fern(x, y, ang, len, col, bend);
    if (kind === 'comp' || kind === 'tri' || kind === 'peal') return compound(kind, x, y, ang, len, col, bend);
    const k = LEAF[kind], h = len / 2, mx = x + h * Math.cos(ang), my = y + h * Math.sin(ang), ex = mx + h * Math.cos(ang + bend), ey = my + h * Math.sin(ang + bend);
    const q = (t) => [(1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ey];
    const nrm = (t) => { const dx = 2 * (1 - t) * (mx - x) + 2 * t * (ex - mx), dy = 2 * (1 - t) * (my - y) + 2 * t * (ey - my), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const wid = (u) => { const e = Math.log(.5) / Math.log(k.p); return len * k.w * (o.w || 1) * Math.pow(Math.sin(Math.PI * Math.pow(u, e)), .75) || 0; };
    const N = k.r ? k.k * 4 : 10, a = [], z = [];
    for (let j = 0; j <= N; j++) { const u = j / N, t = k.s + (1 - k.s) * u, [px, py] = q(t), [nx2, ny2] = nrm(t), w = wid(u) * (1 + (k.r ? k.r * Math.cos(u * k.k * 2 * Math.PI) : 0)); a.push([px + nx2 * w, py + ny2 * w]); z.unshift([px - nx2 * w, py - ny2 * w]); }
    const all = a.concat(z); let d = `M${r1(all[0][0])} ${r1(all[0][1])}`;
    for (let j = 1; j < all.length - 1; j++) { const p = all[j], n = all[j + 1]; d += `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + n[0]) / 2)} ${r1((p[1] + n[1]) / 2)}`; }
    if (k.s) { const e = q(k.s + .04), m2 = q(k.s / 2); stem(`M${r1(x)} ${r1(y)}Q${r1(m2[0])} ${r1(m2[1])} ${r1(e[0])} ${r1(e[1])}`, o.sw || Math.max(1.2, len * .03), o.stalk || k.rib || '#7FAE5C'); }
    add(d + 'Z', col, INK, len > 26 ? 1.5 : 1.1);
    if (len > 16 && kind !== 'tube') { const s1 = q(k.s), m = q((k.s + .92) / 2), e = q(.92); add(`M${r1(s1[0])} ${r1(s1[1])}Q${r1(m[0] * 2 - (s1[0] + e[0]) / 2)} ${r1(m[1] * 2 - (s1[1] + e[1]) / 2)} ${r1(e[0])} ${r1(e[1])}`, 'none', o.stalk || k.rib || INK, k.rib || o.stalk ? Math.max(1.2, len * .022) : .8); }
    if (len > 10) marks((t, off) => { const [px, py] = q(t), [a1, a2] = nrm(t), w = wid(cl((t - k.s) / (1 - k.s))); return [px + a1 * w * off, py + a2 * w * off]; }, len, nLeaf);
    if (!an.leaf || nLeaf === 5) an.leaf = q(.7);
  };
  const palm = (x, y, ang, len, col, bend) => {
    const s = len * .5, cx = x + s * Math.cos(ang), cy = y + s * Math.sin(ang), a = ang + bend * .6, R0 = len * .42;
    stem(`M${r1(x)} ${r1(y)}Q${r1(x + s * .6 * Math.cos(ang))} ${r1(y + s * .6 * Math.sin(ang) - 3)} ${r1(cx)} ${r1(cy)}`, Math.max(1.3, len * .035));
    let d = ''; const M = 40, pt = (j) => { const th = -Math.PI + j / M * 2 * Math.PI, notch = Math.pow(Math.abs(Math.cos(th / 2)), .35), r = R0 * (.8 + .22 * Math.cos(th * 5)) * notch * (1 + .04 * Math.cos(th * 20)); return [cx + r * Math.cos(a + th) + R0 * .15 * Math.cos(a), cy + r * .86 * Math.sin(a + th) + R0 * .15 * Math.sin(a)]; };
    for (let j = 0; j < M; j++) { const p = pt(j), n = pt(j + 1); d += (j ? '' : `M${r1(p[0])} ${r1(p[1])}`) + `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + n[0]) / 2)} ${r1((p[1] + n[1]) / 2)}`; }
    add(d + 'Z', col, INK, len > 26 ? 1.5 : 1.1);
    if (len > 18) { let v = ''; for (const th of [-1.25, 0, 1.25]) v += `M${r1(cx)} ${r1(cy)}L${r1(cx + R0 * .82 * Math.cos(a + th))} ${r1(cy + R0 * .7 * Math.sin(a + th))}`; add(v, 'none', INK, .8); }
    marks((t, off) => [cx + R0 * (t - .35) * 1.1 * Math.cos(a) - R0 * .75 * off * Math.sin(a), cy + R0 * (t - .35) * 1.1 * Math.sin(a) + R0 * .7 * off * Math.cos(a)], len, nLeaf);
    if (!an.leaf || nLeaf === 5) an.leaf = [cx + R0 * .4 * Math.cos(a), cy + R0 * .4 * Math.sin(a)];
  };
  const fern = (x, y, ang, len, col, bend) => {
    const h = len / 2, mx = x + h * Math.cos(ang), my = y + h * Math.sin(ang), ex = mx + h * Math.cos(ang + bend), ey = my + h * Math.sin(ang + bend), q = (t) => [(1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ey];
    let d = `M${r1(x)} ${r1(y)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`;
    for (let k = 0; k < 6; k++) { const t = .42 + k * .1, p = q(t), a = ang + bend * t, l = len * (.24 - k * .024); for (const s of [-1, 1]) { const tx = p[0] + l * Math.cos(a + s * .85), ty = p[1] + l * Math.sin(a + s * .85); d += `M${r1(p[0])} ${r1(p[1])}L${r1(tx)} ${r1(ty)}`; if (len > 40) { const hx = (p[0] + tx) / 2, hy = (p[1] + ty) / 2; for (const u of [-1, 1]) d += `M${r1(hx)} ${r1(hy)}l${r1(l * .4 * Math.cos(a + s * .85 + u * .7))} ${r1(l * .4 * Math.sin(a + s * .85 + u * .7))}`; } } }
    const w = Math.max(1.4, len * .028); add(d, 'none', INK, r1(w + 2)); add(d, 'none', col, r1(w));
    if (len > 14) marks((t, off) => { const p = q(t); return [p[0] - off * len * .16, p[1]]; }, len, nLeaf);
    if (!an.leaf || nLeaf === 5) an.leaf = q(.75);
  };
  const compound = (kind, x, y, ang, len, col, bend) => {
    const h = len / 2, mx = x + h * Math.cos(ang), my = y + h * Math.sin(ang), ex = mx + h * .8 * Math.cos(ang + bend), ey = my + h * .8 * Math.sin(ang + bend), q = (t) => [(1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ey], tint0 = col;
    add(`M${r1(x)} ${r1(y)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`, 'none', INK, 2);
    const bl = kind === 'comp' ? (F.blade || 'jag') : 'ovate', sub = (p, a, l) => blade(bl, p[0], p[1], a, l, tint0);
    if (kind === 'tri') { const p = q(.85), a = ang + bend * .8; sub(p, a - 1.05, len * .46); sub(p, a + 1.05, len * .46); sub(q(1), a, len * .52); }
    else if (kind === 'peal') { for (const t of [.35, .72]) for (const s of [-1, 1]) sub(q(t), ang + bend * t + s * 1.0, len * .4); if (len > 14) add(`M${r1(ex)} ${r1(ey)}q${r1(len * .22 * Math.sign(ex - x))} ${r1(-len * .18)} ${r1(len * .1 * Math.sign(ex - x))} ${r1(-len * .3)}q${r1(-len * .14 * Math.sign(ex - x))} ${r1(-len * .06)} ${r1(-len * .08 * Math.sign(ex - x))} ${r1(len * .06)}`, 'none', '#2F5A28', 1.4); }
    else { for (const [t, k] of [[.42, .34], [.72, .36]]) for (const s of [-1, 1]) sub(q(t), ang + bend * t + s * .95, len * k); sub(q(.92), ang + bend, len * .44); }
    if (len > 12) marks((t, off) => { const p = q(t); return [p[0] - Math.sin(ang) * off * len * .3, p[1] + Math.cos(ang) * off * len * .3 + 2]; }, len, nLeaf);
    if (!an.leaf || nLeaf === 5) an.leaf = q(.8);
  };
  const blade = (kind, x, y, a, l, col) => { // small leaflet without marks
    const k = LEAF[kind], P = (t, o) => `${r1(x + l * t * Math.cos(a) - o * Math.sin(a))} ${r1(y + l * t * Math.sin(a) + o * Math.cos(a))}`, w = l * k.w * 1.25;
    add(kind === 'jag' ? `M${P(0, 0)}Q${P(.12, w)} ${P(.4, w * .85)}L${P(.46, w * .6)}Q${P(.6, w * .85)} ${P(.72, w * .5)}L${P(1, 0)}L${P(.72, -w * .5)}Q${P(.6, -w * .85)} ${P(.46, -w * .6)}L${P(.4, -w * .85)}Q${P(.12, -w)} ${P(0, 0)}Z` : `M${P(0, 0)}Q${P(.25, w * 1.5)} ${P(1, 0)}Q${P(.25, -w * 1.5)} ${P(0, 0)}Z`, col, INK, 1.1);
    if (l > 11) add(`M${P(0, 0)}L${P(.78, 0)}`, 'none', INK, .7);
  };
  const flower = (x, y, r, col, mid) => { let d = ''; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - 1.57, q = k % 2 ? r * .4 : r; d += (k ? 'L' : 'M') + r1(x + q * Math.cos(a)) + ' ' + r1(y + q * Math.sin(a)); } add(d + 'Z', col || '#F7CE3E', INK, 1.3); add(circ(x, y, r * .26), mid || '#D98B1F', INK, .8); };
  const shine = (x, y, r) => add(`M${r1(x - r * .5)} ${r1(y)}q1 ${r1(-r * .4)} ${r1(r * .4)} ${r1(-r * .45)}`, 'none', PAPER, 1.6);
  const cap = (x, y) => add(`M${r1(x - 5)} ${r1(y + 3)}L${r1(x)} ${r1(y)}L${r1(x + 5)} ${r1(y + 3)}M${r1(x)} ${r1(y)}v-5`, 'none', '#2F5A28', 2.2);
  const FR = {
    ball: (x, y, s, r) => { const q = 4 + 10 * s, c1 = r < .5 ? mix('#A5C465', '#EE9A3A', r * 2) : mix('#EE9A3A', '#D9482B', r * 2 - 1); add(circ(x, y + 3, q), c1); if (b === 'patch') add(circ(x, y + 3 + q * .6, q * .6, q * .34), '#3A2A20', INK, 1); if (b === 'split') add(`M${r1(x - 2)} ${r1(y + 4 - q * .7)}l-4 6l2 5M${r1(x + 3)} ${r1(y + 4 - q * .7)}l4 7l-1 4`, 'none', '#4A1206', 2); else shine(x, y + 2, q); cap(x, y + 2 - q); },
    bell: (x, y, s, r) => { const w = 4 + 8 * s, h = 7 + 19 * s, c1 = mix('#5E9447', '#D9482B', r); add(`M${r1(x)} ${r1(y)}C${r1(x + w * 1.5)} ${r1(y - 3)} ${r1(x + w * 1.1)} ${r1(y + h * .8)} ${r1(x + w * .5)} ${r1(y + h)}Q${r1(x)} ${r1(y + h * .86)} ${r1(x - w * .5)} ${r1(y + h)}C${r1(x - w * 1.1)} ${r1(y + h * .8)} ${r1(x - w * 1.5)} ${r1(y - 3)} ${r1(x)} ${r1(y)}Z`, c1); if (s > .3) add(`M${r1(x)} ${r1(y + 3)}Q${r1(x + 2)} ${r1(y + h * .5)} ${r1(x)} ${r1(y + h * .8)}`, 'none', INK, .9); if (b === 'patch') add(circ(x, y + h * .84, w * .7, h * .16), '#3A2A20', INK, 1); if (b === 'sun') add(circ(x + w * .4, y + h * .42, w * .45, h * .24), '#EADDBB', INK, .8); cap(x, y); },
    egg: (x, y, s) => { const w = 4 + 9 * s, h = 8 + 30 * s; add(`M${r1(x)} ${r1(y)}C${r1(x + w)} ${r1(y)} ${r1(x + w * 1.7)} ${r1(y + h)} ${r1(x)} ${r1(y + h)}C${r1(x - w * 1.7)} ${r1(y + h)} ${r1(x - w)} ${r1(y)} ${r1(x)} ${r1(y)}Z`, b === 'dull' ? '#8A6A4E' : '#5B3568'); if (b === 'patch') add(circ(x, y + h * .9, w * .7, h * .13), '#D8B98A', INK, 1); if (b !== 'dull') add(`M${r1(x - w * .55)} ${r1(y + h * .72)}q-3 ${r1(-h * .25)} 2 ${r1(-h * .42)}`, 'none', '#D9C6E2', 1.8); add(`M${r1(x - w * .75)} ${r1(y + 5)}L${r1(x)} ${r1(y - 1)}L${r1(x + w * .75)} ${r1(y + 5)}L${r1(x)} ${r1(y + 3)}Z`, '#5E9447', INK, 1.1); },
    cuke: (x, y, s) => { const w = 2.5 + 5 * s, h = 8 + 40 * s, k = b === 'bent' ? 13 : 0, d = `M${r1(x)} ${r1(y)}C${r1(x + w * 1.6)} ${r1(y)} ${r1(x + w * 1.3 + k)} ${r1(y + h)} ${r1(x + k)} ${r1(y + h * (k ? .8 : 1))}C${r1(x - w * 1.3 + k * .4)} ${r1(y + h)} ${r1(x - w * 1.6)} ${r1(y)} ${r1(x)} ${r1(y)}Z`; add(d, b === 'bent' ? '#C6B94C' : '#4F8A3E'); if (s > .4 && !k) add(`M${r1(x - 1)} ${r1(y + 6)}v${r1(h * .7)}M${r1(x + w * .55)} ${r1(y + 9)}v${r1(h * .55)}`, 'none', '#A9C97A', 1.3); if (s < .7) flower(x + k, y + h + 3, 4.5); },
    pod: (x, y, s, r) => { const h = 8 + (F.podL || 26) * s, w = 1.6 + (F.podW || 3.4) * s, c1 = b === 'tough' ? '#C6B765' : '#8DBB5A'; add(`M${r1(x)} ${r1(y)}Q${r1(x + w * 2)} ${r1(y + h * .5)} ${r1(x + 2)} ${r1(y + h)}Q${r1(x - w * 1.4)} ${r1(y + h * .5)} ${r1(x)} ${r1(y)}Z`, c1, INK, 1.3); if (s > .5) for (const t of F.podN || [.3, .48, .66]) add(circ(x + w * .3, y + h * t, F.podR || 2), '#B7D77F', INK, .7); }
  };
  const dF = at('flower'), dS = at('fruit'), dR = at('ripe') < 1e6 ? at('ripe') : c.end, first = {};
  const fruit = (x, y, k, n) => { // one flower that turns into one fruit
    const off = k / n * (dS - dF) * .55, t = day - off;
    if (t < dF) return;
    if (t < dS) { let fx = x, fy = y; if (b === 'drop') { add(`M${r1(x)} ${r1(y - 5)}v6`, 'none', INK, 1.4); fx = X + (x - X) * 1.5 + (k % 2 ? 8 : -8); fy = Y - 22 - Math.abs(fx - X) * .35 - (k % 3) * 7; } flower(fx, fy, F.fs || 8.5, F.fc, F.fm); if (!first.flower) first.flower = [fx, fy]; }
    else { const s = cl((t - dS) / Math.max(4, dR - dS) + .12), r = cl((t - dR) / ((c.end - dR) * .55)); FR[F.fruit](x, y, s, r); if (!first.fruit || k === 2) first.fruit = [x + 4, y + 9]; }
  };
  const monocot = ['corn', 'bulb'].includes(F.form);
  const lean = b === 'leggy' ? 26 : F.lean || 5;
  const cots = (x, y, z) => { for (const s of [-1, 1]) add(`M${r1(x)} ${r1(y)}q${r1(s * 8 * z)} ${r1(-11 * z)} ${r1(s * 17 * z)} ${r1(-6 * z)}q${r1(s * -6 * z)} ${r1(9 * z)} ${r1(s * -17 * z)} ${r1(6 * z)}Z`, shade('#8FBF65'), INK, 1.3); };
  // Lamp
  const tall = F.form === 'up' ? F.H * G : F.form === 'bulb' ? F.len * G : F.len * G * .95;
  const plantH = Math.max(i === 0 ? tall : 14, tall) * (b === 'leggy' ? 1.45 : 1);
  if (lampOn) {
    const y = Y - plantH - 46;
    add(`M${X - 52} ${r1(y)}L${X + 30} ${r1(y - 24)}L${X + 52} ${r1(y - 12)}L${X - 30} ${r1(y + 12)}Z`, PAPER); add(`M${X - 52} ${r1(y)}v7L${X - 30} ${r1(y + 19)}L${X + 52} ${r1(y - 5)}v-7L${X - 30} ${r1(y + 12)}Z`, '#F2B33D');
    for (const dx of [-24, 0, 24]) add(`M${X + dx} ${r1(y + 20 - dx * .28)}v9`, 'none', '#C98A12', 1.8);
    an.lamp = [X + 46, y - 12];
  }
  // Soil heaped around the stem
  let hill = 0;
  if (F.hill && !close) { hill = F.hill * cl((day - at('hill')) / 12); if (hill > 1) { add(`M${X - 72} ${Y - 36}Q${X - 34} ${r1(Y - 24 - hill)} ${X} ${r1(Y - hill)}V${Y}Z`, '#7D5B42'); add(`M${X + 72} ${Y - 36}Q${X + 34} ${r1(Y - 24 - hill)} ${X} ${r1(Y - hill)}V${Y}Z`, '#6B4C36'); an.hill = [X - 36, Y - 24 - hill * .5]; } }
  const GY = Y - hill;
  if (F.stake && !close) {
    if (F.stake === 'net') { const h = F.H + 12; for (const [dx, y0] of [[-46, -23], [46, -23]]) add(`M${X + dx - 2} ${Y + y0}V${Y - h}h5V${Y + y0 - 1}Z`, '#E0BC84'); let d = ''; for (let k = 0; k < 7; k++) d += `M${X - 44} ${r1(Y - h + 8 + k * (h - 40) / 6)}H${X + 46}`; for (let k = 1; k < 5; k++) d += `M${X - 46 + k * 18.4} ${Y - h + 8}V${Y - 32}`; add(d, 'none', '#A79B84', 1); an.stake = [X + 46, Y - h + 26]; }
    else { const h = F.H + 16; add(`M${X + 15} ${Y - 8}V${Y - h}h7V${Y - 12}Z`, '#E0BC84'); an.stake = [X + 18, Y - h + 14]; }
  }
  if (b === 'cut' && G > 0) { // chewed off at the soil line
    stem(`M${X} ${GY}v-7`, 4); stem(`M${X + 9} ${GY - 9}Q${X + 34} ${GY - 24} ${X + 60} ${GY - 24}`, 3.4);
    for (const [x, a] of [[28, -1.1], [42, .7], [54, -.5], [60, .2]]) leaf(F.leaf || 'strap', X + x, GY - 21, a, 26, greens[0], .3); add(`M${X - 30} ${GY - 9}q5 -9 12 -2q6 6 12 -2`, 'none', INK, 6.5); add(`M${X - 30} ${GY - 9}q5 -9 12 -2q6 6 12 -2`, 'none', '#A08A66', 4);
    G = 0;
  }
  // ---- plant forms ----
  const forms = {
    up() {
      const H = Math.max(9, F.H * G) * (b === 'leggy' ? 1.45 : 1), p = (h) => [X + Math.sin(h / 42) * lean * cl(h / 60), GY - h], n = F.n || 15, gap = F.H / n, ls = [], z = (close ? F.len * .56 : F.len) * (b === 'leggy' ? .62 : 1);
      for (let k = 0; k < n; k++) { const h = gap * (.9 + k); if (H > h) { const a = cl((H - h) / (F.H * .24) + .14); ls.push([h, k % 2 ? 1 : -1, Math.max(8, z * a * (1 - .35 * h / F.H)), k % 3 ? 0 : 1]); } }
      const dl = ([h, s, l, d]) => { const [x, y] = p(h); leaf(F.leaf, x, y, UP + s * (F.sp || 1.0), l, greens[d], F.bend === undefined ? .55 : F.bend); };
      ls.filter((_, k) => k % 3 === 0).forEach(dl);
      const top = p(H), mid = p(H / 2), w = (b === 'leggy' ? 1.8 : 2.4) + H / (F.thin || 58), d = `M${X} ${GY}Q${r1(mid[0])} ${r1(mid[1])} ${r1(top[0])} ${r1(top[1])}`;
      stem(d, w, F.sc);
      if (F.stake === 1 && !close) for (const h of [90, 165, 225]) if (H > h + 14) add(`M${X} ${Y - h}q10 8 20 0q-8 -8 -20 0`, 'none', '#A8341B', 1.8);
      if (close && i < 2) { const [x, y] = p(Math.min(H * .8, 24)); cots(x, y, i === 0 ? .6 : 1); }
      ls.filter((_, k) => k % 3).forEach(dl);
      if (H > 26) { const l = close ? 13 : 20; leaf(F.leaf, top[0], top[1] + 3, UP + .5, l, greens[0]); leaf(F.leaf, top[0], top[1] + 3, UP - .5, l * .9, greens[0]); }
      an.top = top; an.stem = p(H * .35);
      if (!close && F.truss) F.truss.forEach(([h, m], ti) => { const s = ti % 2 ? -1 : 1; if (H < h || day < dF) return; const [x, y] = p(h); if (F.fruit === 'ball') { const e = `M${r1(x)} ${r1(y)}Q${r1(x + s * 30)} ${r1(y - 16)} ${r1(x + s * 50)} ${r1(y + 20)}`; stem(e, 1.3); [[24, 6], [34, 20], [46, 7], [54, 25]].forEach(([dx, dy], k) => fruit(x + s * dx, y + dy, ti * 2 + k, 11)); } else for (let k = 0; k < m; k++) { const fx = x + s * (15 + k * 15), fy = y + 7 + k * 5; add(`M${r1(x)} ${r1(y)}Q${r1(fx)} ${r1(y - 8)} ${r1(fx)} ${r1(fy)}`, 'none', '#3F6B33', 2); fruit(fx, fy, ti + k * 2, F.truss.length + 2); } });
      if (F.tubers && !close) { const s = cl((day - at('flower') + 8) / (at('ripe') - at('flower'))); if (s > 0) [[-22, 22, 1], [26, 20, .9], [-52, 24, .8], [54, 26, .95], [-16, 46, .75], [18, 48, .8], [-84, 22, .55], [84, 24, .6]].forEach(([dx, dz, k]) => { const q = (4 + 11 * s) * k, x = X + dx, y = Y - Math.abs(dx) / 2 + dz, top1 = (b === 'green' || b === 'scab') && Math.abs(dx) < 60; add(`M${X} ${Y + 6}Q${r1((X + x) / 2)} ${r1((Y + y) / 2)} ${x} ${y}`, 'none', '#F3E6CC', 1.6); add(circ(x, y, q * 1.25, q), b === 'green' && top1 ? '#8FA85A' : '#D9AE6E', INK, 1.4); add(`M${r1(x - q * .5)} ${r1(y - q * .2)}h2M${r1(x + q * .3)} ${r1(y + q * .3)}h2`, 'none', '#7A5532', 1.4); if (b === 'scab') for (const [u, v] of [[-.5, .3], [.2, -.4], [.6, .1]]) add(circ(x + u * q, y + v * q, 2.2), '#6B4A2C', INK, .6); }); an.root = [X - 52, Y - 2]; }
      if (F.tubers && dF <= day && day < at('ripe')) for (const [dx, dy] of [[-8, -6], [6, -10], [14, -2]]) { flower(top[0] + dx, top[1] + dy, 6.5, '#F3EDF6', '#F2B33D'); first.flower = [top[0] + 14, top[1] - 2]; }
      if (st.k === 'flower' && F.sucker) { const [x, y] = p(58); add(`M${r1(x)} ${r1(y)}q-9 -5 -11 -16M${r1(x - 10)} ${r1(y - 13)}q-9 -1 -11 -9q9 0 11 9q1 -9 8 -11q0 9 -8 11`, '#8FBF65', INK, 1.4); an.sucker = [x - 12, y - 14]; }
    },
    rosette() {
      const n = Math.max(3, Math.round(2 + (F.n - 2) * Math.pow(G, .7))), A = (F.arc || 1.4) * (b === 'leggy' ? .5 : 1), top = GY - 1; let len = Math.max(12, F.len * G) * (b === 'leggy' ? 1.35 : 1) * (b === 'stunt' ? .7 : 1); if (close) len = Math.min(len, 46);
      const crown = F.trunk ? F.trunk * G : b === 'leggy' ? 16 : 3, cy = top - crown;
      if (F.trunk || b === 'leggy') stem(`M${X} ${top + 2}V${r1(cy)}`, F.trunk ? 3 + 7 * G : 2);
      if (close && i < 2) cots(X, cy + 1, i === 0 ? .6 : .85);
      const ls = []; if (!(i === 0)) for (let k = 0; k < n; k++) { const u = n > 1 ? 1 - k / (n - 1) : 0, s = k % 2 ? 1 : -1; ls.push([UP + s * A * (k === n - 1 ? .03 : .12 + .88 * u), len * (F.inner ? .62 + .38 * u : .8 + .2 * u), k]); }
      const hx = Math.min(c.end, at('shoots')), swell = cl((day - at('head')) / Math.max(5, hx - at('head')) * 1.2 + .15), head = F.head && day >= at('head') && st.k !== 'shoots';
      ls.forEach(([a, l, k]) => leaf(F.leaf, X, cy - (F.trunk ? (k / n) * crown * -.3 : 0) - (F.trunk ? 0 : 0), a, l, greens[k % 3 === 0 ? 1 : 0], F.bend, { stalk: F.stalks ? F.stalks[k % F.stalks.length] : F.stalk, sw: F.sw && F.sw * G + 1 }));
      an.top = [X + 3, cy - len * .55]; an.stem = [X, cy - 6];
      if (b === 'bolt') { const h = len * 1.15 + 60; stem(`M${X} ${r1(cy)}q4 ${r1(-h / 2)} 0 ${r1(-h)}`, 4.5); for (let k = 0; k < 7; k++) { const y = cy - h * (.45 + k * .085), s = k % 2 ? 1 : -1; if (k < 4) leaf('ovate', X + 1, y, UP + s * .8, 22, greens[0]); flower(X + s * (7 - k * .6), y - 12, 4.6, '#F7CE3E'); } an.bolt = [X + 2, cy - h * .8]; }
      if (head) {
        const q = (F.hr || 34) * swell * (b === 'small' ? .45 : 1), hy = cy - q * (F.lift || .75);
        if (F.head === 'cab' || F.head === 'lett') {
          const c0 = F.head === 'cab' ? '#A9CC86' : '#BFDB86'; add(circ(X, hy, q, q * .92), c0, INK, 1.8);
          add(`M${r1(X - q * .85)} ${r1(hy - q * .3)}Q${r1(X - q * .1)} ${r1(hy - q * .2)} ${r1(X + q * .15)} ${r1(hy + q * .88)}M${r1(X + q * .72)} ${r1(hy - q * .55)}Q${r1(X - q * .1)} ${r1(hy - q * .5)} ${r1(X - q * .3)} ${r1(hy + q * .1)}M${r1(X + q * .1)} ${r1(hy + q * .3)}Q${r1(X + q * .5)} ${r1(hy)} ${r1(X + q * .92)} ${r1(hy + q * .1)}`, 'none', INK, 1.2);
          if (b === 'split') { add(`M${r1(X - q * .1)} ${r1(hy - q * .9)}l${r1(-q * .16)} ${r1(q * .5)}l${r1(q * .2)} ${r1(q * .3)}l${r1(-q * .06)} ${r1(q * .5)}l${r1(q * .34)} ${r1(-q * .55)}l${r1(-q * .2)} ${r1(-q * .3)}Z`, '#F3F0CC', INK, 1.6); }
          if (b === 'tip') add(`M${r1(X - q * .85)} ${r1(hy - q * .3)}Q${r1(X - q * .1)} ${r1(hy - q * .2)} ${r1(X + q * .1)} ${r1(hy + q * .7)}M${r1(X + q * .72)} ${r1(hy - q * .55)}Q${r1(X)} ${r1(hy - q * .5)} ${r1(X - q * .2)} ${r1(hy)}`, 'none', '#8A5A32', 4);
        } else {
          const white = F.head === 'caul', c0 = white ? (b === 'sunny' ? '#E8CF6A' : '#F6F0DC') : '#5F9A55', c1 = white ? (b === 'sunny' ? '#DDBB4E' : '#E9E0C2') : '#4A8245'; stem(`M${X} ${r1(cy)}V${r1(hy)}`, 6 + q * .25, '#A9CC86');
          const lumps = [[-.7, .1, .42], [.7, .1, .42], [-.4, -.36, .44], [.42, -.36, .44], [0, -.56, .44], [-.32, .16, .46], [.34, .16, .46], [0, -.08, .48]];
          lumps.forEach(([u, v, r], k) => { const x = X + u * q * (b === 'loose' ? 1.35 : 1), y = hy + v * q * (b === 'loose' ? 1.25 : 1), rr = r * q * (b === 'loose' ? .8 : 1); add(circ(x, y, rr), k % 2 ? c1 : c0, INK, 1.4); for (let j = 0; j < 6; j++) add(circ(x + rr * .55 * Math.cos(j * 1.05 + k), y + rr * .5 * Math.sin(j * 1.05 + k), Math.max(.8, rr * .1)), b === 'loose' && j % 2 ? '#F7CE3E' : white ? '#D9CDA5' : '#2F6136', b === 'loose' && j % 2 ? INK : 'none', .5); });
          
        }
        for (const s of [-1, 1]) leaf(F.leaf, X + s * q * .3, cy + 1, UP + s * (F.head === 'lett' ? .75 : 1.0), q * 1.3, greens[1], F.head === 'caul' && b !== 'sunny' && st.k === 'head' ? -.9 : .4);
        an.head = [X + q * .7, hy - q * .1];
      }
      if (F.shoots && st.k === 'shoots') stem(`M${X} ${r1(cy)}v-14`, 13, '#A9CC86');
      if (F.shoots && st.k === 'shoots') for (const [s, h] of [[-1, 58], [1, 64], [-1, 30], [1, 34]]) { const x = X + s * (h > 40 ? 20 : 42), y = cy - h; stem(`M${X} ${r1(cy - h * .2)}Q${r1(x)} ${r1(cy - h * .3)} ${r1(x)} ${r1(y)}`, 3.4); for (const [u, v] of [[-6, 2], [6, 2], [0, -4]]) add(circ(x + u, y + v, 6.5), '#5F9A55', INK, 1.2); an.head = [x + 5, y]; }
      if (F.root) rootOf();
    },
    root() { forms.rosette(); },
    bulb() {
      const n = Math.max(1, Math.round(1 + (F.n - 1) * G)), len = Math.max(14, F.len * G) * (b === 'leggy' ? 1.2 : 1), sz = cl((day - at('bulb')) / (c.end - at('bulb')) * 1.35 + (day >= at('bulb') ? .1 : 0)), fall = st.k === 'ripe' ? (F.falls ? cl(fr * 1.6 + .25) : 0) : 0;
      const r = F.bulb === 'leek' ? 0 : (F.br || 20) * sz * (b === 'small' ? .5 : 1), by = F.sit === 'top' ? GY + r * .15 : GY + r * .95 + 4;
      const shaft = F.bulb === 'leek' ? 6 + 38 * G : F.sit === 'top' ? 4 + r * .9 : 2 + 14 * G;
      const w = 3 + (F.bulb === 'leek' ? 13 : 5) * G, ty = GY - shaft * .9;
      const draw1 = (k) => { const u = n > 1 ? 1 - (k - k % 2) / n : 0, s = k % 2 ? 1 : -1, old = st.k === 'ripe' && F.bulb !== 'leek' && k < n * .55; let a = UP + s * (.1 + .75 * u), bn = .25 + .7 * u; if (fall) { a = UP + s * (.1 + .75 * u) * (1 - fall) + fall * (1.25 + .2 * u); bn = .5; } leaf(F.leaf, X + (F.bulb === 'leek' ? s * w * .3 : 0), ty, a, len * (.72 + .28 * (1 - Math.abs(u - .4))), old ? '#C9B25A' : greens[k % 3 ? 0 : 1], bn, { w: F.lw }); };
      for (let k = 0; k < n; k++) draw1(k);
      if (F.bulb === 'leek') { add(`M${r1(X - w / 2)} ${r1(ty - 6)}V${r1(Y + 16)}q${r1(w / 2)} 8 ${r1(w)} 0V${r1(ty - 6)}Z`, '#F4F1DC', INK, 1.7); add(`M${r1(X - w / 2)} ${r1(ty - 6)}h${r1(w)}V${r1(GY - shaft * .3)}h${r1(-w)}Z`, '#B9D08F', INK, 1.3); an.bulb = [X - w / 2, Y + 8]; an.shaft = [X + w / 2, GY - shaft * .3]; if (hill > 1) { add(`M${X - 40} ${r1(GY + 6)}Q${X - 18} ${r1(GY - 1)} ${r1(X - w / 2)} ${r1(GY + 2)}`, 'none', INK, 1.2); } }
      else { stem(`M${X} ${r1(by - r * .6)}V${r1(ty - 3)}`, w * .8, F.neck || '#CFE0B8'); if (r > 2) { const c0 = F.bulb === 'garlic' ? '#F1E3E4' : '#C98A3E'; add(`M${X} ${r1(by - r * 1.25)}C${r1(X + r * .5)} ${r1(by - r * .8)} ${r1(X + r * 1.25)} ${r1(by - r * .4)} ${r1(X + r)} ${r1(by + r * .3)}Q${r1(X + r * .6)} ${r1(by + r)} ${X} ${r1(by + r * .92)}Q${r1(X - r * .6)} ${r1(by + r)} ${r1(X - r)} ${r1(by + r * .3)}C${r1(X - r * 1.25)} ${r1(by - r * .4)} ${r1(X - r * .5)} ${r1(by - r * .8)} ${X} ${r1(by - r * 1.25)}Z`, c0, INK, 1.8); add(`M${X} ${r1(by - r)}Q${r1(X + r * .75)} ${r1(by)} ${r1(X + 2)} ${r1(by + r * .85)}M${X} ${r1(by - r)}Q${r1(X - r * .75)} ${r1(by)} ${r1(X - 2)} ${r1(by + r * .85)}`, 'none', F.bulb === 'garlic' ? '#A3738A' : '#8A5520', 1.2); if (b === 'neck') add(circ(X, by - r * .9, r * .5, r * .42), '#6B5A44', INK, 1); if (b === 'open') for (const s of [-1, 1]) add(`M${r1(X + s * r * .5)} ${r1(by - r * .5)}q${r1(s * r * 1.1)} ${r1(r * .1)} ${r1(s * r * .7)} ${r1(r * 1.3)}q${r1(-s * r * .7)} ${r1(-r * .3)} ${r1(-s * r * .7)} ${r1(-r * 1.3)}Z`, '#F1E3E4', INK, 1.4); if (b === 'worm') for (const [u, v] of [[-.4, .1], [.3, .4], [.1, -.3]]) add(`M${r1(X + u * r)} ${r1(by + v * r)}q4 -5 8 0`, 'none', '#FFFFFF', 3); an.bulb = [X - r * .8, by]; } }
      an.top = [X, ty - len * .8];
      if (F.scape && (st.k === 'scape')) { const h = ty - len * .92; stem(`M${X} ${r1(ty)}V${r1(h + 26)}q0 -34 22 -30q18 6 6 22q-12 8 -16 -6`, 2.6, '#8FBF65'); add(circ(X + 13, h + 12, 4.5, 6), '#D8E6B4', INK, 1.2); an.scape = [X + 28, h + 4]; }
    },
    corn() {
      const H = Math.max(10, 268 * G), n = 12, w = 2.6 + 6 * G, ls = []; if (close) { for (const [s, k] of [[-1, .8], [1, 1], [-1, .55]]) leaf('strap', X, GY - H * .35, UP + s * .35, Math.max(12, 44 * Math.min(1, H / 40)) * k, greens[0], .8, { w: 1.5 }); stem(`M${X} ${GY}v${r1(-H * .5)}`, 3); an.top = [X, GY - H]; return; }
      for (let k = 0; k < n; k++) { const h = 14 + k * 20; if (H > h) ls.push([h, k % 2 ? 1 : -1, 104 * cl((H - h) / 80 + .2) * (1 - .4 * h / 268), k]); }
      const dl = ([h, s, l, k]) => leaf('strap', X, GY - h, UP + s * .62, l, greens[k % 3 ? 0 : 1], 1.25, { w: 1.35 });
      ls.filter((_, k) => k % 2 === 0).forEach(dl); stem(`M${X} ${GY}V${r1(GY - H)}`, w); for (const [h] of ls) add(`M${r1(X - w / 2 - .5)} ${r1(GY - h)}h${r1(w + 1)}`, 'none', INK, 1); ls.filter((_, k) => k % 2).forEach(dl);
      an.top = [X, GY - H]; an.stem = [X + 4, GY - 60];
      const ta = cl((day - dF + 6) / 8); if (ta > 0) { let d = ''; for (const a of [-.9, -.55, -.22, .1, .42, .78]) d += `M${X} ${r1(GY - H + 4)}Q${r1(X + 14 * a)} ${r1(GY - H - 20 * ta)} ${r1(X + 40 * a * ta)} ${r1(GY - H - (34 - 14 * Math.abs(a)) * ta)}`; add(d, 'none', INK, 5); add(d, 'none', '#E0B85A', 3); an.tassel = [X + 26, GY - H - 14]; }
      const e = cl((day - dF) / (dR - dF)), ripe = day >= dR; if (day >= dF) [[96, 1], [128, -1]].forEach(([h, s], k) => { const l = 22 + 34 * e, x = X + s * 5, y = GY - h, tx = x + s * l * .55, ty = y - l, silk = ripe ? '#7A4A2A' : '#EBD98C'; let d = ''; for (const o of [-6, -2, 2, 6]) d += `M${r1(tx)} ${r1(ty + 3)}q${r1(s * 5 + o)} -9 ${r1(s * 7 + o * 1.7)} -2`; add(d, 'none', INK, 3); add(d, 'none', silk, 1.8); const nx2 = l * .2; if ((ripe || b === 'gaps' || b === 'worm') && !k) { add(`M${r1(x)} ${r1(y)}Q${r1(x + s * 2 + nx2 * 1.5)} ${r1(y - l * .3)} ${r1(tx)} ${r1(ty + 2)}Q${r1(x - nx2)} ${r1(y - l * .7)} ${r1(x)} ${r1(y)}Z`, '#F2C744', INK, 1.5); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) { const t = .32 + r * .11, kx = x + (tx - x) * t + (q - 1) * 5, ky = y + (ty - y) * t + (q - 1) * 2.2; if (b === 'gaps' && (r * 5 + q * 3) % 4 < 2) add(circ(kx, ky, 2.6), PAPER, INK, .6); else add(circ(kx, ky, 2.3), '#F7DB79', INK, .5); } add(`M${r1(x)} ${r1(y + 3)}q${r1(s * 22)} -8 ${r1(s * 20)} ${r1(-l * .55)}q${r1(-s * 14)} ${r1(l * .12)} ${r1(-s * 20)} ${r1(l * .55)}ZM${r1(x)} ${r1(y + 3)}q${r1(-s * 8)} -12 ${r1(s * 2)} ${r1(-l * .55)}q${r1(s * 5)} ${r1(l * .2)} ${r1(-s * 2)} ${r1(l * .55)}Z`, '#8FBF65', INK, 1.4); if (b === 'worm') { const wd = `M${r1(tx - 8)} ${r1(ty + 8)}q5 -6 9 0q4 6 9 -1`; add(wd, 'none', INK, 6); add(wd, 'none', '#A9B45A', 3.8); } an.ear = [x + s * 13, y - l * .5]; } else add(`M${r1(x)} ${r1(y + 2)}Q${r1(x + s * 4 + nx2 * 2)} ${r1(y - l * .35)} ${r1(tx)} ${r1(ty)}Q${r1(x - nx2)} ${r1(y - l * .6)} ${r1(x)} ${r1(y + 2)}Z`, '#8FBF65', INK, 1.5); if (k === (ripe ? 0 : 1)) { an.silk = [tx + s * 6, ty - 3]; an.ear = an.ear || [x + s * 12, y - l * .4]; } });
      if (b === 'smut') for (const [x, y, r] of [[-12, 150, 13], [-22, 142, 10], [-8, 136, 9]]) add(circ(X + x, GY - y, r), '#D9D6D0', INK, 1.4);
    },
    squash() {
      if (close) { const h = Math.max(8, 74 * G * 1.6) * (b === 'leggy' ? 1.5 : 1); stem(`M${X} ${GY}Q${X} ${r1(GY - h * .6)} ${X + (b === 'leggy' ? 14 : 0)} ${r1(GY - h)}`, 3); const tx = X + (b === 'leggy' ? 14 : 0); if (i < 3) cots(tx, GY - h * (i < 2 ? 1 : .6), i === 0 ? .7 : 1.15); if (i > 0) { leaf(F.leaf, tx, GY - h, UP + .55, 40 * cl(G * 5), greens[0], .4); if (i > 1) leaf(F.leaf, tx, GY - h, UP - .6, 34, greens[1], .4); } an.top = [tx, GY - h]; return; }
      const n = Math.round(4 + 9 * G), l = Math.max(44, F.len * G), order = []; for (let k = 0; k < n; k++) { const u = 1 - k / (n - 1), s = k % 2 ? 1 : -1; order.push([UP + s * (.08 + 1.2 * u), l * (.72 + .28 * Math.cos(u * 1.2)), k]); }
      order.forEach(([a, q, k]) => leaf('palm', X, GY - 4, a, q, greens[k % 3 ? 0 : 1], .5));
      an.top = [X, GY - l];
      if (day >= dF) { const s = day < dS ? 0 : cl((day - dS) / 12 + .25); [[-44, -30, -1], [40, -32, 1], [-6, -44, -1]].forEach(([dx, dy, sg], k) => { const x = X + dx, y = GY + dy, z = s * (1 - k * .18); if (z > .1 && b !== 'drop') { const w = 8 * z + 2, h = 58 * z, bad1 = b === 'patch'; const d = `M${r1(x)} ${r1(y)}q${r1(sg * h * .5)} ${r1(-w * 1.6)} ${r1(sg * h)} ${r1(-2)}q${r1(sg * 7)} ${r1(w * .8)} 0 ${r1(w * 1.5)}q${r1(-sg * h * .5)} ${r1(w * .9)} ${r1(-sg * h)} ${r1(-w * .5)}Z`; add(d, '#4F8A3E', INK, 1.7); add(`M${r1(x + sg * h * .15)} ${r1(y - w * .1)}q${r1(sg * h * .35)} ${r1(-w * .5)} ${r1(sg * h * .7)} 0`, 'none', '#B5D08A', 1.6); if (bad1) add(circ(x + sg * h, y + w * .3, w * .8), '#5A4630', INK, 1); flower(x + sg * (h + 7), y + 2, 8); if (k === 1) first.fruit = [x + sg * h * .6, y]; } else { const fx = b === 'drop' ? x + sg * 24 : x + sg * 12, fy = b === 'drop' ? y + 4 : y - 16; if (b !== 'drop') stem(`M${X + dx * .4} ${GY - 8}Q${r1(x)} ${r1(y)} ${r1(fx)} ${r1(fy)}`, 2); flower(fx, fy, 14, '#F5B52E'); if (k === 1) first.flower = [fx + 4, fy - 4]; } }); }
      if (b === 'bugs') for (const [x, y] of [[-30, 70], [24, 84], [-10, 104], [40, 60], [-54, 58]]) { add(circ(X + x, GY - y, 4.4, 3), '#6B5640', INK, 1); add(`M${X + x - 6} ${GY - y - 3}l3 2M${X + x + 6} ${GY - y - 3}l-3 2M${X + x - 6} ${GY - y + 3}l3 -2M${X + x + 6} ${GY - y + 3}l-3 -2`, 'none', INK, 1); }
    },
    melon() {
      if (close) return forms.squash();
      const vines = [[[0, -4], [-40, -44], [-112, -58]], [[0, -4], [36, -46], [112, -60]], [[0, -4], [-14, -70], [-46, -104]], [[0, -4], [18, -74], [52, -106]]], e = cl(G * 1.25);
      vines.forEach((v, vi) => { const q = (t) => [0, 1].map((j) => (1 - t) ** 2 * v[0][j] + 2 * t * (1 - t) * v[1][j] + t * t * v[2][j]), m = q(e / 2), z = q(e), cx = 2 * m[0] - (v[0][0] + z[0]) / 2, cy = 2 * m[1] - (v[0][1] + z[1]) / 2; stem(`M${X + v[0][0]} ${GY + v[0][1]}Q${r1(X + cx)} ${r1(GY + cy)} ${r1(X + z[0])} ${r1(GY + z[1])}`, 3); });
      const pts = []; vines.forEach((v, vi) => { for (let k = 1; k <= 4; k++) { const t = k / 4; if (t > e + .05) continue; pts.push([0, 1].map((j) => (1 - t) ** 2 * v[0][j] + 2 * t * (1 - t) * v[1][j] + t * t * v[2][j]).concat(k + vi)); } });
      pts.sort((p, q) => p[1] - q[1]).forEach(([x, y, k]) => { leaf('palm', X + x, GY + y, UP + (k % 2 ? .5 : -.5), 40 * (.5 + .5 * G) + 8, greens[k % 3 ? 0 : 1], .3); });
      an.top = [X + 80, GY - 90];
      if (day >= dF) [[-66, -34], [62, -40], [4, -66]].forEach(([dx, dy], k) => { const x = X + dx, y = GY + dy, s = cl((day - dS - k * 3) / (dR - dS)), ripe = cl((day - dR) / ((c.end - dR) * .5)); if (day < dS) { flower(x, y - 14, 9); first.flower = first.flower || [x + 128, y - 20]; } else { const r = 6 + 20 * s * (1 - k * .12); add(circ(x, y - r * .4, r, r * .92), mix('#A9C27A', '#E2C07A', ripe), INK, 1.8); let d = ''; for (const u of [-.6, -.2, .2, .6]) d += `M${r1(x + u * r)} ${r1(y - r * .4 - r * .75)}q${r1(u * r * .5)} ${r1(r * .75)} 0 ${r1(r * 1.5)}`; for (const u of [-.4, 0, .4]) d += `M${r1(x - r * .85)} ${r1(y - r * .4 + u * r)}q${r1(r * .85)} 5 ${r1(r * 1.7)} 0`; add(d, 'none', '#F1E8C9', 1.1); if (b === 'split') add(`M${r1(x - 3)} ${r1(y - r * 1.2)}l5 ${r1(r * .6)}l-6 ${r1(r * .4)}l5 ${r1(r * .5)}`, 'none', '#A8341B', 3); if (k === 1) first.fruit = [x + r * .5, y - r * .5]; } });
    }
  };
  const rootOf = () => {
    const s = cl((day - at('swell')) / (c.end - at('swell')) * 1.25 + (day >= at('swell') ? .12 : 0)), R0 = F.root;
    if (R0 === 'carrot') {
      const l = 12 + 48 * Math.max(s, G * .5), w = (1.6 + 10.5 * s) * (b === 'small' ? .4 : 1), one = (x, tx, ww) => add(`M${r1(x - ww)} ${GY - 2}Q${r1(x)} ${GY - 6} ${r1(x + ww)} ${GY - 2}Q${r1(x + ww * .8)} ${r1(GY + l * .6)} ${r1(tx)} ${r1(GY + l)}Q${r1(x - ww * .8)} ${r1(GY + l * .6)} ${r1(x - ww)} ${GY - 2}Z`, '#E8803A', INK, 1.6);
      if (b === 'fork') { one(X - 3, X - 20, w * .7); one(X + 4, X + 18, w * .7); } else one(X, X, w);
      if (w > 5 && b !== 'fork') add(`M${r1(X - w * .7)} ${GY + 10}h${r1(w * .7)}M${r1(X)} ${GY + 20}h${r1(w * .6)}M${r1(X - w * .5)} ${GY + 30}h${r1(w * .5)}`, 'none', '#B45A1E', 1.2);
      if (b === 'green') add(`M${r1(X - w)} ${GY - 2}Q${X} ${GY - 7} ${r1(X + w)} ${GY - 2}l-1 9q${r1(-w + 1)} 4 ${r1(-2 * w + 2)} 0Z`, '#8FA85A', INK, 1.3); if (b === 'tunnel') add(`M${X - 6} ${GY + 8}q7 4 2 9q-6 6 3 11q5 4 1 9`, 'none', '#5A2F16', 2.6);
      an.root = [X - w * .7, GY + 14];
    } else {
      const r = (R0 === 'beet' ? 21 : 15) * (s * .95 + .06) * (b === 'small' ? .35 : 1), cy = GY + r * .62, c0 = R0 === 'beet' ? '#9A2748' : '#E0405A';
      if (r > 2) { add(`M${X - 2} ${r1(cy + r * .7)}Q${X} ${r1(cy + r * 1.6)} ${X + 1} ${r1(cy + r * 1.3 + 16)}`, 'none', INK, 2.6); add(circ(X, cy, r), c0, INK, 1.8); if (R0 === 'beet') add(`M${r1(X - r * .7)} ${r1(cy + r * .1)}q${r1(r * .7)} ${r1(r * .5)} ${r1(r * 1.4)} 0`, 'none', '#6E1631', 1.4); else shine(X, cy, r); if (b === 'split') add(`M${r1(X + r * .1)} ${r1(cy - r * .8)}l${r1(r * .2)} ${r1(r * .7)}l${r1(-r * .3)} ${r1(r * .8)}`, 'none', PAPER, 3.4); if (b === 'tunnel') add(`M${r1(X - r * .7)} ${r1(cy - r * .2)}q${r1(r * .6)} 7 ${r1(r * .7)} 0q${r1(r * .3)} -5 ${r1(r * .6)} 3`, 'none', '#4A1A20', 2.6); }
      an.root = [X - r * .7, cy + r * .2];
    }
  };
  if (G > 0) forms[F.form]();
  if (b === 'worm' || b === 'chew') if (!['corn', 'bulb'].includes(F.form) && an.leaf) { const [x, y] = an.leaf, d = `M${r1(x - 10)} ${r1(y)}q5 -7 9 -1q4 6 10 -1`; add(d, 'none', INK, 6); add(d, 'none', '#A9CC5C', 3.8); }
  if (b === 'slug') for (const [x, y] of zg > 1 ? [[X - 86, Y - 46], [X + 52, Y - 38]] : [[X - 40, Y - 34], [X + 34, Y - 30]]) { add(`M${x} ${y}q10 -13 24 -4q5 4 6 5Z`, '#A48A6B', INK, 1.4); add(`M${x + 25} ${y - 3}l5 -8M${x + 28} ${y - 1}l7 -6`, 'none', INK, 1.2); }
  Object.assign(an, { flower: first.flower, fruit: first.fruit });
  // ---- labels ----
  const Z = close ? 1.62 : zg, tip = [], zx = (x) => X + (x - X) * Z, zy = (y) => 374 + (y - 372) * Z, dirt = ['seed', 'mat', 'roots', 'soil', 'tray', 'root', 'bulb'];
  const spot = b && ({ rot: 'seed', weak: 'seed', lift: 'seed', drop: 'flower', bolt: 'bolt', gaps: 'ear', worm: 'ear', sunny: 'head', loose: 'head', neck: 'bulb', open: 'bulb', green: 'root', scab: 'root', fork: 'root', tunnel: 'root', patch: 'fruit', sun: 'fruit', dull: 'fruit', bent: 'fruit', tough: 'fruit' }[b] || (b === 'split' || b === 'small' ? ['fruit', 'head', 'root', 'bulb'].find((k) => an[k]) : 'leaf'));
  if (b === 'cut') an.leaf = [X + 44, GY - 24]; if (b === 'slug') an.leaf = zg > 1 ? [X + 66, Y - 46] : [X + 48, Y - 38]; if (b === 'bugs') an.leaf = [X + 24, GY - 84];
  const words = b ? [[st.p.length < 27 ? st.p : 'The problem', spot]] : (st.l || []).map(([t, k]) => t === 'Mulch' && F.form === 'rosette' ? ['Roots', 'roots'] : [t, k]);
  const labels = words.map(([t, key], k) => {
    if (key === 'free') return { t, x: k ? 12 : 378, y: 112, a: k ? 'start' : 'end' };
    const p = an[t === 'Mulch' ? 'mulch' : key]; if (!p) return null; if (t === 'Mulch') key = 'mulch';
    const right = !k, ax = zx(p[0]), ay = zy(p[1]), wd = t.length * 7.6;
    let ly = dirt.includes(key) ? (close ? (key === 'mat' || right ? 300 : 262) : 398) : Math.max(right ? 26 : 112, Math.min(close ? 300 : 196, ay - (right ? 34 : 24)));
    if (b) ly = dirt.includes(key) ? 404 : lampOn ? 40 : Math.max(26, Math.min(112, ay - 34));
    const x = right ? 378 : 12, inner = right ? x - wd - 5 : x + wd + 5, y = ly - 4, d = `M${r1(inner)} ${r1(y)}L${r1(ax)} ${r1(ay)}`;
    tip.push({ d, f: 'none', s: PAPER, w: 4 }, { d, f: 'none', s: INK, w: 1.4 }, { d: circ(ax, ay, 3), f: INK, s: PAPER, w: 1 });
    return { t, x, y: r1(ly), a: right ? 'end' : 'start' };
  }).filter(Boolean);
  return { i, st, sky, shapes: out, tip, labels, zoom: `translate(${X} 374) scale(${Z}) translate(${-X} -372)` };
}
// ---- Growth stages. a: day it starts, g: size at the start, k: kind, b: how the problem is drawn. ----
const UM = 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-', UT = 'https://extension.usu.edu/yardandgarden/research/';
const Q = (a, g, k, n, d, need, todo, b, p, sign, fix, l, mulch) => ({ a, g, k, n, d, need, todo, b, p, sign, fix, l, mulch });
const seedIn = (days, warm, depth, mat) => Q(0, 0, 'seed', 'Seed', `Expect sprouts in ${days}.`, [warm, 'Moist, never soggy', 'None until it sprouts', 'None'], [`Sow ${depth} deep in fresh seed mix.`, mat ? 'Set the tray on a heat mat until sprouts show.' : 'Room temperature is enough. Skip the heat mat.', 'Turn the light on as soon as you see green.'], 'rot', 'Seeds that rot', 'Nothing comes up, or sprouts go soft with white fuzz on the soil.', 'Start again with new mix and clean pots, and let the soil drain.', mat ? [['Seed', 'seed'], ['Heat mat', 'mat']] : [['Seed', 'seed'], ['Tray', 'tray']]);
const baby = (a, g, d, warm, food, more) => Q(a, g, 'seedling', 'Seedling', d, [warm, 'Moist. Let the pot drain', '12 to 16 hours under a grow light', food], ['Keep the light close above the leaves, and raise it as they grow.', more], 'leggy', 'Tall, floppy seedlings', 'Long, thin stems that lean over.', 'Bring the light closer or leave it on longer.', [['Grow light', 'lamp'], ['Roots', 'roots']]);
const harden = (a, g, d, cold, more) => Q(a, g, 'harden', 'Toughening up', d, [cold, 'A little less than before', 'A couple of hours outside, then more each day', 'None'], ['Start in a spot sheltered from wind.', more], 'scorch', 'Sun-scorched leaves', 'Pale, papery patches after a bright day outside.', 'Move it back to shade and build up the sun more slowly.', [['Same pot', 'tray'], ['More sun daily', 'free']]);
const FLEA = ['holes', 'Flea beetles', 'Lots of tiny round holes in the leaves.', 'Cover young plants with floating row cover right after planting.'];
const WORM = ['chew', 'Cabbage worms', 'Ragged holes, and green caterpillars along the veins.', 'Pick them off by hand, and keep row cover on young plants.'];
const CUT = ['cut', 'Cutworms', 'Young plants chewed through at the soil line overnight.', 'Fit a collar around each stem and clear weeds that shelter them.'];
const SLUG = ['slug', 'Slugs', 'Ragged holes and slime trails.', 'Lay a board on the soil and clear what hides under it, morning and evening.'];
const APH = ['aphid', 'Aphids', 'Curled, sticky leaves with small insects underneath.', 'Knock them off with a strong spray of water.'];
const MILD = ['mildew', 'Powdery mildew', 'White, dusty patches on older leaves.', 'Cut off the worst leaves and give plants more air. Choose resistant varieties next time.'];
const ROT = ['rot', 'Seeds that rot', 'Nothing comes up in cold, wet soil.', 'Wait for warmer soil, then sow again. Let the soil dry a little between waterings.'];
const SUN8 = '8 to 10 hours of sun', SUN6 = '6 hours of sun or more', W1 = '25 to 50 mm a week, deep and steady', W2 = '13 to 38 mm a week, kept even';
const GROW = {
  tomato: { out: 55, end: 145, mat: 1, f: { form: 'up', H: 262, len: 56, leaf: 'comp', n: 15, stake: 1, fruit: 'ball', truss: [[66], [124], [182]], sucker: 1, sp: .95 }, src: [['West Coast Seeds, tomatoes', 'https://www.westcoastseeds.com/blogs/wcs-academy/grow-tomato-seeds'], ['University of Maryland, growing tomatoes', 'https://extension.umd.edu/resource/growing-tomatoes-home-garden'], ['University of Minnesota, seedling rot', 'https://extension.umn.edu/solve-problem/how-prevent-seedling-damping']], st: [
    seedIn('one to two weeks', '21 to 27 °C soil', '5 mm to 1 cm', 1),
    baby(10, .05, 'The first pair of leaves is smooth. The jagged ones that follow are true tomato leaves.', '18 to 21 °C by day, cooler at night', 'Quarter strength, once it has several true leaves', 'Water with room-temperature water.'),
    harden(45, .3, 'Ten days of getting used to wind, sun and cool air.', 'Bring it in on cold nights', 'Leave it out overnight after about a week, unless nights are still cold.'),
    Q(55, .34, 'plant', 'Planted out', 'Roots spread and the plant puts on leaves quickly.', ['Nights above 10 °C', W1, SUN8, 'Compost, plus a handful of organic fertilizer in the hole'], ['Bury the stem so only the top two or three sets of leaves show.', 'Put the stake in now, before roots spread.', 'Pinch out side shoots every week.'], ...FLEA, [['Stake', 'stake'], ['Roots spread out', 'roots']]),
    Q(77, .63, 'flower', 'Flowering', 'Yellow flowers open from the bottom of the plant upward. Each can become a tomato.', ['18 to 27 °C is ideal', 'Steady. Dry soil makes flowers drop', SUN8, 'Wait until the first fruit shows'], ['Tie the stem loosely to its stake.', 'In the greenhouse, pollinate the flowers by hand.', 'Vent the greenhouse on hot days.'], 'drop', 'Flowers that drop', 'Blossoms fall off without leaving fruit, usually below 13 °C or above 32 °C.', 'Keep water steady and cool the greenhouse. New flowers set once the weather settles.', [['Flowers open', 'flower'], ['Side shoot', 'sucker']]),
    Q(102, .87, 'fruit', 'Fruit swelling', 'Small green tomatoes fill out. This is when the plant works hardest.', ['18 to 27 °C', '25 to 50 mm a week, as even as you can', SUN8, 'Compost around the base when fruit appears'], ['Mulch to keep the soil evenly damp.', 'Water the soil, not the leaves.', 'Keep pinching out side shoots.'], 'patch', 'Blossom end rot', 'A dark, sunken patch on the bottom of the fruit.', 'Water evenly. It comes from calcium not reaching the fruit when soil swings between wet and dry.', [['Green fruit', 'fruit'], ['Even moisture', 'soil']], 1),
    Q(127, .97, 'ripe', 'Ripening', 'Colour spreads from the lowest fruit upward.', ['Bring fruit in before frost', 'Ease off as fruit colours', 'Sun on the leaves', 'None'], ['Pick when colour starts to change. Fruit finishes ripening indoors.', 'Leave tomatoes out of the fridge.'], 'split', 'Split fruit', 'Cracks around the top, often after heavy water on dry soil.', 'Pick at first colour and keep watering light and even.', [['Ripens first', 'fruit'], ['Water less', 'soil']], 1)] },
  pepper: { out: 63, end: 142, mat: 1, u: 'peppers', t: 'peppers-in-the-garden', f: { form: 'up', H: 176, len: 58, leaf: 'ovate', n: 14, fruit: 'bell', truss: [[62, 1], [84, 2], [108, 2], [130, 1]], fc: '#FFFDF7', fm: '#8DBB5A', fs: 11, sp: 1.05 }, st: [
    seedIn('one to two weeks, a little longer if cool', '27 °C soil until it sprouts', 'About 5 mm', 1),
    baby(13, .05, 'Slow to start. Shiny, smooth-edged leaves follow the first pair.', '18 to 24 °C', 'Half strength, once a week', 'Pinch off any flower buds that form indoors.'),
    harden(53, .34, 'One to two weeks of getting used to wind and sun.', 'Bring it in below 13 °C', 'Water a little less while it adjusts.'),
    Q(63, .4, 'plant', 'Planted out', 'It sits still until nights are warm, then grows fast.', ['Nights above 10 °C, soil at 16 °C', W1, SUN8, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 45 cm apart, on a cloudy day or late in the afternoon.', 'Keep them out of beds that held tomatoes or potatoes recently.'], ...FLEA, [['New leaves', 'top'], ['Roots', 'roots']]),
    Q(85, .66, 'flower', 'Flowering', 'Small white flowers open where the branches fork.', ['Under 32 °C by day, 16 to 21 °C at night', 'Steady. Dry soil weakens flowers', SUN8, 'Go easy. Too much gives leaves, not fruit'], ['Pollinate by hand in the greenhouse.', 'Mulch once the soil is warm.'], 'drop', 'Flowers that drop', 'Flowers fall in hot spells and little fruit follows.', 'Keep the soil evenly moist and vent the greenhouse. New flowers come with cooler days.', [['Flowers open', 'flower'], ['Even moisture', 'soil']], 1),
    Q(100, .85, 'fruit', 'Fruit swelling', 'Green peppers reach full size, then start to colour.', ['18 to 27 °C', 'As even as you can', SUN8, 'A second nitrogen feed 8 weeks after planting'], ['You can pick green peppers now.', 'Leave plenty of leaves to shade the fruit.'], 'patch', 'Blossom end rot', 'A dry, dark patch at the flower end of the fruit.', 'Keep moisture even and mulch. Avoid heavy nitrogen.', [['Green pepper', 'fruit'], ['Even moisture', 'soil']], 1),
    Q(125, .96, 'ripe', 'Colouring', 'Full colour comes 35 to 45 days after the flower opened.', ['Bring fruit in before frost', 'Even', 'Leaves should shade the fruit', 'None'], ['Clip the stem with shears. Do not pull.', 'Pick often to keep new ones coming.', 'Pick everything before the first frost.'], 'sun', 'Sunscald', 'Flat, tan patches where sun hits bare fruit.', 'Keep good leaf cover, and shade plants in the hottest weeks.', [['Ripe pepper', 'fruit'], ['Mulch', 'soil']], 1)] },
  eggplant: { out: 63, end: 132, mat: 1, u: 'eggplant', t: 'eggplant-in-the-garden', f: { form: 'up', H: 184, len: 74, leaf: 'ovate', n: 11, fruit: 'egg', truss: [[78, 1], [104, 1], [132, 1]], fc: '#A98AC4', fm: '#F2B33D', fs: 10, sp: 1.05, sc: '#7A6A86' }, st: [
    seedIn('8 to 13 days', '24 to 29 °C soil', 'About 5 mm', 1),
    baby(11, .05, 'Broad, slightly fuzzy leaves follow the first pair.', '18 to 24 °C', 'Half strength, once a week', 'Pinch off early flower buds while it is indoors.'),
    harden(53, .34, 'One to two weeks of getting used to wind and sun.', 'Bring it in below 13 °C', 'Water a little less while it adjusts.'),
    Q(63, .4, 'plant', 'Planted out', 'It loves heat, and a chill now sets it back for weeks.', ['Nights above 10 °C, soil at 16 °C', W1, SUN8, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 45 to 60 cm apart.', 'Put supports in as you plant.', 'Use row cover to hold warmth.'], ...FLEA, [['New leaves', 'top'], ['Roots', 'roots']]),
    Q(88, .72, 'flower', 'Flowering', 'Purple flowers hang under the leaves.', ['Under 32 °C by day, 16 to 21 °C at night', 'Steady', SUN8, 'Go easy on nitrogen'], ['Pollinate by hand in the greenhouse.', 'Take covers off so bees can get in.'], 'drop', 'Few flowers, or flowers that drop', 'Flowers fall when it is over 32 °C, or when nights are cold.', 'Vent by day and keep warmth in at night. Water evenly.', [['Flowers open', 'flower'], ['Even moisture', 'soil']], 1),
    Q(99, .86, 'fruit', 'Fruit swelling', 'Fruit reaches full size only 10 to 20 days after flowering.', ['18 to 29 °C', 'Deep and even', SUN8, 'A second nitrogen feed 8 weeks after planting'], ['Keep plenty of leaves to shade the fruit.', 'Support heavy branches.'], 'patch', 'Blossom end rot', 'A sunken patch at the bottom of the fruit.', 'Water evenly and mulch.', [['Young fruit', 'fruit'], ['Even moisture', 'soil']], 1),
    Q(112, .96, 'ripe', 'Picking', 'Pick while the skin is glossy and the fruit is firm.', ['Cover on cold nights', 'Even. Dry soil makes fruit bitter', SUN8, 'None'], ['Cut the stem with shears.', 'Wear gloves, because stems have prickles.'], 'dull', 'Dull, bitter fruit', 'Skin loses its shine and the inside turns soft and seedy.', 'Pick sooner. Take old fruit off so the plant makes more.', [['Glossy skin', 'fruit'], ['Mulch', 'soil']], 1)] },
  cucumber: { out: 25, end: 92, mat: 1, u: 'cucumbers', t: 'cucumber-in-the-garden', f: { form: 'up', H: 236, len: 74, leaf: 'palm', n: 11, stake: 'net', fruit: 'cuke', truss: [[70, 1], [112, 1], [150, 1], [188, 1]], thin: 110, sp: 1.15 }, st: [
    seedIn('4 to 10 days', '21 °C soil or warmer', '1 to 2.5 cm', 1),
    baby(7, .06, 'Two smooth seed leaves, then the first rough one.', '18 to 24 °C', 'None', 'Use a peat pot, because cucumbers hate having their roots disturbed.'),
    harden(18, .17, 'About a week of getting used to outside.', 'Keep it above 10 °C', 'Plant it while it still has only 2 or 3 leaves.'),
    Q(25, .24, 'plant', 'Climbing', 'It grabs the net with its tendrils and races upward.', ['Soil at 18 to 21 °C, no frost', W1, SUN8, 'Compost now. A nitrogen feed once runners form'], ['Set up a trellis at planting. It gives straighter fruit.', 'Water the soil and keep the leaves dry.'], 'chew', 'Cucumber beetles', 'Striped or spotted beetles chewing leaves. They can spread a wilt.', 'Use row cover until flowers open, then take it off for the bees.', [['Trellis', 'stake'], ['Roots', 'roots']]),
    Q(50, .68, 'flower', 'Flowering', 'The first flowers are male and drop off. That is normal.', ['18 to 29 °C', 'Steady', SUN8, 'None from now on'], ['Take row covers off so bees can reach the flowers.'], 'drop', 'Flowers but no fruit', 'Flowers fall and no cucumbers form, often in cold or rainy weather.', 'Wait for warmer days and more bees, or pollinate by hand.', [['Male flower', 'flower'], ['Even moisture', 'soil']], 1),
    Q(57, .8, 'fruit', 'Picking', 'Cucumbers are ready 5 to 7 days after the flower opens.', ['18 to 29 °C', 'As even as you can, or fruit turns bitter', SUN8, 'None'], ['Pick every day or two, while they are small and tender.', 'Take off any giant ones so the plant keeps going.', 'Do not pick while the vines are wet.'], 'bent', 'Bent, bitter fruit', 'Curled or pointed cucumbers, usually from dry soil.', 'Soak deeply and mulch. Remove the bent ones.', [['Ready to pick', 'fruit'], ['Mulch', 'soil']], 1)] },
  squash: { out: 25, end: 92, mat: 1, u: 'summer-squash-and-zucchini', t: 'summer-and-winter-squash-in-the-garden', f: { form: 'squash', H: 150, len: 132, leaf: 'palm' }, seed: [8, 5, '#F0E6CC'], st: [
    seedIn('about a week', '21 °C soil or warmer', '1 to 2.5 cm', 1),
    baby(7, .1, 'Two thick seed leaves, then a rough, jagged one.', '18 to 24 °C', 'None', 'Handle the pot gently, because the roots hate being moved.'),
    harden(18, .2, 'About a week of getting used to outside.', 'Keep it above 10 °C', 'You can also sow straight outside once the soil is 21 °C.'),
    Q(25, .28, 'plant', 'Planted out', 'Leaves get bigger every day and soon shade the soil.', ['Soil at 18 °C or more, no frost', W1, SUN8, 'Compost now. A nitrogen feed as it starts to spread'], ['Give each plant about 1 metre.', 'Water the soil and keep the leaves dry.'], 'bugs', 'Squash bugs', 'Grey-brown bugs in groups, and speckled, wilting leaves.', 'Lay a board beside the plant and clear the bugs under it each morning. Pick off eggs.', [['Big new leaves', 'leaf'], ['Roots', 'roots']]),
    Q(45, .78, 'flower', 'Flowering', 'Big yellow flowers open in the morning. The first ones are male.', ['18 to 29 °C', 'Steady', SUN8, 'None'], ['Take row covers off so bees can reach the flowers.', 'You can eat the male flowers.'], 'drop', 'Flowers but no squash', 'Flowers drop and small fruit shrivels, often in cold or rainy weather.', 'Pollinate by hand in the morning, or wait for the bees.', [['Male flower', 'flower'], ['Even moisture', 'soil']], 1),
    Q(51, .9, 'fruit', 'Picking', 'Zucchini is ready 3 to 5 days after the flower opens.', ['18 to 29 °C', W1, SUN8, 'None'], ['Pick small and often.', 'Leave winter squash until the rind is too hard for a fingernail.'], ...MILD, [['Ready to pick', 'fruit'], ['Mulch', 'soil']], 1)] },
  melon: { out: 25, end: 112, mat: 1, u: 'melons-in-the-home-garden', t: 'cantaloupe-in-the-garden', f: { form: 'melon', H: 60, len: 66, leaf: 'palm' }, st: [
    seedIn('4 to 8 days', '21 to 32 °C soil', '1 to 2.5 cm', 1),
    baby(6, .1, 'Two smooth seed leaves, then the first rounded true leaf.', '18 to 24 °C', 'None', 'Use a peat pot so the roots stay whole.'),
    harden(18, .2, 'About a week of getting used to outside.', 'Keep it above 10 °C', 'Plant it with 2 or 3 true leaves.'),
    Q(25, .26, 'plant', 'Vines running', 'Vines creep out across the bed in every direction.', ['Soil at 18 °C or more', W1, SUN8, 'Compost now. A nitrogen feed once runners form'], ['Plant 60 cm apart with room to run.', 'Black plastic and row cover add heat.'], 'chew', 'Cucumber beetles', 'Striped or spotted beetles chewing leaves. They can spread a wilt.', 'Keep row cover on until flowers open.', [['Runner', 'leaf'], ['Roots', 'roots']]),
    Q(56, .75, 'flower', 'Flowering', 'Small yellow flowers open along the vines.', ['21 to 29 °C', 'More now, as fruit sets', SUN8, 'None'], ['Take row covers off for the bees.', 'Pollinate by hand in the greenhouse.'], 'drop', 'Few melons setting', 'Flowers fall in cold, wet or cloudy weather.', 'Pollinate by hand on the next dry morning.', [['Flowers open', 'flower'], ['Even moisture', 'soil']], 1),
    Q(63, .86, 'fruit', 'Fruit swelling', 'Melons take 35 to 45 days from flower to ripe.', ['21 to 29 °C', '25 to 50 mm a week, deep', SUN8, 'None'], ['Rest each melon on a board or straw.', 'Leave the leaves on, because they make the sugar.'], ...MILD, [['Young melon', 'fruit'], ['Mulch', 'soil']], 1),
    Q(98, .97, 'ripe', 'Ripening', 'The netting turns coarse and the green behind it turns yellow.', ['Keep nights warm if you can', 'Cut back for the last two weeks', SUN8, 'None'], ['Twist gently. A ripe cantaloupe slips off the stem.', 'For watermelon, wait for the nearest tendril to dry.'], 'split', 'Split melons', 'Fruit cracks open after heavy watering.', 'Water less as fruit ripens, and pick it promptly.', [['Slips off when ripe', 'fruit'], ['Water less', 'soil']], 1)] },
  corn: { close: 26, end: 86, u: 'sweet-corn', t: 'sweet-corn-in-the-garden.php', seed: [6, 5, '#F2C744'], big: 1, f: { form: 'corn', H: 268, len: 60, leaf: 'strap' }, st: [
    Q(0, 0, 'seed', 'Seed', 'Expect sprouts in one to two weeks.', ['16 °C soil or warmer', 'Moist, not wet', SUN8, 'Compost dug in first'], ['Sow 2.5 cm deep, 20 to 30 cm apart.', 'Plant a block of at least four short rows, not one long row.'], ...ROT, [['Seed', 'seed'], ['Warm soil', 'soil']]),
    Q(8, .06, 'sprout', 'Sprout', 'One rolled spike opens into narrow leaves.', ['No frost', 'Even', SUN8, 'None yet'], ['Cover the row until sprouts are up, so birds leave the seed alone.', 'Weed gently.'], ...CUT, [['First leaves', 'leaf'], ['Roots', 'roots']]),
    Q(26, .2, 'grow', 'Knee high', 'It grows fastest now and needs the most food.', ['18 to 30 °C', 'About 50 mm a week', SUN8, 'A nitrogen feed at 8 to 10 leaves'], ['Hoe lightly until the leaves shade the ground.', 'Leave the side shoots alone.'], 'yellow', 'Yellow, hungry leaves', 'Lower leaves fade to yellow while the plant is still small.', 'Feed with nitrogen beside the row and water it in.', [['Long leaves', 'leaf'], ['Roots', 'roots']]),
    Q(55, .9, 'flower', 'Tassels and silks', 'Pollen falls from the tassel to the silks. Each silk makes one kernel.', ['Under 32 °C if you can', 'The thirstiest time. Never let it dry out', SUN8, 'A small nitrogen feed as tassels show'], ['Soak deeply, especially in hot wind.', 'Shake the stalks on a still morning to help the pollen fall.'], 'gaps', 'Gaps in the kernels', 'Ears with bare patches where silks missed the pollen.', 'Plant in blocks and keep the soil moist while silks are out.', [['Tassel', 'tassel'], ['Silks', 'silk']]),
    Q(76, 1, 'ripe', 'Sweet ears', 'Ears are ready 17 to 24 days after the silks appear.', ['Pick before frost', 'Keep it up until you pick', SUN8, 'None'], ['Check when silks are brown and dry.', 'Press a kernel. Milky juice means ready.', 'Eat it soon after picking.'], 'worm', 'Corn earworm', 'A caterpillar and chewed kernels at the tip of the ear.', 'Cut the tip off and eat the rest. Plant earlier next year.', [['Brown silks', 'silk'], ['Ripe ear', 'ear']])] },
  potato: { close: 28, end: 125, u: 'potatoes', t: 'potatoes-in-the-garden.php', seed: [13, 9, '#D9AE6E'], big: 1, f: { form: 'up', H: 142, len: 70, leaf: 'comp', blade: 'ovate', n: 10, hill: 26, tubers: 1, clove: 0, sp: 1.05 }, st: [
    Q(0, 0, 'seed', 'Seed potato', 'Eyes sprout underground. Allow two to three weeks.', ['10 °C soil or warmer', 'Lightly moist', SUN8, 'Compost dug in first'], ['Plant 8 to 12 cm deep, 25 to 30 cm apart.', 'Let cut pieces dry for a few days first.'], ...ROT, [['Seed potato', 'seed'], ['Loose soil', 'soil']]),
    Q(18, .12, 'sprout', 'Shoots up', 'Dark, crinkled leaves push through and bush out.', ['Cover if frost is coming', W1, SUN8, 'None yet'], ['Weed while plants are small.', 'Get ready to heap soil around the stems.'], ...FLEA, [['New shoots', 'leaf'], ['Roots', 'roots']]),
    Q(28, .3, 'hill', 'Hilling up', 'Potatoes form above the seed piece, so give them more soil.', ['Cool soil is best', W1, SUN8, 'A nitrogen feed as you hill, and again 2 weeks later'], ['Heap soil around the stems when they are 30 cm tall.', 'Do it once or twice more, up to 15 to 20 cm in all.'], 'chew', 'Potato beetles', 'Striped beetles and red grubs stripping the leaves.', 'Pick them off by hand and rub out the yellow eggs under the leaves.', [['Heaped soil', 'hill'], ['Roots', 'roots']]),
    Q(55, .75, 'flower', 'Flowering', 'Flowers mean small new potatoes are forming below.', ['Mulch to keep soil cool', 'Even. Swings crack the potatoes', SUN8, 'None'], ['Dig a few new potatoes from the edge.', 'Keep every potato covered with soil.'], 'scab', 'Potato scab', 'Rough, corky spots on the skin. They are still fine to eat.', 'Move potatoes to a new bed each year and pick resistant varieties.', [['Flowers', 'flower'], ['New potatoes', 'root']], 1),
    Q(100, 1, 'ripe', 'Harvest', 'Leaves yellow and die back. The potatoes are full size.', ['Dig on a warm, dry day', 'Ease off, then stop', 'Keep potatoes out of light', 'None'], ['Dig when the skins no longer rub off.', 'Keep them somewhere dark and airy for two weeks.', 'Store cool and dark. Do not wash them.'], 'green', 'Green potatoes', 'Green skin where light reached them. The green parts are not safe to eat.', 'Cut away green parts. Hill higher next year and store in the dark.', [['Leaves die back', 'top'], ['Dig these', 'root']], 1)] },
  broccoli: { out: 35, end: 112, u: 'broccoli', t: 'broccoli-in-the-garden.php', f: { form: 'rosette', n: 11, len: 118, leaf: 'cole', head: 'broc', hr: 38, trunk: 34, lift: .9, shoots: 1, col: ['#6F9C78', '#4F8060', '#9CC08A'], arc: 1.35 }, st: [
    seedIn('one to two weeks', '16 to 29 °C soil', '5 mm to 1 cm'),
    baby(8, .06, 'Heart-shaped seed leaves, then blue-green true leaves.', '16 to 21 °C', 'Half strength, once a week', 'Give each seedling its own pot.'),
    harden(27, .2, 'About a week of getting used to outside.', 'It copes with cool nights', 'Move it at 4 or 5 true leaves. Bigger plants can form tiny heads.'),
    Q(35, .28, 'plant', 'Planted out', 'It builds big leaves now. More leaf means a bigger head.', ['Best below 24 °C. Survives light frost', W2, SUN6, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 30 to 45 cm apart.', 'Cover with row cover the same day.'], ...FLEA, [['Broad leaves', 'leaf'], ['Roots', 'roots']]),
    Q(68, .82, 'head', 'Head forming', 'A small green button appears in the middle and swells fast.', ['Below 24 °C', 'Never let it dry out', SUN6, 'A small feed when the head is coin-sized'], ['Check under the leaves for caterpillars.', 'Mulch to keep roots cool.'], ...WORM, [['Tight buds', 'head'], ['Mulch', 'soil']], 1),
    Q(87, .97, 'ripe', 'Harvest', 'Cut while buds are tight, before any yellow shows.', ['Hot days open the buds', 'Even', SUN6, 'A little more, for side shoots'], ['Cut the head with about 15 cm of stem.', 'Leave the plant in, because side shoots follow.'], 'loose', 'Loose, yellow heads', 'Buds open into yellow flowers in hot or dry weather.', 'Cut right away. Plant earlier, or grow a fall crop.', [['Cut here', 'head'], ['Mulch', 'soil']], 1),
    Q(97, .97, 'shoots', 'Side shoots', 'Small heads keep coming where the leaves join the stem.', ['Best below 24 °C', W2, SUN6, 'None'], ['Pick shoots at 8 to 15 cm.', 'Pull the plant once shoots turn thin.'], ...APH, [['Side shoot', 'head'], ['Mulch', 'soil']], 1)] },
  cabbage: { out: 35, end: 118, u: 'cabbage', t: 'cabbage-in-the-garden.php', f: { form: 'rosette', n: 12, len: 104, leaf: 'cole', head: 'cab', hr: 44, col: ['#86B07A', '#5E8F62', '#B5D08A'], arc: 1.32, bend: .3 }, st: [
    seedIn('4 to 9 days', '16 to 29 °C soil', 'About 5 mm'),
    baby(7, .06, 'Heart-shaped seed leaves, then rounded true leaves.', '16 to 21 °C', 'Half strength, once a week', 'Water less once it has five true leaves.'),
    harden(26, .2, 'One to two weeks of getting used to outside.', 'Bring it in below 4 °C', 'Move it at 4 to 6 true leaves.'),
    Q(35, .3, 'plant', 'Planted out', 'Wide outer leaves spread flat to feed the head.', ['Best below 27 °C. Survives light frost', W1, SUN6, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 30 to 45 cm apart.', 'Cover with row cover the same day.'], ...FLEA, [['Outer leaves', 'leaf'], ['Roots', 'roots']]),
    Q(70, .85, 'head', 'Head forming', 'Inner leaves fold over each other into a ball.', ['Below 27 °C', 'As even as you can', SUN6, 'Stop feeding now, or heads split'], ['Check under the leaves for caterpillars.', 'Mulch to hold moisture.'], ...WORM, [['Young head', 'head'], ['Mulch', 'soil']], 1),
    Q(98, 1, 'ripe', 'Harvest', 'Ready when the head feels firm all the way through.', ['Cover if it drops below -4 °C', 'Light and even', SUN6, 'None'], ['Cut below the head and leave a few wrapper leaves on.', 'To hold a ripe head, twist it a quarter turn to break some roots.'], 'split', 'Split heads', 'The head cracks open, often after heavy rain.', 'Cut it right away and eat it soon. Twist the others a quarter turn.', [['Firm head', 'head'], ['Mulch', 'soil']], 1)] },
  cauliflower: { out: 35, end: 100, u: 'cauliflower', t: 'cauliflower-in-the-garden.php', f: { form: 'rosette', n: 12, len: 122, leaf: 'cole', head: 'caul', hr: 38, trunk: 18, lift: .8, col: ['#7FA878', '#5B8A63', '#A9CC86'], arc: 1.25 }, st: [
    seedIn('5 to 10 days', '18 to 29 °C soil', '5 mm to 1 cm'),
    baby(8, .06, 'Heart-shaped seed leaves, then long true leaves.', '16 to 21 °C', 'Half strength, once a week', 'Never let it dry out. Stress now means tiny heads later.'),
    harden(28, .2, 'About a week of getting used to outside.', 'Keep it from freezing', 'Move it at 4 or 5 true leaves.'),
    Q(35, .28, 'plant', 'Planted out', 'The fussiest of the family. It wants steady, cool growth.', ['Best below 24 °C', W2, SUN6, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 45 cm apart.', 'Cover with row cover the same day.'], ...FLEA, [['Long leaves', 'leaf'], ['Roots', 'roots']]),
    Q(70, .85, 'head', 'Head forming', 'A white button shows in the middle. Tie the leaves over it.', ['10 to 21 °C is ideal', 'Never let it dry out', 'Shade the head', 'None'], ['Tie outer leaves over the head when it is about 4 cm wide.', 'Skip this for purple, green or self-covering types.'], 'sunny', 'Yellow, bitter heads', 'The head turns yellow where the sun reaches it.', 'Tie leaves over the head as soon as it shows.', [['Leaves shade it', 'head'], ['Mulch', 'soil']], 1),
    Q(88, 1, 'ripe', 'Harvest', 'Cut while the head is smooth, white and tight.', ['Heat over 27 °C spoils it', 'Even', 'Keep it covered', 'None'], ['Check every day once the head is fist-sized.', 'Cut with a few leaves around it.'], 'loose', 'Loose, open heads', 'The head spreads apart and turns grainy.', 'Cut it now. Next time, plant earlier or for fall.', [['Tight head', 'head'], ['Mulch', 'soil']], 1)] },
  kale: { out: 35, end: 232, u: 'collards-and-kale', t: 'kale-in-the-garden.php', f: { form: 'rosette', n: 14, len: 116, leaf: 'frill', trunk: 46, col: ['#5F8F6A', '#3F7050', '#9CC08A'], arc: 1.3, bend: .7 }, st: [
    seedIn('one to two weeks', '16 to 29 °C soil', '5 mm to 1 cm'),
    baby(8, .06, 'Heart-shaped seed leaves, then frilly true leaves.', '16 to 21 °C', 'Half strength, once a week', 'Thin to one plant in each pot.'),
    harden(30, .2, 'A few days of getting used to outside.', 'It copes with cool nights', 'Move it at 4 to 6 true leaves.'),
    Q(35, .28, 'plant', 'Planted out', 'New leaves open from the middle as the stem gets taller.', ['Happy in cool weather', W2, SUN6, 'Compost now. A nitrogen feed after 4 weeks'], ['Plant 30 cm apart.', 'Cover with row cover the same day.'], ...FLEA, [['New leaves', 'top'], ['Roots', 'roots']]),
    Q(85, .8, 'ripe', 'Picking', 'Ready about 50 days after planting out.', ['Heat makes it tough and bitter', 'Even', SUN6, 'None'], ['Pick the lowest leaves first.', 'Leave the middle so it keeps growing.'], ...WORM, [['Leave the middle', 'top'], ['Pick low leaves', 'leaf']], 1),
    Q(206, 1, 'frost', 'After frost', 'Cold nights make the leaves sweeter.', ['Survives hard frosts', 'Only in dry spells', SUN6, 'None'], ['Keep picking until it stops growing.', 'You can pick leaves even after they freeze.'], ...APH, [['Sweeter now', 'top'], ['Mulch', 'soil']], 1)] },
  lettuce: { out: 32, end: 80, u: 'lettuce-endive-and-radicchio', t: 'lettuce-in-the-garden.php', f: { form: 'rosette', n: 13, len: 78, leaf: 'lett', head: 'lett', hr: 28, col: ['#9CC95F', '#7DB04E', '#C7E08E'], arc: 1.35, bend: .3 }, st: [
    seedIn('7 to 10 days', '13 to 18 °C soil. Too warm and it fails', '5 mm to 1 cm'),
    baby(8, .08, 'Small, soft leaves form a flat ring.', '16 to 21 °C', 'None', 'Harvest the thinnings as baby leaves.'),
    harden(27, .28, 'A few days of getting used to outside.', 'It copes with cool nights', 'Move it at 4 to 6 true leaves.'),
    Q(32, .34, 'plant', 'Planted out', 'Leaves pile up quickly in cool weather.', ['10 to 20 °C is ideal', W1, 'Sun, or some shade in heat', 'Compost now. A light nitrogen feed at thinning'], ['Plant 20 to 30 cm apart.', 'Plant a few every two weeks.'], ...SLUG, [['Leafy ring', 'leaf'], ['Roots', 'roots']]),
    Q(52, .78, 'head', 'Hearting up', 'Inner leaves curl in to make a heart.', ['Below 24 °C', 'As even as you can', 'Some afternoon shade helps', 'None'], ['Pick outer leaves as you need them.', 'Mulch to hold moisture.'], 'tip', 'Tipburn', 'Brown edges on the inner leaves, from soil that swings wet and dry.', 'Water regularly and mulch.', [['Heart', 'head'], ['Even moisture', 'soil']], 1),
    Q(64, 1, 'ripe', 'Harvest', 'Cut it before hot weather, while leaves are sweet.', ['Pick before it reaches 24 °C for days', 'More in the days before picking', 'Shade helps', 'None'], ['Cut the whole head at soil level.', 'Pick in the morning.'], 'bolt', 'Bolting', 'A tall flower stalk shoots up and leaves turn bitter.', 'Pull it out. Grow slow-bolting types, or sow again for fall.', [['Full heart', 'head'], ['Mulch', 'soil']], 1)] },
  radish: { close: 12, end: 40, u: 'radishes', t: 'radishes-in-the-garden.php', f: { form: 'root', n: 8, len: 92, leaf: 'radish', root: 'radish', arc: 1.0, stalk: '#D98A96' }, st: [
    Q(0, 0, 'seed', 'Seed', 'The quickest crop you can grow. Expect sprouts in 5 to 10 days.', ['Soil from 4 °C, best at 13 to 24 °C', 'Moist', SUN6, 'Compost dug in first'], ['Sow 1 cm deep, about 2.5 cm apart.', 'Sow a short row every 10 days.'], ...ROT, [['Seed', 'seed'], ['Fine soil', 'soil']]),
    Q(6, .1, 'sprout', 'Sprout', 'Heart-shaped seed leaves, then rough true leaves.', ['Cool is best', '13 to 25 mm a week', SUN6, 'None'], ['Thin to about 5 cm apart.', 'Eat the thinnings.'], ...FLEA, [['Seed leaves', 'leaf'], ['Roots', 'roots']]),
    Q(15, .5, 'swell', 'Root swelling', 'The stem base turns red and rounds out.', ['Below 27 °C', 'Even. Dry soil makes them hot', 'Full sun, or you get only leaves', 'None'], ['Weed gently by hand.', 'Thin again if they touch.'], 'small', 'All leaves, no root', 'Bushy tops with a thin root below.', 'Thin sooner, give full sun and sow in cool weather.', [['Leaves feed it', 'leaf'], ['Red root', 'root']]),
    Q(25, .9, 'ripe', 'Harvest', 'Ready 25 to 45 days after sowing. Do not wait.', ['Cool', 'Even', SUN6, 'None'], ['Pull one to check its size.', 'Pull the rest within a week or so.'], 'split', 'Split, woody roots', 'Roots crack and turn tough when left too long or watered unevenly.', 'Pull them young and keep the soil evenly moist.', [['Pull by the top', 'stem'], ['Ready root', 'root']])] },
  spinach: { out: 35, end: 76, u: 'spinach-and-swiss-chard', t: 'spinach-in-the-garden.php', f: { form: 'rosette', n: 13, len: 92, leaf: 'spoon', col: ['#4F8A46', '#3A6E38', '#8DBB5A'], arc: 1.15 }, st: [
    seedIn('7 to 10 days', '13 to 18 °C soil. Too warm and it fails', 'About 1 cm'),
    baby(9, .08, 'Two narrow seed leaves, then rounded true leaves.', '16 to 21 °C', 'None', 'You can also sow it straight outside once soil can be worked.'),
    harden(30, .28, 'A few days of getting used to outside.', 'It copes with light frost', 'Move it at 4 to 6 true leaves.'),
    Q(35, .34, 'plant', 'Leafing up', 'A low ring of dark leaves fills in fast.', ['Best below 24 °C', W1, SUN6, 'Compost now. A light nitrogen feed at thinning'], ['Thin to 8 to 10 cm apart.', 'Weed by hand, because the roots are shallow.'], 'trail', 'Leafminers', 'Pale, winding tunnels inside the leaves.', 'Pick off marked leaves and cover the bed with fine mesh.', [['Dark leaves', 'leaf'], ['Roots', 'roots']]),
    Q(55, .85, 'ripe', 'Picking', 'Pick any time until a flower stalk starts to rise.', ['Below 24 °C', 'Even, so it stays tender', 'Some shade in heat', 'None'], ['Take the outer leaves first.', 'Or cut it all 5 cm above the soil, and it can regrow.', 'Sow again in August for fall.'], 'bolt', 'Bolting', 'A tall flower stalk rises when days are long and hot.', 'Pick everything as soon as one plant bolts.', [['Pick outer leaves', 'leaf'], ['Mulch', 'soil']], 1)] },
  chard: { out: 35, end: 142, u: 'spinach-and-swiss-chard', t: 'swiss-chard-in-the-garden', f: { form: 'rosette', n: 13, len: 132, leaf: 'chard', stalks: ['#D8345A', '#F2B33D', '#E8803A', '#F4E9D6'], sw: 6, col: ['#4F8A46', '#3A6E38', '#8DBB5A'], arc: .95 }, st: [
    seedIn('one to two weeks', '13 to 24 °C soil', 'About 1 cm'),
    baby(10, .07, 'Each seed can give several sprouts, some with bright stems.', '16 to 21 °C', 'None', 'Thin each clump to the strongest seedling.'),
    harden(30, .24, 'A few days of getting used to outside.', 'Keep it from long cold spells', 'Move it at 4 to 6 true leaves.'),
    Q(35, .3, 'plant', 'Leafing up', 'Colourful stems thicken and leaves get glossy.', ['Mild. A long chill can make it flower', W1, SUN6, 'Compost now. A light nitrogen feed at thinning'], ['Plant 10 to 15 cm apart.', 'Mulch to keep the soil even.'], 'trail', 'Leafminers', 'Pale, winding tunnels inside the leaves.', 'Pick off marked leaves and cover the bed with fine mesh.', [['Bright stems', 'leaf'], ['Roots', 'roots']]),
    Q(65, .8, 'ripe', 'Picking', 'One planting can feed you from early summer until fall.', ['Copes with heat better than spinach', 'Even. Dry spells stop new leaves', SUN6, 'None'], ['Cut the outer leaves first.', 'Leave the middle to keep growing.'], 'spots', 'Leaf spot', 'Small, reddish-brown spots on the leaves.', 'Pick off spotted leaves, water the soil only, and rotate beds.', [['Leave the middle', 'top'], ['Mulch', 'soil']], 1)] },
  beet: { close: 22, end: 82, t: 'beets-in-the-garden', f: { form: 'root', n: 9, len: 116, leaf: 'beet', root: 'beet', arc: .95, stalk: '#A3284F' }, seed: [5, 4, '#A98A62'], st: [
    Q(0, 0, 'seed', 'Seed', 'Expect sprouts in one to two weeks. Each seed can give several.', ['13 to 24 °C soil is best', 'Moist', SUN6, 'Compost dug in first'], ['Sow about 1 cm deep.', 'Sow again every 2 to 3 weeks.'], ...ROT, [['Seed cluster', 'seed'], ['Fine soil', 'soil']]),
    Q(9, .08, 'sprout', 'Sprout', 'Thin red stems, often in little clumps.', ['Copes with cool nights', 'Even. The first six weeks matter most', SUN6, 'None'], ['Thin to about 8 cm apart.', 'Eat the thinnings.'], ...FLEA, [['Red stems', 'leaf'], ['Roots', 'roots']]),
    Q(22, .3, 'grow', 'Leafing up', 'The leaves build up before the root swells.', ['Best below 27 °C', W1, SUN6, 'A nitrogen feed 6 weeks after sprouting'], ['Weed by hand, close to the plants.', 'Take a few young leaves for salad.'], 'trail', 'Leafminers', 'Pale, winding tunnels inside the leaves.', 'Pick off marked leaves. The root is usually fine.', [['Leaves', 'leaf'], ['Roots', 'roots']]),
    Q(42, .7, 'swell', 'Root swelling', 'Red shoulders push up out of the soil.', ['Below 29 °C', 'Even, or roots crack', SUN6, 'None'], ['Mulch between the rows.', 'Thin again if the roots touch.'], 'small', 'Small roots', 'Good leaves but tiny beets, usually from crowding.', 'Thin to one plant every 8 cm.', [['Leaves feed it', 'leaf'], ['Red shoulders', 'root']], 1),
    Q(60, .92, 'ripe', 'Harvest', 'Ready 60 to 80 days after sowing.', ['Lift before hard frost', 'Light and even', SUN6, 'None'], ['Pull when they are the size you like.', 'Twist the tops off and keep the roots cold.'], 'split', 'Cracked, woody beets', 'Roots split or turn tough when they grow too big.', 'Pull them sooner and water evenly in hot weather.', [['Eat the tops too', 'leaf'], ['Ready root', 'root']], 1)] },
  carrot: { close: 34, end: 106, u: 'carrots-and-parsnips', t: 'carrots-in-the-garden.php', seed: [4, 2.4, '#C9AE7A'], f: { form: 'root', n: 10, len: 128, leaf: 'fern', root: 'carrot', arc: .85, col: ['#6FA650', '#4F8A46', '#8DBB5A'] }, st: [
    Q(0, 0, 'seed', 'Seed', 'Slow. Expect sprouts in two to three weeks.', ['13 to 18 °C soil is best', 'Keep the top damp every day', SUN6, 'Compost dug in well before'], ['Sow about 5 mm deep in loose, stone-free soil.', 'Water lightly so the surface never crusts.'], 'rot', 'Nothing comes up', 'A hard crust on the soil stops the tiny sprouts.', 'Mist the surface daily until you see green.', [['Tiny seed', 'seed'], ['Loose soil', 'soil']]),
    Q(16, .06, 'sprout', 'Sprout', 'Grassy seed leaves, then the first feathery one.', ['Cool is fine', 'Moist', SUN6, 'None'], ['Weed carefully, because sprouts are slow and small.', 'Put insect netting on now.'], ...CUT, [['Feathery leaf', 'leaf'], ['Long root', 'roots']]),
    Q(34, .24, 'grow', 'Ferny tops', 'A thin root reaches down first. It thickens later.', ['Below 27 °C', W1, SUN6, 'A light nitrogen feed 6 weeks after sprouting'], ['Thin to 5 to 8 cm apart when tops are 8 to 10 cm tall.', 'Water after thinning to settle the soil.'], 'fork', 'Forked roots', 'Roots split into legs when they hit stones or hard soil.', 'Dig deeper and take stones out before the next sowing.', [['Ferny tops', 'leaf'], ['Thin root', 'root']]),
    Q(60, .65, 'swell', 'Root swelling', 'The root fills out and turns orange.', ['Below 29 °C soil', 'Even, or roots crack', SUN6, 'None. Extra nitrogen grows only leaves'], ['Cover any shoulders that show with soil.', 'Keep the netting on.'], 'tunnel', 'Carrot rust fly', 'Rusty tunnels in the root.', 'Keep insect netting or row cover on from sowing, and change beds each year.', [['Leaves feed it', 'leaf'], ['Orange root', 'root']]),
    Q(82, .92, 'ripe', 'Harvest', 'Ready 70 to 100 days after sowing.', ['Cool soil keeps them well', 'Water the day before you pull', SUN6, 'None'], ['Loosen the soil with a fork first.', 'Twist off the tops before storing.'], 'green', 'Green shoulders', 'Tops turn green and bitter where the sun reaches them.', 'Cut the green part off. Keep shoulders covered with soil.', [['Tops', 'leaf'], ['Ready root', 'root']])] },
  onion: { out: 63, end: 195, u: 'onions', t: 'onions-in-the-garden.php', seed: [3.5, 3, '#2A2A33'], f: { form: 'bulb', n: 8, len: 150, leaf: 'tube', lw: 1.5, bulb: 'onion', br: 25, sit: 'top', falls: 1, col: ['#7FA878', '#5B8A63', '#A9CC86'] }, st: [
    seedIn('one to two weeks', '18 to 29 °C soil', '5 mm to 1 cm'),
    Q(11, .08, 'seedling', 'Seedling', 'Like fine grass, folded over at the tip.', ['16 to 21 °C', 'Keep it evenly moist', '12 to 16 hours under a grow light', 'None'], ['Keep the light close above the leaves.', 'Trim the tops to 10 cm if they flop.'], 'leggy', 'Tall, floppy seedlings', 'Long, thin leaves that fall over.', 'Bring the light closer and trim the tops.', [['Grow light', 'lamp'], ['Roots', 'roots']]),
    harden(55, .24, 'About a week of getting used to outside.', 'It copes with light frost', 'Trim the tops to 10 cm just before planting.'),
    Q(63, .28, 'plant', 'Leaves first', 'Every leaf becomes one ring of the onion, so grow many leaves.', ['From 10 °C. Light frost is fine', '25 to 38 mm a week. Roots are shallow', 'Full sun', 'A nitrogen feed in mid-May and again in late June'], ['Plant 8 to 10 cm apart.', 'Weed often, because onions lose to weeds.'], 'yellow', 'Onion maggot', 'Plants turn yellow and wilt, with white worms at the base.', 'Pull out and destroy bad plants. Move onions to a new bed each year.', [['Count the leaves', 'leaf'], ['Shallow roots', 'roots']]),
    Q(115, .85, 'bulb', 'Bulbing', 'Long June days tell the plant to stop making leaves and swell.', ['Warm and sunny is best', '25 to 38 mm a week, even', '14 hours of daylight or more', 'Stop by mid-July, or they store badly'], ['Leave the top of the bulb showing.', 'Weed by hand near the bulbs.'], 'silver', 'Thrips', 'Silvery, streaked leaves that twist.', 'Hit the plants with a strong spray of water, and mulch.', [['Leaves feed it', 'leaf'], ['Bulb swells', 'bulb']]),
    Q(168, 1, 'ripe', 'Tops falling', 'Necks go soft and the tops flop over by themselves.', ['Dry and warm, for curing', 'Stop when tops start to fall', 'Out of rain once lifted', 'None'], ['Lift when about half the tops are down.', 'Dry them somewhere warm and airy for 2 to 4 weeks.', 'Store cool and dry.'], 'neck', 'Neck rot', 'The neck stays soft, then rots in storage.', 'Dry them fully before storing. Eat thick-necked ones first.', [['Tops fall', 'leaf'], ['Papery skin', 'bulb']])] },
  leek: { out: 63, end: 235, u: 'leeks', t: 'leeks-in-the-garden.php', seed: [3.5, 3, '#2A2A33'], f: { form: 'bulb', n: 10, len: 136, leaf: 'strap', lw: 1.5, bulb: 'leek', hill: 24, col: ['#6F9C78', '#4F8060', '#9CC08A'] }, st: [
    seedIn('one to two weeks', '18 to 24 °C soil', '5 mm to 1 cm'),
    Q(11, .07, 'seedling', 'Seedling', 'Thin and grassy for the first weeks.', ['16 to 21 °C', 'Evenly moist', '12 to 16 hours under a grow light', 'None'], ['Keep the light close above the leaves.', 'Grow them on until they are pencil thin.'], 'leggy', 'Tall, floppy seedlings', 'Long, thin leaves that fall over.', 'Bring the light closer and trim the tops.', [['Grow light', 'lamp'], ['Roots', 'roots']]),
    harden(55, .2, 'About a week of getting used to outside.', 'It copes with light frost', 'Plant once days reach 7 °C.'),
    Q(63, .24, 'plant', 'Planted deep', 'Set deep in a hole, so the stem stays white.', ['From 7 °C. Light frost is fine', '25 to 38 mm a week', 'At least 8 hours of sun', 'Compost now. A nitrogen feed in mid-May'], ['Drop each one into a hole 15 cm deep.', 'Fill the hole with water and let soil fall in slowly.', 'Space them 10 to 15 cm apart.'], 'yellow', 'Onion maggot', 'Plants turn yellow and wilt, with white worms at the base.', 'Pull out bad plants. Move leeks to a new bed each year.', [['Fan of leaves', 'leaf'], ['Roots', 'roots']]),
    Q(105, .6, 'hill', 'Hilling up', 'Soil around the stem keeps light out and makes it long and white.', ['Mild', '25 to 38 mm a week. Roots are shallow', 'At least 8 hours of sun', 'A nitrogen feed in late June'], ['Heap 5 to 8 cm of soil around the stems.', 'Do it two or three times over the summer.'], 'silver', 'Thrips', 'Silvery, streaked leaves that twist.', 'Hit the plants with a strong spray of water, and mulch.', [['Heaped soil', 'hill'], ['White stem', 'bulb']]),
    Q(173, .95, 'ripe', 'Harvest', 'Ready 100 to 120 days after planting, when stems are 2.5 cm thick.', ['Stands well in the cold', 'Only in dry spells', 'Full sun', 'None'], ['Loosen with a fork before you pull.', 'Mulch heavily to keep some in the ground.'], 'small', 'Thin leeks', 'Skinny stems at harvest, usually from dry soil or weeds.', 'Leave them longer. Next year, weed early and water weekly.', [['Blue-green leaves', 'leaf'], ['White stem', 'bulb']], 1)] },
  garlic: { close: 1, end: 305, u: 'garlic', t: 'garlic-in-the-garden.php', big: 1, f: { form: 'bulb', n: 8, len: 158, leaf: 'strap', lw: 1.15, bulb: 'garlic', br: 21, clove: 1, scape: 1, neck: '#E9DCE0' }, st: [
    Q(0, 0, 'seed', 'Clove', 'Plant in fall. Roots grow before the ground freezes.', ['Cool fall soil', 'Water in once', 'Full sun', 'Compost dug in first'], ['Split bulbs just before planting, and use the biggest cloves.', 'Plant 5 to 8 cm deep, pointed end up, 15 cm apart.', 'Cover with 8 to 10 cm of straw.'], 'weak', 'Weak cloves', 'Small, soft or marked cloves make small, sick plants.', 'Plant only firm, healthy cloves from a clean source.', [['Pointed end up', 'seed'], ['Loose soil', 'soil']], 1),
    Q(45, 0, 'winter', 'Winter rest', 'It needs the cold to split into cloves next year.', ['Freezing is fine under straw', 'None', 'None needed', 'None'], ['Check that the straw has not blown away.', 'Leave it alone until spring.'], 'lift', 'Cloves pushed up', 'Freezing and thawing can lift cloves out of the soil.', 'Press them back and add more straw.', [['Clove', 'seed'], ['Roots grow', 'roots']]),
    Q(185, .06, 'spring', 'Spring shoots', 'Green spikes come through the straw early.', ['Frost is fine', '25 mm a week', 'Full sun', 'A nitrogen feed as shoots appear, and again 2 to 3 weeks later'], ['Pull straw back if shoots are stuck.', 'Weed early and often.', 'Stop feeding after the first week of May.'], 'yellow', 'Onion maggot', 'Yellow, wilting plants with worms at the base.', 'Pull out bad plants and change beds every year.', [['New leaves', 'leaf'], ['Roots', 'roots']], 1),
    Q(255, .85, 'scape', 'Scapes', 'A curly flower stalk appears on hardneck types.', ['Mild', '25 mm a week', 'Full sun', 'None'], ['Cut the scape once it curls, so the bulb gets the energy.', 'Eat the scapes.'], 'silver', 'Thrips', 'Silvery, streaked leaves that twist.', 'Hit the plants with a strong spray of water, and mulch.', [['Cut the scape', 'scape'], ['Bulb forming', 'roots']], 1),
    Q(262, .92, 'bulb', 'Bulb swelling', 'The bulb divides into cloves and fattens.', ['Warm', '25 mm a week, then stop 2 weeks before harvest', 'Full sun', 'None'], ['Lift one plant to see how the cloves look.', 'Stop watering as lower leaves brown.'], 'small', 'Small bulbs', 'Thin bulbs, from weeds, dry soil or late feeding.', 'Weed early, water weekly, and plant bigger cloves next time.', [['Green leaves', 'leaf'], ['Bulb swells', 'bulb']], 1),
    Q(287, 1, 'ripe', 'Harvest', 'Lift when the lower leaves are brown and about half are still green.', ['Dry weather to lift', 'None', 'Dry in shade', 'None'], ['Loosen with a fork, then lift by hand.', 'Dry the whole plant in a warm, airy place for 3 to 4 weeks.', 'Save your best bulbs to plant.'], 'open', 'Bulbs that open up', 'Cloves pop out of the skin when left too long.', 'Eat those first, and lift a week earlier next year.', [['Half still green', 'leaf'], ['Lift now', 'bulb']])] },
  pea: { close: 24, end: 82, u: 'peas', t: 'peas-in-the-garden.php', seed: [5.5, 5.5, '#A9C26B'], f: { form: 'up', H: 210, len: 56, leaf: 'peal', n: 13, stake: 'net', thin: 120, fruit: 'pod', truss: [[74, 1], [92, 1], [112, 1], [130, 1], [150, 1]], podL: 26, podW: 4.4, fc: PAPER, fm: '#C9DDA0', fs: 11, sp: 1.0, col: ['#7DB36A', '#5B9450', '#8DBB5A'] }, st: [
    Q(0, 0, 'seed', 'Seed', 'Expect sprouts in 7 to 14 days.', ['Soil from 4 °C, best at 13 to 18 °C', 'Moist, not wet', SUN6, 'A little compost'], ['Sow 2.5 cm deep, 2.5 to 5 cm apart.', 'Set up the trellis now.'], ...ROT, [['Seed', 'seed'], ['Cool soil', 'soil']]),
    Q(10, .07, 'sprout', 'Sprout', 'Small paired leaves with a curl at the tip.', ['Light frost is fine', '13 to 25 mm a week', SUN6, 'None. It makes its own nitrogen'], ['Guide the first tendrils to the net.', 'Keep birds off with netting.'], ...CUT, [['Tendrils', 'leaf'], ['Roots', 'roots']]),
    Q(24, .24, 'grow', 'Climbing', 'Tendrils grab the net and pull the vine up.', ['13 to 18 °C is ideal', '13 to 25 mm a week', SUN6, 'None. Extra nitrogen means fewer pods'], ['Mulch to keep roots cool.', 'Water the soil, not the vines.'], ...APH, [['Trellis', 'stake'], ['Roots', 'roots']]),
    Q(46, .8, 'flower', 'Flowering', 'White flowers open from the bottom up. Each makes a pod.', ['Below 27 °C. Protect from late frost', 'The most important time to water', SUN6, 'None'], ['Soak the soil well once a week.', 'Leave the flowers for the bees.'], 'drop', 'Flowers that drop', 'Flowers fall in heat over 27 °C or in dry soil.', 'Keep soil moist and mulch. Sow earlier next year.', [['Flowers open', 'flower'], ['Mulch', 'soil']], 1),
    Q(56, .93, 'fruit', 'Picking', 'Snap peas are ready 5 to 8 days after flowering. Shelling peas take about 3 weeks.', ['Heat ends the crop', '13 to 25 mm a week', SUN6, 'None'], ['Pick every day or two. Peas pass their best in 1 to 3 days.', 'Hold the vine with one hand while you pick.', 'Leave the roots in the soil to feed the next crop.'], ...MILD, [['Full pods', 'fruit'], ['Mulch', 'soil']], 1)] },
  bean: { close: 20, end: 82, u: 'beans', t: 'beans-in-the-garden.php', seed: [7, 4.6, '#F0E6CC'], f: { form: 'up', H: 214, len: 74, leaf: 'tri', n: 12, stake: 'net', thin: 110, fruit: 'pod', truss: [[62, 2], [86, 2], [112, 2], [138, 1], [160, 1]], podL: 38, podW: 2.2, podN: [.25, .4, .55, .7], podR: 1.3, fc: '#F3EDF6', fm: '#C9DDA0', fs: 10, sp: 1.1 }, st: [
    Q(0, 0, 'seed', 'Seed', 'Expect sprouts in 7 to 14 days.', ['16 °C soil or warmer', 'Moist, not wet', SUN8, 'A little compost'], ['Sow 2.5 cm deep, 5 to 10 cm apart.', 'Put poles or a net up now for climbing types.'], ...ROT, [['Seed', 'seed'], ['Warm soil', 'soil']]),
    Q(9, .07, 'sprout', 'Sprout', 'Bent stems push two thick seed leaves up.', ['No frost', '25 to 38 mm a week', SUN8, 'None. It makes its own nitrogen'], ['Keep birds and slugs off for two weeks.'], ...SLUG, [['First leaves', 'leaf'], ['Roots', 'roots']]),
    Q(20, .24, 'grow', 'Climbing', 'Stems wind up the poles. Bush types stay knee high.', ['18 to 29 °C', '25 to 38 mm a week', SUN8, 'None. Extra nitrogen means fewer pods'], ['Weed lightly.', 'Sow more bush beans every 2 to 3 weeks until mid-July.'], ...APH, [['Net or poles', 'stake'], ['Roots', 'roots']]),
    Q(44, .8, 'flower', 'Flowering', 'Small flowers open in clusters. Pods follow in 7 to 14 days.', ['Below 32 °C is best', 'The most important time to water', SUN8, 'None'], ['Mulch to keep the soil damp.', 'Water early in the day.'], 'drop', 'Flowers that drop', 'Flowers fall in very hot weather or dry soil.', 'Keep the soil moist. New flowers come when it cools.', [['Flowers open', 'flower'], ['Mulch', 'soil']], 1),
    Q(54, .93, 'fruit', 'Picking', 'Bush beans are ready 50 to 60 days after sowing.', ['Frost ends the crop', '25 to 38 mm a week', SUN8, 'None'], ['Pick before the seeds bulge.', 'Pick every few days, so more keep coming.', 'Leave some to dry on the vine for soup.'], 'tough', 'Stringy, tough pods', 'Pods turn yellowish and chewy from heat, dry soil or age.', 'Pick younger and water evenly. Dry the old ones for seed.', [['Slim pods', 'fruit'], ['Mulch', 'soil']], 1)] }
};
Object.keys(GROW).forEach((id) => { const g = GROW[id]; g.src = g.src || [...(g.u ? [['University of Minnesota, growing guide', UM + g.u]] : []), [ 'Utah State University, growing guide', UT + g.t], ['University of California, sprouting times', 'https://ucanr.edu/program/uc-master-gardener-program/seed-germination-temperature-and-timing']]; });
// ---- Small still drawings for lists and headers ----
const svgSrc = (paths, vb) => 'data:image/svg+xml,' + ("<svg xmlns='http://www.w3.org/2000/svg' viewBox='" + (vb || '0 0 390 424') + "'>" + paths + '</svg>').replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E');
const pth = (l) => l.map((p) => `<path d='${p.d}' fill='${p.f}' stroke='${p.s}' stroke-width='${p.w}' stroke-linecap='round' stroke-linejoin='round'/>`).join('');
const ART = {};
const vegArt = (id, k, bad) => { const key = id + k + bad; if (ART[key]) return ART[key]; const c = GROW[id], n = k === undefined ? { broccoli: 5, onion: 4 }[id] || c.st.length - 1 : k, s = c.st[n], e = c.st[n + 1] ? c.st[n + 1].a : c.end, v = scene(c, s.a + (e - s.a) * .5, !!bad); return ART[key] = svgSrc(`<g transform='${v.zoom}'>${pth(v.shapes)}</g>`, ['rosette', 'root', 'squash', 'melon'].includes(c.f.form) ? '18 96 354 316' : '20 20 350 392'); };
const PEST_ART = { aphid: ['bean', 2], cworm: ['cabbage', 4], flea: ['pepper', 3], crust: ['carrot', 3], slug: ['lettuce', 3], mildew: ['squash', 5] };
const art = (kind) => {
  if (ART[kind]) return ART[kind];
  if (kind === 'bee') return ART.bee = svgSrc(pth(beeScene(ANI.bee, 215, false).shapes), '30 60 330 354');
  const out = [], add = (d, f, w, s) => out.push({ d, f: f || 'none', s: s || INK, w: w || 2 }), S = 150, y0 = 300;
  const grass = ['apple', 'pear', 'plum', 'apricot', 'peach', 'pig', 'hen'].includes(kind);
  add(`M195 ${y0 + 60}L45 ${y0 - 15}L195 ${y0 - 90}L345 ${y0 - 15}Z`, grass ? '#A9C58B' : '#8B684A'); add(`M195 ${y0 + 60}L45 ${y0 - 15}v36L195 ${y0 + 96}Z`, '#6B4C36'); add(`M195 ${y0 + 60}L345 ${y0 - 15}v36L195 ${y0 + 96}Z`, '#5A3F2D');
  if (grass) for (const [x, y] of [[100, 280], [150, 312], [250, 306], [292, 278], [130, 262], [262, 252], [204, 332]]) add(`M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l4 -7`, 'none', 1.8, '#4F7A3E');
  else for (const [x, y] of [[90, 284], [140, 306], [252, 306], [300, 284], [195, 330], [150, 262], [240, 262]]) add(`M${x - 13} ${y + 3}l26 -7M${x - 9} ${y - 4}l19 8`, 'none', 3, '#E3C67C');
  const T0 = { apple: ['#D9482B', 11, 0], pear: ['#C9C24E', 10, 1], plum: ['#5B3568', 9, 2], apricot: ['#EE9A3A', 9, 0], peach: ['#F0906A', 11, 0] }[kind];
  if (T0) {
    add('M182 298Q190 260 184 214L206 214Q202 260 212 298Q197 306 182 298Z', '#9A7450'); add('M194 232Q176 210 152 196M198 228Q216 204 244 194', 'none', 8); add('M194 232Q176 210 152 196M198 228Q216 204 244 194', 'none', 4.6, '#9A7450');
    [[128, 168, 46, 0], [262, 168, 46, 1], [156, 116, 48, 1], [236, 114, 48, 0], [196, 82, 46, 1], [196, 150, 56, 0]].forEach(([x, y, r, k]) => { let d = ''; for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, b1 = (j + 1) / 9 * 6.283, m = (a + b1) / 2; d += (j ? '' : `M${r1(x + r * Math.cos(a))} ${r1(y + r * Math.sin(a))}`) + `Q${r1(x + r * 1.24 * Math.cos(m))} ${r1(y + r * 1.24 * Math.sin(m))} ${r1(x + r * Math.cos(b1))} ${r1(y + r * Math.sin(b1))}`; } add(d + 'Z', k ? '#5E9447' : '#6FA650', 2.2); });
    [[118, 160], [150, 196], [168, 112], [205, 76], [240, 116], [276, 172], [212, 148], [178, 158], [236, 196], [140, 126]].forEach(([x, y]) => { const r = T0[1]; if (T0[2] === 1) add(`M${x} ${y - r}C${x + r * .8} ${y - r} ${x + r * 1.5} ${y + r * 1.4} ${x} ${y + r * 1.4}C${x - r * 1.5} ${y + r * 1.4} ${x - r * .8} ${y - r} ${x} ${y - r}Z`, T0[0], 1.8); else add(circ(x, y, T0[2] === 2 ? r * .82 : r, r), T0[0], 1.8); add(`M${x} ${y - r}v-5`, 'none', 2.2); add(`M${r1(x - r * .45)} ${y - 1}q1 -4 4 -5`, 'none', 1.6, PAPER); });
  } else if (kind === 'strawberry') {
    for (const [a, l] of [[-1.25, 104], [1.25, 104], [-.8, 112], [.8, 112], [-.3, 118], [.35, 118]]) { const x = 195 + l * Math.sin(a), y = 296 - l * Math.cos(a); add(`M195 300Q${r1(195 + l * .6 * Math.sin(a))} ${r1(296 - l * .8 * Math.cos(a))} ${r1(x)} ${r1(y)}`, 'none', 5); add(`M195 300Q${r1(195 + l * .6 * Math.sin(a))} ${r1(296 - l * .8 * Math.cos(a))} ${r1(x)} ${r1(y)}`, 'none', 2.4, '#8DBB5A'); for (const t of [-1, 1, 0]) add(circ(x + t * 21, y - (t ? 2 : 17), 19, 17), t ? '#5E9447' : '#6FA650', 2); }
    for (const [x, y, r] of [[128, 262, 15], [252, 268, 16], [172, 296, 14], [222, 300, 14], [278, 244, 11]]) { add(`M${x - r} ${y - r * .4}Q${x} ${y - r * 1.2} ${x + r} ${y - r * .4}Q${x + r * .8} ${y + r * .9} ${x} ${y + r * 1.4}Q${x - r * .8} ${y + r * .9} ${x - r} ${y - r * .4}Z`, '#D9482B', 1.9); for (const [u, v] of [[-.4, .1], [.35, .15], [0, .6], [0, -.2]]) add(`M${r1(x + u * r)} ${r1(y + v * r)}v2`, 'none', 1.8, '#F7DB79'); add(`M${x - 8} ${y - r * .9}l8 6l8 -6l-8 -4Z`, '#5E9447', 1.5); }
  } else if (['raspberry', 'blackberry', 'blueberry', 'currant'].includes(kind)) {
    const col = { raspberry: '#D8345A', blackberry: '#3A2A4A', blueberry: '#4A63A8', currant: '#D9482B' }[kind], cane = kind === 'raspberry' || kind === 'blackberry';
    const sticks = cane ? [[-88, 96], [-46, 62], [2, 48], [50, 66], [94, 100]] : [[-92, 150], [-54, 104], [0, 86], [54, 104], [92, 150]];
    sticks.forEach(([dx, ty]) => { const d = `M${195 + dx * .16} 302Q${195 + dx * .5} ${(302 + ty) / 2} ${195 + dx} ${ty}`; add(d, 'none', 6.5); add(d, 'none', 3.6, cane ? '#B07A4E' : '#9A7450'); });
    const pts = []; sticks.forEach(([dx, ty], k) => { for (let j = 1; j <= 5; j++) { const t = .22 + j * .155, x0 = 195 + dx * .16, xm = 195 + dx * .5, ym = (302 + ty) / 2; pts.push([(1 - t) ** 2 * x0 + 2 * t * (1 - t) * xm + t * t * (195 + dx), (1 - t) ** 2 * 302 + 2 * t * (1 - t) * ym + t * t * ty, j + k]); } });
    pts.forEach(([x, y, k]) => { const s = k % 2 ? 1 : -1, r = cane ? 17 : 14; for (const o of [-1, 1]) add(`M${r1(x)} ${r1(y)}q${o * r} ${-r * 1.3} ${o * r * 1.9} ${s * -3}q${-o * r * .7} ${r} ${-o * r * 1.9} ${s * 3}Z`, k % 3 ? '#5E9447' : '#3F7536', 1.7); });
    pts.filter((_, k) => k % 2 === 0).forEach(([x, y]) => { const q = cane ? [[0, 0], [-6, 4], [6, 4], [-3, 10], [4, 10]] : kind === 'currant' ? [[0, 0], [5, 8], [-4, 9], [3, 17], [0, 25]] : [[-8, 4], [7, 3], [0, 12]], r = cane ? 5 : kind === 'currant' ? 5 : 8; q.forEach(([a, b]) => add(circ(x + a, y + 8 + b, r), col, 1.6)); add(circ(x + q[0][0] - 1.5, y + 6 + q[0][1], 1.2), PAPER, .1, PAPER); });
  } else if (kind === 'pig') {
    add('M294 214q20 -10 12 -24q-14 -4 -10 9q6 8 18 -1', 'none', 5); for (const x of [142, 170, 238, 266]) { add(`M${x - 10} 246L${x - 8} 306h17L${x + 11} 246Z`, x === 170 || x === 238 ? '#D98A8E' : '#EDA9A8', 2.2); add(`M${x - 8} 297h17v9h-17Z`, '#7A5A58', 1.8); }
    add('M118 206C122 158 170 150 214 152C268 152 300 176 298 218C296 260 256 272 208 270C158 272 116 252 118 206Z', '#EDA9A8', 2.4); add('M214 168q26 -4 34 14q2 22 -20 24q-22 0 -20 -18q0 -14 6 -20Z', '#D98A8E', 1.4); add(circ(116, 204, 42, 40), '#F2B7B4', 2.4); add('M98 172L78 146Q104 144 118 164ZM132 168L142 138Q160 154 152 180Z', '#D98A8E', 2.2); add(circ(84, 216, 21, 17), '#E0908F', 2.2); add('M78 212v7M90 212v7', 'none', 4.2); add(circ(108, 192, 3.4), INK, 1); add('M94 236q12 8 24 1', 'none', 2);
  } else if (kind === 'hen') {
    add('M178 268L170 316M170 316l-14 6M170 316l2 8M170 316l14 5M212 268L212 318M212 318l-14 5M212 318l2 8M212 318l14 4', 'none', 6.5); add('M178 268L170 316M170 316l-14 6M170 316l2 8M170 316l14 5M212 268L212 318M212 318l-14 5M212 318l2 8M212 318l14 4', 'none', 3, '#F2B33D');
    add('M246 196Q286 150 300 130Q316 156 300 180Q322 172 324 190Q306 236 256 246Z', '#8A4A2A', 2.4); add('M128 128C152 120 162 150 170 176C196 194 226 190 262 188C276 236 244 280 194 278C140 276 112 236 116 176C114 156 116 134 128 128Z', '#C9783E', 2.4); add('M168 208Q214 192 246 210Q232 250 190 248Q168 240 168 208Z', '#A85C2C', 2); add('M182 222q18 6 36 -2M190 236q16 4 30 -4', 'none', 1.6); add('M118 130Q112 108 124 112Q126 96 138 108Q150 100 148 122Q152 130 142 134Z', '#D9482B', 2.2); add('M112 146L88 156L114 162Z', '#F2B33D', 2.2); add('M114 162q-6 20 6 22q10 -6 4 -22Z', '#D9482B', 2); add(circ(130, 146, 3.6), INK, 1);
  }
  return ART[kind] = svgSrc(pth(out), '30 30 330 374');
};
// ---- Fruit trees through a year (day 0 is December 1), and animals growing up ----
const { TREE, ANI, treeScene, aniScene, age, KIT } = (() => {
const lerp = (a, b, t) => a + (b - a) * t;
const between = (c, day) => { let i = 0; c.st.forEach((s, k) => { if (day >= s.a) i = k; }); const st = c.st[i], nx = c.st[i + 1] || c.last || st; const t = cl((day - st.a) / ((c.st[i + 1] ? nx.a : c.end) - st.a)); return { i, st, nx, t, v: (k) => lerp(st[k] || 0, nx[k] === undefined ? st[k] || 0 : nx[k], t) }; };
const block = (add, top, snow) => {
  add('M195 376L45 301L195 226L345 301Z', top); add('M195 376L45 301v30L195 406Z', '#6B4C36'); add('M195 376L345 301v30L195 406Z', '#5A3F2D');
  if (snow) add('M45 301v9q14 0 22 8q12 -3 20 11q16 0 24 13q16 -3 24 12q18 -2 26 14q18 -3 34 13q14 -12 30 -11q8 -14 26 -13q8 -14 26 -14q8 -14 24 -13q8 -12 22 -11q6 -10 22 -10V301L195 376Z', '#F4F6F8', 1.4);
};
const sunny = (add, f) => { add(circ(50, 52, 20), f || '#F2B33D'); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; add(`M${r1(50 + 27 * Math.cos(a))} ${r1(52 + 27 * Math.sin(a))}L${r1(50 + 35 * Math.cos(a))} ${r1(52 + 35 * Math.sin(a))}`); } };
// Labels sit in the corners: tr top right, bl and br below the block.
const SLOT = { tr: [376, 40, 'end'], bl: [14, 396, 'start'], br: [376, 396, 'end'] };
const tips = (list) => { const tip = []; const labels = list.map(([t, slot, x, y]) => { const [lx, ly, a] = SLOT[slot], sx = slot === 'tr' ? lx - t.length * 3.8 : slot === 'bl' ? lx + Math.min(60, t.length * 4) : lx - Math.min(60, t.length * 4), sy = slot === 'tr' ? ly + 7 : ly - 13, d = `M${r1(sx)} ${r1(sy)}L${r1(x)} ${r1(y)}`; tip.push({ d, f: 'none', s: PAPER, w: 4 }, { d, f: 'none', s: INK, w: 1.4 }, { d: circ(x, y, 3), f: INK, s: PAPER, w: 1 }); return { t, x: lx, y: ly, a }; }); return { tip, labels }; };

const PUFF = [[-67, 172, 44], [67, 172, 44], [-40, 122, 46], [40, 120, 46], [1, 90, 44], [1, 156, 54]];
function treeScene(c, day, bad) {
  const { i, st, t, v } = between(c, day), b = bad ? st.b : '', F = c.f, sky = [], out = [];
  const add = (d, f, w, s) => out.push({ d, f: f || 'none', s: s || INK, w: w || 1.8 }), snow = i === 0;
  sunny((d, f) => sky.push({ d, f: f || 'none', s: INK, w: 1.6 }), snow ? '#EADFC2' : '');
  block(add, snow ? '#F4F6F8' : st.k === 'fall' ? '#B9BF85' : '#A9C58B', snow);
  const px = (x) => 195 + x * F.wx, py = (y) => 296 - (296 - y) * F.hy, early = seed(F.kind), K = st.k,
    leaf = K === 'bud' ? (early ? cl((t - .6) / .4) * .3 : 0) : K === 'bloom' ? (early ? lerp(.3, .62, t) : cl((t - .6) / .4) * .62) : v('leaf'),
    bloom = K === 'bud' ? cl((t - .85) / .15) * .35 : K === 'bloom' ? (t < .25 ? lerp(.35, 1, t * 4) : t < .7 ? 1 : lerp(1, .06, (t - .7) / .3)) : 0,
    fruit = K === 'bloom' ? 0 : K === 'pick' ? 1 : v('fruit'), picked = K === 'pick' ? Math.max(0, t - .45) / .55 * 9 : 0, ripe = K === 'grow' ? cl((t - .6) / .4) * .7 : K === 'pick' ? cl(.7 + t) : v('ripe'), turn = K === 'pick' ? cl((t - .6) / .4) * .3 : K === 'fall' ? lerp(.3, 1, cl(t * 2.2)) : 0;
  if (!snow) for (const [x, y] of [[100, 300], [140, 328], [258, 326], [298, 298], [122, 276], [270, 274], [218, 350]]) add(`M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l4 -7`, 'none', 1.5, '#4F7A3E');
  // Trunk and branches
  const BR = '#9A7450', limbs = [[-67, 172, 196, 236], [67, 172, 194, 232], [-40, 122, 194, 214], [40, 120, 196, 212], [1, 84, 195, 200]], lim = (w, s) => limbs.forEach(([x, y, x0, y0], k) => add(`M${x0} ${r1(py(y0))}Q${r1(195 + (px(x) - 195) * .35)} ${r1(py(lerp(y0, y, .55)))} ${r1(px(x))} ${r1(py(y))}`, 'none', w - (k > 1 ? 1.4 : 0), s));
  const twig = []; [[-67, 172], [67, 172], [-40, 122], [40, 120], [1, 84]].forEach(([x, y], k) => { for (const a of [-2.5, -1.9, -1.25, -.65]) { const q = (k % 2 ? 1 : -1) * .12 + a, x0 = lerp(195, px(x), .72 + (a + 2.5) * .12), y0 = py(lerp(212, y, .72 + (a + 2.5) * .12)), l = 40; twig.push([x0, y0, x0 + l * Math.cos(q) * F.wx, y0 + l * Math.sin(q)]); } });
  twig.forEach(([x0, y0, x1, y1]) => { const d = `M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}`; add(d, 'none', 4); });
  lim(8.5); add(`M181 304Q190 262 186 ${r1(py(214))}L204 ${r1(py(214))}Q200 262 211 304Q196 312 181 304Z`, BR, 2.2); lim(5, BR);
  twig.forEach(([x0, y0, x1, y1]) => add(`M${r1(x0)} ${r1(y0)}L${r1(x1)} ${r1(y1)}`, 'none', 1.8, BR));
  // Buds on the twigs
  const bud = v('bud'); if (bud > .05) twig.forEach(([x0, y0, x1, y1]) => [.55, .8, 1].forEach((q) => add(circ(lerp(x0, x1, q), lerp(y0, y1, q), 1.6 + 2.4 * bud, 1.9 + 3 * bud), b === 'frost' ? '#5A4636' : mix('#8A5A3A', F.bud, bud), 1.1)));
  // Leaves
  const green = [F.g1, F.g2], gone = [F.t1, F.t2], pts = [];
  PUFF.forEach(([x, y, r0], k) => { for (let j = 0; j < 7; j++) { const a = j * 2.4 + k, q = r0 * (.25 + .65 * ((j * 37 + k * 13) % 10) / 10); pts.push([px(x) + q * Math.cos(a), py(y) + q * Math.sin(a) * .95, j + k * 7]); } });
  if (leaf > .04) [0, 1, 2, 3, 4, 5].forEach((k) => { const [x0, y0, r0] = PUFF[k], x = px(x0), y = py(y0), r = r0 * (.42 + .58 * leaf) * (b === 'dry' ? .88 : 1); let d = ''; for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, e = (j + 1) / 9 * 6.283, m = (a + e) / 2; d += (j ? '' : `M${r1(x + r * Math.cos(a))} ${r1(y + r * Math.sin(a))}`) + `Q${r1(x + r * 1.24 * Math.cos(m))} ${r1(y + r * 1.24 * Math.sin(m))} ${r1(x + r * Math.cos(e))} ${r1(y + r * Math.sin(e))}`; } let f = mix(green[k % 2], gone[k % 2], turn); if (b === 'dry') f = mix(f, '#C9B45A', .55); if (leaf < .7) f = mix('#A9CC6A', f, leaf / .7); add(d + 'Z', f, 1.8); });
  // Blossom
  const fl = (x, y, r) => { const col = b === 'frost' ? '#D9C3A2' : F.petal; let d = ''; for (let p = 0; p < 5; p++) { const a = p * 1.2566 - 1.57; d += circ(x + r * .8 * Math.cos(a), y + r * .8 * Math.sin(a), r * .68); } add(d, col, 1); add(circ(x, y, r * .5), b === 'frost' ? '#3A2B22' : F.eye, .8); };
  if (bloom > .05) { const tw = twig.map(([, , x, y], k) => [x, y, k]).concat(twig.filter((_, k) => k % 2).map(([a, e, x, y], k) => [(a + x) / 2, (e + y) / 2, k + 20])), all = leaf > .3 ? pts.filter((p) => p[2] % 7 < 5) : tw.concat(pts.filter((p) => p[2] % 7 < 4)); all.filter((_, k) => (k * 7 % 10) / 10 < bloom).forEach(([x, y], k) => fl(x, y, 6.4 + k % 3 * .8)); }
  // Fruit
  const spots = [[-77, 164], [-45, 196], [-27, 112], [10, 76], [45, 116], [81, 172], [17, 148], [-17, 158], [41, 196], [-55, 126]], an = { canopy: [px(48), py(110)], tip: [twig[7][2], twig[7][3]], trunk: [200, 282], ground: [262, 318], leafg: [250, 322] };
  const one = (x, y, r, f) => { if (F.kind === 'pear') add(`M${r1(x)} ${r1(y - r)}C${r1(x + r * .8)} ${r1(y - r)} ${r1(x + r * 1.5)} ${r1(y + r * 1.4)} ${r1(x)} ${r1(y + r * 1.4)}C${r1(x - r * 1.5)} ${r1(y + r * 1.4)} ${r1(x - r * .8)} ${r1(y - r)} ${r1(x)} ${r1(y - r)}Z`, f, 1.5); else add(circ(x, y, F.kind === 'plum' ? r * .82 : r, r), f, 1.5); add(`M${r1(x)} ${r1(y - r)}v${r1(-r * .45)}`, 'none', 1.8); if (r > 5) add(`M${r1(x - r * .45)} ${r1(y - 1)}q1 -4 4 -5`, 'none', 1.3, PAPER); };
  const fc = mix(F.raw, F.col, ripe), R = (F.r + 1.5) * (.3 + .7 * fruit);
  if (fruit > .04) {
    spots.forEach(([x, y], k) => { const X0 = px(x), Y0 = py(y); if (k !== 4 && (k * 7) % 10 < picked && !b) return; if (b === 'drop' && k % 3) return; if (b === 'crowd') { one(X0 - R * .95, Y0 + 2, R * .85, fc); one(X0 + R * .95, Y0 + 1, R * .85, fc); one(X0, Y0 + R * 1.1, R * .85, fc); } else { one(X0, Y0, R, fc); if (st.k === 'set' && k % 2) one(X0 + R * 1.8, Y0 + 2, R * .9, fc); }
      if (b === 'worm' && k % 2 === 0) { add(circ(X0 + R * .2, Y0 + R * .2, R * .32), '#4A3022', 1.2); add(circ(X0 + R * .5, Y0 + R * .75, R * .2) + circ(X0 + R * .1, Y0 + R * .85, R * .18), '#A8693A', .8); }
      if (b === 'peck' && k % 2 === 0) add(`M${r1(X0 - R * .6)} ${r1(Y0 - R * .3)}l${r1(R * .7)} ${r1(-R * .3)}l${r1(R * .4)} ${r1(R * .5)}l${r1(-R * .4)} ${r1(R * .6)}l${r1(-R * .6)} ${r1(-R * .2)}Z`, '#8A4A22', 1.2);
      if (b === 'soft' && k % 2 === 0) add(circ(X0 + R * .15, Y0 + R * .2, R * .55, R * .45), mix(fc, '#5A3420', .55), .9, '#7A4A2A'); });
    an.fruit = [px(45), py(116)];
  }
  if (b === 'drop') [[110, 312], [146, 334], [170, 346], [232, 340], [262, 318], [284, 304], [128, 292]].forEach(([x, y]) => one(x, y, F.r * .85, mix(fc, '#7A4A2A', .25)));
  if (b === 'mummy') { spots.filter((_, k) => k % 3 === 0).forEach(([x, y]) => { add(circ(px(x), py(y), F.r * .62, F.r * .55), '#4A342A', 1.4); add(`M${r1(px(x) - 3)} ${r1(py(y) - 2)}l5 4M${r1(px(x) + 2)} ${r1(py(y) - 3)}l-3 6`, 'none', 1, '#8A6A55'); }); [[150, 330], [256, 322], [228, 344]].forEach(([x, y]) => add(circ(x, y, F.r * .6, F.r * .5), '#4A342A', 1.4)); an.fruit = [px(10), py(76)]; }
  if (b === 'black' || b === 'wilt') { twig.filter((_, k) => k % 5 === 2).forEach(([, , x, y], k) => { const f = b === 'black' ? '#2E241F' : '#A8803F', q = k % 2 ? 1 : -1; add(`M${r1(x)} ${r1(y + 14)}Q${r1(x)} ${r1(y - 16)} ${r1(x + 13 * q)} ${r1(y - 8)}`, 'none', 3.4, f); for (const [u, w] of [[-7, 2], [6, -2], [12 * q, 0]]) add(`M${r1(x + u)} ${r1(y + w - 6)}q8 8 ${u > 0 ? 3 : -3} 19q-8 -8 ${u > 0 ? -3 : 3} -19Z`, f, 1); an.tip = [x, y - 2]; }); }
  if (b === 'aphid') { pts.filter((p) => p[2] % 3 === 0).forEach(([x, y]) => { add(`M${r1(x - 8)} ${r1(y)}q8 -11 16 0q-8 5 -16 0Z`, '#B7CC62', 1.3); add(circ(x - 3, y, 1.5) + circ(x + 1, y - 2, 1.5) + circ(x + 5, y, 1.5), INK, .3); }); an.canopy = [pts[24][0], pts[24][1]]; }
  if (b === 'tent') { const x = px(-52), y = py(150); add(`M${r1(x - 26)} ${r1(y + 12)}L${r1(x)} ${r1(y - 26)}L${r1(x + 28)} ${r1(y + 6)}L${r1(x + 4)} ${r1(y + 26)}Z`, '#F1EEE6', 1.6); add(`M${r1(x - 26)} ${r1(y + 12)}L${r1(x + 28)} ${r1(y + 6)}M${r1(x)} ${r1(y - 26)}L${r1(x + 4)} ${r1(y + 26)}M${r1(x - 12)} ${r1(y - 8)}L${r1(x + 16)} ${r1(y + 17)}`, 'none', .9, '#A9A49A'); add(`M${r1(x - 10)} ${r1(y + 6)}q5 -6 9 0t9 0M${r1(x + 2)} ${r1(y - 8)}q4 -5 7 0t7 0`, 'none', 3, '#3A2B22'); an.canopy = [x, y - 14]; }
  if (b === 'gnaw') { add('M183 292Q186 280 187 270L202 268Q202 282 207 294Q196 300 183 292Z', '#F0DDB4', 1.6); add('M188 278h4M194 284h5M190 290h5M196 274h4', 'none', 1.3, '#A8803F'); add('M226 312q4 -12 18 -10q12 2 12 10q-14 5 -30 0ZM256 310q12 2 16 -5', '#8A6A55', 1.6); add(circ(231, 308, 1.2), INK, .5); an.trunk = [197, 278]; }
  if (b === 'gum') { add('M187 284q-6 8 0 13q7 1 6 -8q-1 -8 -6 -5ZM203 278q7 8 3 14q-7 2 -7 -6q0 -7 4 -8Z', '#E8A13A', 1.5); add(circ(195, 298, 3.4), '#E8A13A', 1.3); an.trunk = [204, 286]; }
  if (b === 'sucker') { for (const [x, y] of [[184, -1], [176, -1.6], [208, 1], [216, 1.5]]) { add(`M${x} 304Q${x + y * 8} 280 ${x + y * 10} 256`, 'none', 3.4, '#6FA650'); for (const q of [288, 274, 262]) add(`M${x + y * 7} ${q}q7 -7 12 -2q-4 7 -12 2Z`, '#8DBB5A', 1); } an.trunk = [222, 270]; }
  if (st.k === 'fall') { const n = Math.round(16 * t); [[104, 304], [130, 322], [158, 338], [182, 352], [214, 344], [238, 330], [262, 318], [288, 302], [120, 290], [276, 286], [150, 300], [236, 304], [170, 322], [222, 322], [92, 296], [300, 294]].slice(0, n).forEach(([x, y], k) => add(`M${x - 6} ${y}q6 -7 12 0q-6 6 -12 0Z`, k % 2 ? F.t1 : F.t2, 1.1)); }
  const words = (b ? [[st.p, st.at || 'canopy']] : st.l).map(([w, key]) => { const [x, y] = an[key] || an.canopy; return [w, ['trunk', 'ground', 'leafg'].includes(key) ? 'br' : 'tr', x, y]; });
  return { i, st, sky, shapes: out, ...tips(words), zoom: '' };
}

// One outline with a baby and a grown set of numbers, so the animal changes shape as it grows.
const morph = (a, b, t) => { const n = b.match(/-?[\d.]+/g).map(Number); let k = 0; return a.replace(/-?[\d.]+/g, (x) => r1(lerp(Number(x), n[k++], t))); };
const place = (x, y, s, flip) => (d) => { let k = 0; return d.replace(/([A-Z])([^A-Z]*)/g, (m, c, r) => c === 'Z' ? 'Z' : (k = 0, c + r.trim().split(/[ ,]+/).map((n) => { const e = k++ % 2; return r1(e ? y + (Number(n) - 318) * s : x + (Number(n) - 195) * s * (flip ? -1 : 1)); }).join(' '))); };
const ring = (x, y, r, q) => { q = q || r; const a = r * .552, e = q * .552; return `M${x - r} ${y} C${x - r} ${y - e} ${x - a} ${y - q} ${x} ${y - q} C${x + a} ${y - q} ${x + r} ${y - e} ${x + r} ${y} C${x + r} ${y + e} ${x + a} ${y + q} ${x} ${y + q} C${x - a} ${y + q} ${x - r} ${y + e} ${x - r} ${y} Z`; };
function bird(add, X0, Y0, s, m, o, flip) {
  const p = place(X0, Y0, s, flip), q = (d, f, w, c) => add(p(d), f, w, c), mo = (a, b) => morph(a, b, m), fluff = mix('#F6D265', '#C9783E', cl(m * 1.5 - .1)), wing = mix('#E3B545', '#A85C2C', cl(m * 1.6)), pale = o.pale ? .35 : 0, y1 = o.droop ? 14 : 0;
  for (const [w, c] of [[5.5 * Math.max(.62, s), INK], [2.6 * Math.max(.62, s), '#F2B33D']]) q(mo('M178 268 L176 316 M176 316 L164 321 M176 316 L178 323 M176 316 L188 320 M210 268 L210 318 M210 318 L198 323 M210 318 L212 325 M210 318 L222 321', 'M178 268 L170 316 M170 316 L156 322 M170 316 L172 324 M170 316 L184 321 M212 268 L212 318 M212 318 L198 323 M212 318 L214 326 M212 318 L226 322'), 'none', w, c);
  if (m > .12) q(mo('M232 206 C238 196 242 190 246 188 C248 194 246 200 244 206 C250 204 252 208 250 212 C246 222 240 230 232 232 Z', 'M246 196 C262 166 286 150 300 130 C312 146 312 166 300 180 C316 172 326 178 324 190 C308 226 282 242 256 246 Z'), '#8A4A2A', 2);
  q(mo('M140 150 C180 146 184 178 186 194 C206 190 234 194 246 208 C256 246 234 281 190 281 C142 281 116 252 118 206 C106 182 112 152 140 150 Z', 'M128 128 C152 120 162 150 170 176 C196 194 226 190 262 188 C276 236 244 280 194 278 C140 276 112 236 116 176 C114 156 116 134 128 128 Z'), mix(fluff, '#E8DCC8', pale), 2.2);
  q(mo('M180 218 C200 208 220 212 228 220 C222 240 206 244 194 242 C182 238 178 228 180 218 Z', 'M168 208 C196 196 226 198 246 210 C238 238 214 250 190 248 C170 240 166 224 168 208 Z'), mix(wing, '#D9C7A8', pale), 1.8);
  const cb = cl((m - .35) / .65) * (o.pale ? .55 : 1);
  if (cb > .05) { const c = o.pale ? '#C98A7A' : '#D9482B', h = (n) => 130 - (130 - n) * cb; q(`M118 130 C114 ${h(116)} 118 ${h(108)} 124 ${h(112)} C126 ${h(98)} 134 ${h(100)} 138 ${h(108)} C146 ${h(102)} 150 ${h(110)} 148 ${h(122)} C150 128 146 132 142 134 Z`, c, 1.8); q(`M114 162 C${r1(114 - 6 * cb)} ${r1(162 + 18 * cb)} ${r1(118 - 2 * cb)} ${r1(164 + 22 * cb)} ${r1(120)} ${r1(163 + 20 * cb)} C${r1(122 + 6 * cb)} ${r1(162 + 16 * cb)} 124 170 124 162 Z`, c, 1.6); }
  q(mo('M114 180 L100 187 L115 192 Z', 'M112 146 L88 156 L114 162 Z'), '#F2B33D', 1.8);
  if (o.droop) q(mo('M124 180 L136 180', 'M125 147 L136 147'), 'none', 2.4); else q(ring(lerp(132, 130, m), lerp(178, 146, m), lerp(5, 3.6, m)), INK, .5);
  if (m > .1 && m < .55) for (const [x, y] of [[150, 236], [166, 258], [206, 260], [226, 236], [152, 206]]) q(`M${x} ${y} L${x + 8} ${y + 6} M${x + 8} ${y - 3} L${x + 15} ${y + 3}`, 'none', 1.5, '#8A4A2A');
  if (o.ruffle) for (const [x, y] of [[126, 220], [140, 262], [250, 226], [232, 264], [190, 280]]) q(`M${x} ${y} L${x + (x < 190 ? -11 : 11)} ${y + 8} M${x + 2} ${y - 10} L${x + (x < 190 ? -10 : 12)} ${y - 5}`, 'none', 2);
  if (o.bare) { q('M216 196 C232 190 252 190 258 200 C260 220 244 228 230 222 C218 216 212 206 216 196 Z', '#E9A79A', 1.7); q('M228 204 L234 208 M242 200 L246 206 M236 214 L242 213', 'none', 1.8, '#A8341B'); }
  if (o.paste) q('M226 256 C238 250 248 256 246 266 C242 278 228 276 224 268 Z', '#F4F1E4', 1.5);
  return (x, y) => { const g = p(`M${x} ${y}`).slice(1).split(' ').map(Number); return g; };
}
function hog(add, X0, Y0, s, m, o, flip) {
  const p = place(X0, Y0, s, flip), q = (d, f, w, c) => add(p(d), f, w, c), mo = (a, b) => morph(a, b, m), base = o.red ? '#E5745F' : o.pale ? '#E9D3CC' : '#EDA9A8', dark = o.red ? '#C9513E' : o.pale ? '#CDB1AA' : '#D98A8E', th = o.thin ? 13 : 0;
  if (!o.lie) { q('M294 214 C308 206 312 196 306 190 C296 188 294 196 300 200 C308 202 314 196 316 192', 'none', 4.4 * Math.max(.6, s)); q('M294 214 C308 206 312 196 306 190 C296 188 294 196 300 200 C308 202 314 196 316 192', 'none', 1.8, dark); }
  if (!o.lie) for (const x of [142, 170, 238, 266]) { q(`M${x - 10} 246 L${x - 8} 314 L${x + 9} 314 L${x + 11} 246 Z`, x === 170 || x === 238 ? dark : base, 2); q(`M${x - 8} 306 L${x + 9} 306 L${x + 9} 315 L${x - 8} 315 Z`, '#7A5A58', 1.6); }
  const dy = o.lie ? 44 : 0, dn = (d) => dy ? d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (z, x, y) => x + ' ' + r1(Number(y) + dy)) : d;
  q(dn(mo(`M122 214 C124 178 160 170 212 ${172 + th} C262 ${172 + th} 292 188 292 222 C288 252 254 ${262 - th} 208 ${262 - th} C160 ${264 - th} 124 250 122 214 Z`, `M118 206 C122 158 170 148 214 ${148 + th} C272 ${148 + th} 302 174 300 218 C298 264 258 ${280 - th} 208 ${278 - th} C156 ${280 - th} 114 254 118 206 Z`)), base, 2.3);
  if (o.thin) q('M206 188 C210 206 210 224 206 240 M224 188 C228 206 228 224 224 240 M242 190 C246 206 246 222 242 236', 'none', 1.8, dark);
  if (o.spot !== 0) q(dn('M214 168 C234 162 248 170 248 182 C250 196 240 206 228 206 C214 206 208 198 208 188 C208 178 210 172 214 168 Z'), dark, 1.2);
  q(dn(mo(ring(112, 206, 47, 45), ring(114, 206, 42, 40))), o.red ? '#E98472' : o.pale ? '#EFDCD6' : '#F2B7B4', 2.3);
  q(dn(mo('M88 176 L70 152 C86 146 104 152 112 166 Z M126 166 L138 142 C152 152 154 168 148 178 Z', 'M96 174 L76 146 C94 142 110 150 118 166 Z M130 168 L142 138 C158 152 160 168 152 180 Z')), dark, 2);
  q(dn(mo(ring(84, 220, 18, 14), ring(80, 218, 21, 17))), '#E0908F', 2); q(dn('M75 215 L75 222 M87 215 L87 222'), 'none', 3.6 * Math.max(.6, s));
  if (o.droop) q(dn('M100 194 L112 195'), 'none', 2.4); else q(dn(ring(106, 194, lerp(4.6, 3.4, m))), INK, .5);
  if (o.itch) for (const [x, y] of [[180, 176], [196, 186], [258, 190], [270, 206], [176, 200], [262, 228]]) q(ring(x, y, 3.4), '#B5402E', .9);
  return (x, y) => p(`M${x} ${y + (o.lie && y < 280 ? dy : 0)}`).slice(1).split(' ').map(Number);
}
function aniScene(c, day, bad) {
  const { i, st, t, v } = between(c, day), b = bad ? st.b : '', g = v('g'), m = v('m'), sky = [], out = [], an = {}, hen = c.id === 'hen';
  const add = (d, f, w, s) => out.push({ d, f: f || 'none', s: s || INK, w: w || 1.8 }), S = (d, f, w, s) => sky.push({ d, f: f || 'none', s: s || INK, w: w || 1.6 });
  const lamp = st.lamp; if (!lamp) sunny(S);
  block(add, lamp ? '#E8CF97' : i === 5 && !hen ? '#B9BF85' : '#A9C58B');
  if (lamp) {
    [[96, 296], [128, 316], [160, 338], [214, 352], [246, 330], [290, 306], [262, 286], [130, 278], [196, 252], [228, 268], [160, 262]].forEach(([x, y], k) => add(`M${x - 8} ${y + (k % 2 ? 3 : -3)}l16 ${k % 2 ? -6 : 6}`, 'none', 1.7, '#B98D45'));
    if (b !== 'cold') S('M170 84L112 250H278L220 84Z', '#FBE7A6', .1, '#FBE7A6'); S('M195 14v34M168 84q2 -36 27 -36t27 36Z', '#D9482B', 2); S('M182 84q13 14 26 0Z', b === 'cold' ? '#8D8F98' : '#F2B33D', 1.6); an.lamp = [214, 66];
  } else for (const [x, y] of [[92, 300], [126, 322], [262, 326], [304, 298], [118, 276], [276, 274], [222, 352]]) add(`M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l4 -7`, 'none', 1.5, '#4F7A3E');
  const water = (x, y) => { add(circ(x, y, 19, 8), '#D9482B', 1.8); add(`M${x - 12} ${y - 2}v-24q12 -9 24 0v24q-12 6 -24 0Z`, '#CFE0E6', 1.8); an.water = [x, y - 16]; };
  const trough = (x, y, empty) => { add(`M${x - 34} ${y - 8}L${x + 14} ${y + 16}L${x + 34} ${y + 6}L${x - 14} ${y - 18}Z`, empty ? '#5A5D6B' : '#C99A54', 1.8); add(`M${x - 34} ${y - 8}v11L${x + 14} ${y + 28}v-12ZM${x + 14} ${y + 16}v12L${x + 34} ${y + 17}v-11Z`, '#9AA0AC', 1.8); an.feed = [x, y]; };
  if (hen) {
    const nest = () => { add('M250 236L306 264v34L250 270Z', '#C99A54', 2); add('M250 236L278 222L334 250L306 264Z', '#DDB576', 2); add('M306 264L334 250v34L306 298Z', '#A87C3E', 2); add('M258 250L298 270v20L258 270Z', '#5A3F2D', 1.6); add('M260 268l38 19M262 264l8 7M274 270l8 7M288 277l6 7', 'none', 1.8, '#E3C67C'); an.nest = [290, 246]; };
    const o = { droop: b === 'cocci' || b === 'sick', ruffle: b === 'cocci' || b === 'mites', bare: b === 'peck', paste: b === 'paste', pale: b === 'cocci' || st.k === 'molt' };
    if (st.nest) nest();
    if (lamp) {
      const P = b === 'cold' ? [[176, 296, 0], [216, 298, 1], [196, 316, 0]] : [[136, 302, 0], [252, 300, 1], [190, 340, 0]]; water(b === 'cold' ? 298 : 194, b === 'cold' ? 296 : 284);
      P.forEach(([x, y, f], k) => { const at = bird(add, x, y, g, m, { ...o, paste: o.paste && k === 2 }, f); if (k === (i === 0 && b === 'cold' ? 0 : 2)) { an.body = at(200, 220); an.vent = at(238, 264); an.head = at(136, 170); an.wing = at(214, 224); } });
    } else {
      if (i === 2 || i === 3) bird(add, 276, 288, g * .8, m, {}, 1); if (i === 2) water(96, 306);
      const at = bird(add, st.nest ? 168 : 182, 340, g, m, o); an.body = at(200, 240); an.head = at(134, 128); an.wing = at(210, 222); an.vent = at(240, 204); an.comb = at(134, 112);
      if (st.k === 'lay') { [[254, 326], [274, 316], [272, 338]].forEach(([x, y], k) => { if (b === 'shell' && k === 2) { add(`M${x - 13} ${y}q3 -9 13 -7q12 1 12 8q-2 6 -13 6q-12 0 -12 -7Z`, '#F1E6CF', 1.5); add(circ(x + 1, y, 5, 3.6), '#F2B33D', 1); } else add(circ(x, y, 8, 10), k === 1 ? '#D9A877' : '#EBC9A0', 1.6); }); an.egg = [274, 336]; }
      if (st.k === 'molt') { [[104, 306], [132, 330], [244, 334], [286, 312], [228, 352], [118, 286], [264, 350]].forEach(([x, y], k) => add(`M${x - 8} ${y + 4}q4 -11 16 -9q-3 11 -16 9ZM${x - 10} ${y + 6}l10 -6`, k % 2 ? '#C9783E' : '#E3B07A', 1.1)); an.plume = [244, 332]; }
      if (b === 'mites') { [[176, 262], [188, 250], [162, 246], [180, 238], [200, 262]].forEach(([x, y]) => add(circ(x, y, 1.9), '#8A1F12', .5)); an.body = [180, 248]; }
    }
    if (b === 'cocci') { add(circ(i > 1 ? 250 : 236, 342, 11, 5), '#7A4A2A', 1.3); add(circ(i > 1 ? 253 : 239, 341, 4, 2), '#B5301C', .6); }
  } else {
    const o = { droop: b === 'cold' || b === 'heat' || b === 'worms', pale: b === 'cold', thin: b === 'worms', red: b === 'burn' || b === 'heat', itch: b === 'mange', lie: b === 'heat' };
    if (i >= 3) { add(circ(272, 316, 38, 15), '#7A5A3F', 1.8); add('M250 314q10 -5 20 0M276 320q10 -5 18 0', 'none', 1.5, '#4F3826'); an.mud = [288, 314]; }
    if (i >= 2) trough(100, 306, b === 'fat');
    if (i <= 2) {
      const P = b === 'cold' ? [[174, 300, 0], [222, 302, 1], [196, 330, 0]] : i === 2 ? [[250, 304, 1], [188, 346, 0]] : [[134, 304, 0], [256, 300, 1], [192, 344, 0]];
      P.forEach(([x, y, f], k) => { const at = hog(add, x, y, g, m, { ...o, spot: k % 2 }, f); if (k === P.length - 1) { an.body = at(230, 190); an.head = at(118, 190); an.rear = at(296, 230); } });
      if (b === 'scour') { add(circ(240, 346, 17, 7), '#B58A3A', 1.4); add(circ(262, 336, 8, 4), '#B58A3A', 1.2); an.rear = [244, 344]; }
      if (b === 'bite') { add(circ(an.rear[0] + 3, an.rear[1] - 12, 7.5), '#D9301C', 1.6); an.rear = [an.rear[0] + 3, an.rear[1] - 12]; }
    } else {
      const at = hog(add, 196, 338, g, m, o); an.body = at(222, 186); an.head = at(112, 188); an.rear = at(296, 230); an.belly = at(200, 262);
      if (b === 'heat') { const [x, y] = at(66, 214); add(`M${r1(x - 6)} ${r1(y - 8)}l-12 -4M${r1(x - 7)} ${r1(y)}h-13M${r1(x - 6)} ${r1(y + 8)}l-12 4`, 'none', 2); }
    }
  }
  const words = (b ? [[st.p, st.at || 'body']] : st.l).map(([w, key]) => { const [x, y] = an[key] || an.body; return [w, y > 292 ? (x < 195 ? 'bl' : 'br') : 'tr', x, y]; });
  if (words.length > 1 && words[0][1] === words[1][1]) words[1][1] = words[1][1] === 'tr' ? (words[1][2] < 195 ? 'bl' : 'br') : 'tr';
  return { i, st, sky, shapes: out, ...tips(words), zoom: '' };
}

// ---- What each stage says ----
const DZ = (mo, d) => Math.round((new Date(mo === 12 ? 2026 : 2027, mo - 1, d) - new Date(2026, 11, 1)) / 864e5);
const Z = (a, k, n, d, need, todo, b, p, sign, fix, at, l, o) => ({ a, k, n, d, need, todo, b, p, sign, fix, at, l, leaf: 0, bloom: 0, fruit: 0, ripe: 0, turn: 0, bud: 0, ...(o || {}) });
const VOLE = ['gnaw', 'Gnawed bark', 'Voles and mice chew the bark under the snow. A full ring can kill the tree.', 'Fit a 6 mm wire mesh guard, sunk 5 to 10 cm into the soil. Keep mulch off the trunk.', 'trunk'];
const BEAR = 'Clear fallen fruit every day. It draws bears.';
const FALL = [['Falling leaves', 'canopy'], ['Rake these up', 'leafg']];
const seed = (id) => ['apple', 'pear'].includes(id);
const mkTree = (id, f, w) => ({ id, end: 364, f, last: { leaf: 0, bloom: 0, fruit: 0, ripe: 0, turn: 1, bud: 0 }, src: w.src, st: [
  Z(0, 'rest', 'Winter rest', w.rest, ['Needs the cold', 'None', 'Resting', 'None'], w.restDo, ...VOLE, [['Resting buds', 'tip'], ['Guard the trunk', 'trunk']], { bud: .12 }),
  Z(w.bud, 'bud', 'Buds swell', w.budD, ['Swollen buds are hurt at about ' + w.budT, 'None until leaves open', 'Full sun', 'Compost as growth starts'], w.budDo, ...w.budP, [['Swelling buds', 'tip']], { bud: .3 }),
  Z(w.bloom, 'bloom', 'Blossom', w.bloomD, ['1 in 10 flowers dies at ' + w.bloomT, 'Start once leaves open', 'Full sun', 'None'], ['Watch the forecast each night.', 'Leave the bees alone to work.'], 'frost', 'Frosted flowers', 'The centre of the flower turns brown or black after a cold night.', 'Cover small trees overnight with a sheet that reaches the ground.', 'tip', [['Blossom', 'canopy']], { bud: 1, bloom: .35, leaf: seed(id) ? .3 : 0 }),
  Z(w.set, 'set', 'Small fruit', w.setD, ['Young fruit is hurt at about -2 °C', 'Deep soak every 2 to 3 weeks', 'Full sun', w.food], w.setDo, ...w.setP, [['Thin these', 'fruit']], { leaf: .62, fruit: .08 }),
  Z(w.grow, 'grow', 'Fruit fills out', w.growD, ['Loves summer heat', 'Deep soak every 2 to 3 weeks', 'Full sun', 'None'], w.growDo, ...w.growP, [['Filling fruit', 'fruit'], ['Keep trunk dry', 'trunk']], { leaf: 1, fruit: .4, ripe: 0 }),
  Z(w.pick, 'pick', 'Harvest', w.pickD, ['Pick in the cool of the day', 'Deep soak every 2 to 3 weeks', 'Full sun', 'None'], w.pickDo, ...w.pickP, [[w.pickL, 'fruit']], { leaf: 1, fruit: 1, ripe: .7 }),
  ...(w.after ? [Z(w.after, 'after', 'After harvest', 'The tree rests in leaf and stores food for next spring.', ['Warm days are fine', 'Ease off slowly toward fall', 'Full sun', 'None'], ['Clear any fruit left on the tree or the ground.', 'Check the base of the trunk for gum.'], 'dry', 'Thirsty tree', 'Leaves wilt, curl or turn yellow early in dry weather.', 'Give one long, deep soak, away from the trunk. Then let the soil dry a little.', 'canopy', [['Leaves store food', 'canopy'], ['Keep trunk dry', 'trunk']], { leaf: 1, ripe: 1 })] : []),
  Z(w.fall, 'fall', 'Leaves turn', w.fallD || 'The tree pulls its food back into the roots.', ['Cool nights are good', 'Ease off as leaves drop', 'Fading', 'None'], ['Rake up leaves and fallen fruit.', 'Fit trunk guards before snow.'], ...w.fallP, FALL, { leaf: 1, fruit: 0, ripe: 1, turn: .25 })
] });
const TS = {
  bloom: ['Tourism Kelowna, blossom and harvest dates', 'https://tourismkelowna.com/experiences/farms-orchards-markets/blossom-harvest-dates/'], frost: ['Michigan State University, frost damage chart', 'https://www.canr.msu.edu/uploads/396/36740/PictureTableofFruitFreezeDamageThresholds.pdf'],
  vole: ['University of Vermont Extension, winter tree care', 'https://www.uvm.edu/extension/mastergardener/news/winter-care-tips-backyard-apple-trees'], ripe: ['University of Illinois Extension, ripeness and storage', 'https://extension.illinois.edu/fruit-trees/fruit-harvesting-and-storage'],
  water: ['University of California, watering and care', 'https://ipm.ucanr.edu/home-and-landscape/cultural-tips-for-growing-apricot/'], bear: ['WildSafeBC, fruit trees and wildlife', 'https://wildsafebc.com/wp-content/uploads/2021/02/Fruit-Trees-and-Wildlife.pdf']
}, TSRC = Object.values(TS);
const CODL = ['worm', 'Codling moth', 'Holes in the fruit, filled with brown crumbs.', 'Pick off and crush or bury infested fruit. Change the cardboard trunk bands and destroy the old ones.', 'fruit'];
const FIRE = ['black', 'Fire blight', 'Shoots turn black, as if burnt.', 'Get it identified quickly. Local guidance is that the only cure is removing the tree.', 'tip'];
const BORER = ['gum', 'Peach tree borer', 'Gum oozes from the trunk near the soil.', 'Probe the tunnels with a wire. Fit a metal collar around the base.', 'trunk'];
const TWIG = ['wilt', 'Peach twig borer', 'New shoots wilt at the tips.', 'Cut out wilted shoots and destroy the larvae inside.', 'tip'];
const APH = ['aphid', 'Aphids', 'New leaves curl and feel sticky.', 'Knock them off with a strong spray of water. Band the trunk to stop ants.', 'canopy'];
const LATE = ['frost', 'Frosted buds', 'Buds are brown inside when you cut one open.', 'Leave the damaged ones. Hold off thinning until you see what sets.', 'tip'];
const MUM = ['mummy', 'Old fruit left behind', 'Shrivelled or wormy fruit hangs on or lies under the tree, and pests winter in it.', 'Take down and clear up every last one.', 'fruit'];
const DROP = ['drop', 'Fallen fruit', 'Fruit lies under the tree and brings wasps, worms and bears.', 'Pick more often and clear the ground every day.', 'ground'];
const PEAR_G = { g1: '#6FA650', g2: '#4F8A46', t1: '#E0A63A', t2: '#C9812F' };
const TREE = {
  apple: mkTree('apple', { kind: 'apple', wx: 1, hy: 1, r: 11, col: '#D9482B', raw: '#9CC25A', petal: '#FBE3E6', eye: '#F2C94C', bud: '#E58AA0', g1: '#6FA650', g2: '#5E9447', t1: '#E3B23C', t2: '#D08A35' }, { src: TSRC, bud: DZ(4, 5), bloom: DZ(5, 3), set: DZ(5, 28), grow: DZ(7, 1), pick: DZ(9, 1), fall: DZ(10, 25), budT: '-9 °C', bloomT: '-2 °C',
    rest: 'Bare and asleep. This is the main pruning season.', restDo: ['Prune from November to March, on a dry day.', 'Keep the middle open and the tree 3 to 3.7 m tall.'], budD: 'Silver tips turn green, then pink buds show.', budDo: ['Finish pruning.', 'Check for aphids before the leaves open.'], budP: LATE, bloomD: 'The last tree to flower, so it often misses the worst frosts.', setD: 'Petals drop and clusters of tiny apples form.', food: 'Compost if growth looks weak', setDo: ['Leave one apple in each cluster.', 'Bag fruit before it reaches 3 cm.', 'Wrap cardboard around the trunk for codling moth.'], setP: FIRE,
    growD: 'Apples swell all summer.', growDo: ['Check fruit every week for holes.', 'Prop up heavy branches.'], growP: CODL, pickD: 'Early kinds are ready in late August, late kinds in October.', pickDo: ['Lift and twist. A ripe apple comes away with its stem.', 'Look for the base turning from green to yellow-green.', BEAR], pickL: 'Ready to pick', pickP: DROP, fallP: MUM }),
  pear: mkTree('pear', { kind: 'pear', wx: .84, hy: 1.05, r: 10, col: '#D2C44C', raw: '#8DB552', petal: '#FFFFFF', eye: '#C95A6A', bud: '#E9E4C4', ...PEAR_G }, { src: TSRC, bud: DZ(3, 28), bloom: DZ(4, 24), set: DZ(5, 17), grow: DZ(6, 20), pick: DZ(8, 15), fall: DZ(10, 1), budT: '-9 °C', bloomT: '-2 °C',
    rest: 'Bare and asleep. This is the main pruning season.', restDo: ['Prune from November to March, on a dry day.', 'Shorten tall upright shoots so you can reach the fruit.'], budD: 'Bud scales part and white clusters show.', budDo: ['Finish pruning.', 'Check for aphids before the leaves open.'], budP: LATE, bloomD: 'White clusters open with the first leaves.', setD: 'Petals drop and small pears form in clusters.', food: 'Go light. Pears need half what apples do', setDo: ['Leave one pear in each cluster.', 'Bag fruit before it reaches 3 cm.', 'Wrap cardboard around the trunk for codling moth.'], setP: FIRE,
    growD: 'Pears stay hard and green while they fill.', growDo: ['Check fruit every week for holes.', 'Prop up heavy branches.'], growP: CODL, pickD: 'Pick them firm. Pears ripen best indoors.', pickDo: ['Pick when the stem parts easily from the branch.', 'Ripen indoors at 16 to 21 °C, somewhere dark.', BEAR], pickL: 'Pick while firm', pickP: DROP, fallP: MUM }),
  plum: mkTree('plum', { kind: 'plum', wx: .96, hy: .95, r: 9.5, col: '#5B3568', raw: '#9CBF62', petal: '#FFFFFF', eye: '#F2C94C', bud: '#EEF0DC', g1: '#5E9447', g2: '#4A8040', t1: '#D9A23A', t2: '#B96A35' }, { src: TSRC, bud: DZ(3, 26), bloom: DZ(4, 22), set: DZ(5, 15), grow: DZ(6, 25), pick: DZ(8, 28), fall: DZ(10, 1), budT: '-10 °C', bloomT: '-2 °C',
    rest: 'Bare and asleep. Leave the pruning until early spring.', restDo: ['Look for egg masses on twigs and remove them.', 'Check the trunk guard after snow.'], budD: 'Buds fatten and show white at the sides.', budDo: ['Prune now, before the buds open.', 'Cut out dead and crossing branches.'], budP: LATE, bloomD: 'White flowers open on bare branches.', setD: 'Petals drop and small green plums hang in bunches.', food: 'Compost only. Extra nitrogen brings aphids', setDo: ['Thin in June to 2.5 to 5 cm apart.', 'Check branch forks for silky nests.'], setP: ['tent', 'Tent caterpillars', 'Silky nests in the forks of the branches.', 'Pull the nests out by hand and drop them in soapy water.', 'canopy'],
    growD: 'Plums swell, then begin to colour.', growDo: ['Prop up heavy branches.', 'Look for curled, sticky leaves.'], growP: APH, pickD: 'Around Kelowna, mid-August to late September. Prune plums run later.', pickDo: ['Pick when almost fully coloured and a little soft at the tip.', 'Go over the tree several times.', BEAR], pickL: 'Coloured, a bit soft', pickP: DROP, fallP: BORER }),
  apricot: mkTree('apricot', { kind: 'apricot', wx: 1.03, hy: .93, r: 9.5, col: '#EE9A3A', raw: '#A6C763', petal: '#FCEBEC', eye: '#C9485A', bud: '#D9566A', g1: '#79AE55', g2: '#5E9447', t1: '#EDBE45', t2: '#DE8E38' }, { src: TSRC, bud: DZ(3, 10), bloom: DZ(4, 5), set: DZ(4, 28), grow: DZ(5, 28), pick: DZ(7, 12), after: DZ(8, 16), fall: DZ(10, 5), budT: '-9 °C', bloomT: '-3 °C',
    rest: 'Bare and asleep. Leave the pruning until early spring.', restDo: ['Check the trunk guard after snow.', 'Take down any dried fruit you missed.'], budD: 'The first tree to wake. Red buds show early.', budDo: ['Prune now, before the buds open.', 'Get your frost sheets ready.'], budP: LATE, bloomD: 'Flowers a month before your average last frost, so cold nights are the main risk.', setD: 'Fuzzy green fruit pushes out of the dried flower.', food: 'Compost if growth looks weak', setDo: ['Thin when fruit is 2 cm across, to 2.5 to 5 cm apart.', 'Take fruit off the branch ends first.'], setP: TWIG,
    growD: 'Quick to fill. Colour comes in early summer.', growDo: ['Put bird netting on before fruit colours.', 'Lay cardboard under the tree to trap earwigs, and empty it often.'], growP: ['soft', 'Earwigs', 'Chewed hollows appear in fruit overnight.', 'Trap them under cardboard below the tree and clear away weeds.', 'fruit'], pickD: 'Around Kelowna, mid-July to mid-August.', pickDo: ['Pick when golden, slightly soft, and easy to lift off.', 'Pick every few days. They finish ripening indoors.', BEAR], pickL: 'Golden, a bit soft', pickP: ['peck', 'Birds', 'Ragged pecks in the ripest fruit.', 'Net the tree and pick a little early.', 'fruit'], fallP: MUM }),
  peach: mkTree('peach', { kind: 'peach', wx: 1.08, hy: .88, r: 11, col: '#F0906A', raw: '#B2CC6E', petal: '#F4A9BC', eye: '#A8344A', bud: '#E2678A', g1: '#6BA456', g2: '#528B48', t1: '#E8B83F', t2: '#D98438' }, { src: TSRC, bud: DZ(3, 18), bloom: DZ(4, 15), set: DZ(5, 7), grow: DZ(6, 12), pick: DZ(7, 25), after: DZ(9, 6), fall: DZ(10, 8), budT: '-8 °C', bloomT: '-3 °C',
    rest: 'Bare and asleep. Leave the pruning until early spring.', restDo: ['Check the trunk guard after snow.', 'Look for gum at the base of the trunk.'], budD: 'Buds swell and show pink.', budDo: ['Prune now, before the buds open.', 'Open up the middle, because fruit needs sun.'], budP: LATE, bloomD: 'Pink flowers open on bare branches, often while nights still freeze.', setD: 'Small fuzzy fruit appears all along the branches.', food: 'Compost only. Avoid extra nitrogen', setDo: ['Thin in June to about 15 cm apart.', 'Cut out any wilted tips.'], setP: TWIG,
    growD: 'Fruit doubles in size in the last weeks.', growDo: ['Prop up heavy branches.', 'Check the base of the trunk for gum.'], growP: BORER, pickD: 'Around Kelowna, late July to early September.', pickDo: ['Pick when the green has turned yellow and fruit comes away easily.', 'Let them ripen fully on the tree for the best taste.', BEAR], pickL: 'Yellow, no green', pickP: ['soft', 'Spotted wing drosophila', 'Soft, sunken patches on ripening fruit.', 'Pick ripe fruit often. Destroy any that are fallen or soft.', 'fruit'], fallP: MUM })
};
// Animals: each stage takes the same length of slider, so the quick early weeks are easy to see. wk is its age in weeks.
const A = (k, wk, n, g, m, d, need, todo, b, p, sign, fix, at, l, o) => ({ a: k * 60, wk, n, g, m, d, need, todo, b, p, sign, fix, at, l, ...(o || {}) });
const ANI = {
  hen: { id: 'hen', name: 'Chickens', sub: 'From chick to laying hen', keys: ['Warmth', 'Water', 'Space and light', 'Feed'], end: 360, last: { g: 1, m: 1, wk: 82 }, src: [['University of Minnesota Extension, raising pullets', 'https://extension.umn.edu/small-scale-poultry/raising-layer-chicks-and-pullets'], ['Utah State University Extension, chick to laying', 'https://extension.usu.edu/small-acreage-livestock/research/managing-chickens-from-chicks-to-peak-egg-production'], ['Oregon State University Extension, why hens stop laying', 'https://extension.oregonstate.edu/catalog/pnw-565-why-did-my-chickens-stop-laying'], ['Penn State Extension, coccidiosis', 'https://extension.psu.edu/managing-chicken-coccidiosis-in-small-flocks-during-summer']], st: [
    A(0, 0, 'New chicks', .4, 0, 'Fluffy, and unable to keep themselves warm.', ['35 °C in week 1, then 3 °C less each week', 'Always, in a shallow chick drinker', '465 cm² each, about half a square foot', 'Chick starter, 18 to 20% protein'], ['Warm the brooder the day before they arrive.', 'Sprinkle feed on paper for the first few days.', 'Watch them. Huddled means cold, spread to the edges means hot.'], 'cold', 'Cold chicks', 'They pile up under the lamp and cheep loudly.', 'Lower the lamp a little, and block drafts. Keep a spare lamp.', 'body', [['Heat lamp', 'lamp'], ['Chick', 'body']], { lamp: 1 }),
    A(1, 3, 'Feathers come in', .5, .22, 'Real feathers push through the fluff.', ['Down 3 °C a week, to about 21 °C', '4 L for every 10 birds', '465 cm² each, until week 6', 'Chick starter until week 6 to 8'], ['Keep the litter dry and fluffy.', 'Move feeders and drinkers often, so no spot stays wet.'], 'cocci', 'Coccidiosis', 'Droopy, ruffled birds, with blood or orange mucus in the droppings.', 'Take fresh droppings to a vet. Replace wet litter, and give more space.', 'body', [['Heat lamp', 'lamp'], ['New feathers', 'wing']], { lamp: 1 }),
    A(2, 6, 'Young pullets', .62, .5, 'Off the heat and out to the coop, growing fast.', ['No lamp once fully feathered', '4 L for every 10 birds', '0.2 m² or more each, with natural daylight', 'Grower feed, 14 to 16% protein'], ['Add perches, 15 cm for each bird.', 'Move the run to fresh ground each year.', 'Do not feed layer feed yet.'], 'peck', 'Feather pecking', 'Bare patches or blood, often near the tail.', 'Take the hurt bird out. Give more space, more feeders and things to scratch in.', 'vent', [['Feathered', 'wing'], ['Water', 'water']]),
    A(3, 16, 'Nearly laying', .84, .8, 'Combs grow and redden. The first egg is a few weeks away.', ['Comfortable outdoors', 'Always, and never frozen', 'Day length builds to 14 to 16 hours', 'Change to layer feed at 18 to 20 weeks'], ['Put nest boxes in now, with clean straw.', 'Check for mites and lice under the feathers.'], 'mites', 'Mites and lice', 'Tiny moving specks and ruffled feathers, often near the vent.', 'Clean out the coop and replace all the bedding. Ask a vet what is safe for laying birds.', 'body', [['Reddening comb', 'comb'], ['Nest box', 'nest']], { nest: 1 }),
    A(4, 20, 'Laying', 1, 1, 'First eggs come at 18 to 20 weeks. Laying peaks at about 35 weeks.', ['16 to 24 °C suits them best', 'Always. Laying drops without it', '14 to 16 hours of light a day', 'Layer feed, 16 to 18% protein, plus oyster shell'], ['Collect eggs every day.', 'Put a light on a timer in winter if you want winter eggs.', 'Offer oyster shell in its own dish.'], 'shell', 'Thin or soft shells', 'Eggs crack easily or have no hard shell.', 'Offer oyster shell all the time, and cut back on scraps.', 'egg', [['Red comb', 'comb'], ['Eggs', 'egg']], { nest: 1, k: 'lay' }),
    A(5, 70, 'Molt and rest', 1, 1, 'Old feathers drop, usually in fall, and laying stops for a while.', ['Out of wind and rain', 'Always, and never frozen', 'Short days help them finish', 'Layer feed, and oyster shell'], ['Let them rest and handle them gently.', 'Expect fewer eggs after 2 to 3 years.'], 'sick', 'It may not be a molt', 'A drop in eggs with a dull, tired bird can be the first sign of disease.', 'Keep the bird apart. If several look unwell, call a vet or the CFIA, because of avian flu.', 'head', [['Pale comb', 'comb'], ['Dropped feathers', 'plume']], { nest: 1, k: 'molt' })] },
  pig: { id: 'pig', name: 'Pigs', sub: 'From piglet to full size', keys: ['Warmth', 'Water', 'Space', 'Feed'], end: 360, last: { g: 1.04, m: 1, wk: 28 }, src: [['University of California, small farm pigs', 'https://www.ucanr.edu/site/small-acreage-landowners/swine'], ['University of Arizona Extension, growth, feed and water', 'https://www.extension.arizona.edu/sites/default/files/2024-11/az2071-2023.pdf'], ['University of Wisconsin Extension, raising healthy pigs', 'https://sheboygan.extension.wisc.edu/files/2010/08/raising-helathy-pigs.pdf'], ['Michigan State University, pigs in summer', 'https://www.canr.msu.edu/news/small-swine-farm-management-of-pigs-in-spring-and-summer'], ['CFIA, what not to feed pigs', 'https://inspection.canada.ca/en/inspect-and-protect/feed-pigs']], st: [
    A(0, 0, 'Newborn', .32, 0, 'About 1.5 kg at birth, and quick to chill.', ['27 to 29 °C, under a lamp', 'From the sow’s milk', 'A dry corner the sow cannot lie on', 'The sow’s first milk, right away'], ['Check that every piglet is nursing.', 'Keep the bedding deep and dry.', 'Fix the lamp so it cannot fall.'], 'cold', 'Chilled piglets', 'They pile together, shiver and look pale.', 'Add dry bedding, block drafts and bring the lamp closer.', 'body', [['Heat lamp', 'lamp'], ['Newborn', 'body']], { lamp: 1 }),
    A(1, 1, 'Nursing', .37, .1, 'They follow the sow and start to nibble.', ['Warm, about 27 °C', 'A shallow drinker', 'Room to get away from the sow', 'Milk, then a little creep feed near weaning'], ['Offer creep feed in the last few days before weaning.', 'Clean out wet bedding every day.'], 'scour', 'Scours', 'Watery droppings, and piglets that look weak.', 'Keep them drinking, clean the pen, and call a vet early.', 'rear', [['Heat lamp', 'lamp'], ['Nursing piglet', 'body']], { lamp: 1 }),
    A(2, 5, 'Weaned', .48, .3, 'Small farms often wean at 4 to 5 weeks. Many people buy their pigs just after this.', ['21 to 24 °C, in dry straw', '1 to 3 L a day each', 'About 0.4 m² each indoors', 'Starter feed, 21 to 24% protein'], ['Keep new pigs apart from yours at first.', 'Never feed meat, or scraps that touched meat. It is illegal in Canada.'], 'bite', 'Tail biting', 'Sore or bleeding tails.', 'Move the hurt pig. Give more space, more straw, and make sure all can eat at once.', 'rear', [['Just weaned', 'body'], ['Starter feed', 'feed']]),
    A(3, 10, 'Growing', .68, .6, 'From about 30 to 75 kg, gaining most of a kilogram a day.', ['16 to 21 °C, with shade', '3 to 5.5 L a day each', '1.1 m² each, inside and out, or more', 'Grower feed, 16 to 18% protein. 1 to 2 kg a day'], ['Move them to fresh ground, to break the worm cycle.', 'Check the fence every day.'], 'worms', 'Worms', 'Slow growth, coughing or a thin, bony look.', 'Have a vet test the droppings. Move the pigs to clean ground.', 'body', [['Growing fast', 'body'], ['Mud to cool off', 'mud']]),
    A(4, 18, 'Finishing', .9, .85, 'From about 80 to 110 kg. Heat is now a bigger worry than cold.', ['16 to 21 °C. Needs cooling above 27 °C', '5.5 to 6.5 L a day, more in heat', '2 m² each indoors with a yard, or more', 'Finisher feed, 13 to 16% protein. 2 to 2.5 kg a day'], ['Keep shade and a wet spot ready on hot days.', 'Pigs cannot sweat, so check them in the afternoon.', 'Book the abattoir early.'], 'burn', 'Sunburn', 'Red, sore skin on the back and ears.', 'Move them into shade and keep it available all day. A mud wallow helps.', 'body', [['Filling out', 'body'], ['Mud wallow', 'mud']]),
    A(5, 24, 'Full size for meat', 1.02, 1, 'Around six months, at about 120 kg. Pigs you keep will go on growing.', ['16 to 21 °C, with shade', '6.5 L a day or more', '2 m² each indoors with a yard, or more', 'Finisher feed, 13 to 16% protein'], ['Check the waiting time on any medicine before slaughter.', 'Ask the abattoir how pigs must be marked.', 'Load them calmly, in the cool of the day.'], 'heat', 'Heat stress', 'Heavy panting, lying flat and refusing feed.', 'Get the pig into shade and wet its underside. Call a vet if it does not pass.', 'body', [['Six months', 'body'], ['Feed', 'feed']])] }
};
const age = (c, day) => { const { v } = between(c, day), w = v('wk'); return w < 1 ? 'Day ' + Math.max(1, Math.round(w * 7)) : w < 52 ? 'Week ' + Math.round(w) : 'About ' + Math.round(w / 4.345) + ' months'; };
return { TREE, ANI, treeScene, aniScene, age, KIT: { between, block, sunny, tips, DZ, Z } };
})();
// ---- Places: last spring frost, first fall frost [month from 0, day], and winter zone (minimum temperature zones) ----
const PLACES = [
  { n: 'Castlegar', at: [49.325, -117.666], r: 'BC', last: [4, 8], first: [8, 27], z: '7b', cold: '-15 to -12 °C' },
  { n: 'Nelson', at: [49.493, -117.295], r: 'BC', last: [4, 8], first: [8, 27], z: '7a', cold: '-18 to -15 °C', via: 'Frost dates come from the Castlegar weather station.' },
  { n: 'Kelowna', at: [49.888, -119.496], r: 'BC', last: [4, 8], first: [9, 6], z: '7a', cold: '-18 to -15 °C' },
  { n: 'Kamloops', at: [50.675, -120.327], r: 'BC', last: [4, 3], first: [9, 3], z: '6a', cold: '-23 to -21 °C' },
  { n: 'Vancouver', at: [49.283, -123.121], r: 'BC', last: [3, 21], first: [9, 19], z: '8b', cold: '-9 to -7 °C', via: 'Frost dates come from a Richmond weather station.' },
  { n: 'Victoria', at: [48.428, -123.366], r: 'BC', last: [3, 14], first: [10, 9], z: '9a', cold: '-7 to -4 °C', via: 'Frost dates come from the Saanichton weather station.' },
  { n: 'Prince George', at: [53.917, -122.75], r: 'BC', last: [4, 20], first: [8, 18], z: '4b', cold: '-32 to -29 °C' },
  { n: 'Fort St. John', at: [56.247, -120.848], r: 'BC', last: [4, 22], first: [8, 8], z: '3b', cold: '-37 to -34 °C' },
  { n: 'Calgary', at: [51.045, -114.072], r: 'AB', last: [4, 29], first: [8, 6], z: '4a', cold: '-34 to -32 °C', via: 'Frost dates come from the Madden weather station, north-west of the city.' }
];
const PLACE_SRC = [['Old Farmer’s Almanac, frost dates', 'https://www.almanac.com/gardening/frostdates/BC'], ['Plantmaps, winter zones for BC (1981 to 2010)', 'https://www.plantmaps.com/interactive-british-columbia-plant-zone-hardiness-map.php'], ['University of Minnesota Extension, fruit zones', 'https://extension.umn.edu/agroforestry/growing-edible-fruits-and-nuts'], ['University of Maine Extension, tree fruit hardiness', 'https://extension.umaine.edu/fruit/?p=10']];
// Frost-free days a warm crop wants outdoors: planting out to first harvest, plus several weeks of picking. A rough rule.
const NEED = { tomato: 128, pepper: 125, eggplant: 130, cucumber: 110, squash: 90, melon: 132, corn: 125, bean: 80 };
// Fruit: [safe from this winter zone, risky from this one].
const HARDY = { apple: [4, 3], pear: [5, 4], plum: [5, 4], apricot: [5, 4], peach: [6, 5], strawberry: [3, 3], raspberry: [3, 3], blackberry: [6, 5], blueberry: [4, 3], currant: [3, 3] };
const FIT = { good: ['', '#D5E2BC'], house: ['Greenhouse', '#F8E2A6'], risky: ['Risky', '#F4CDB8'], no: ['Not suited', '#EBE4D4'] };
// ---- Water: a daily bank balance of soil water for each crop ----
// [Kc start, mid, end (FAO 56)], root depth m and share of the store that can be used before growth suffers (BC factsheet).
const KC = {
  tomato: [.6, 1.15, .8, .6, .4], pepper: [.6, 1.05, .9, .9, .5], eggplant: [.6, 1.05, .9, .9, .5], cucumber: [.6, 1, .75, .45, .5], squash: [.5, .95, .75, .9, .5], melon: [.5, .85, .6, .9, .5], corn: [.3, 1.15, 1.05, .9, .5], potato: [.5, 1.15, .75, .6, .35],
  broccoli: [.7, 1.05, .95, .6, .5], cabbage: [.7, 1.05, .95, .45, .5], cauliflower: [.7, 1.05, .95, .45, .5], kale: [.7, 1.05, .95, .45, .5], lettuce: [.7, 1, .95, .45, .5], radish: [.7, .9, .85, .45, .5], spinach: [.7, 1, .95, .45, .5], chard: [.7, 1, .95, .45, .5],
  beet: [.5, 1.05, .95, .6, .5], carrot: [.7, 1.05, .95, .6, .5], onion: [.7, 1.05, .75, .45, .5], leek: [.7, 1.05, .95, .45, .5], garlic: [.7, 1, .7, .45, .5], pea: [.5, 1.15, 1.1, .6, .35], bean: [.5, 1.05, .9, .6, .5],
  apple: [.45, .95, .7, 1, .4], pear: [.45, .95, .7, 1, .4], plum: [.45, .9, .65, 1, .4], apricot: [.45, .9, .65, 1, .4], peach: [.45, .9, .65, 1, .4],
  strawberry: [.4, .85, .75, .6, .5], raspberry: [.3, 1.05, .5, 1.2, .5], blackberry: [.3, 1.05, .5, 1.2, .5], blueberry: [.3, 1.05, .5, .6, .5], currant: [.3, 1.05, .5, .6, .5]
};
const SOIL = { sand: ['Sandy loam', 125], loam: ['Loam', 175], clay: ['Clay loam', 200] };
// Example weather for trying the maps out of season, 14 days back to 7 ahead: [high, low, rain mm]. ra: sun energy above the air at 50 degrees north, in mm of water a day.
const WX = {
  july: { t: 'Hot July', m: 6, d: 15, ra: 16.5, sum: 'Hot and dry, with a few showers on the way', days: [[27, 11, 0], [29, 12, 0], [30, 13, 0], [31, 14, 0], [26, 13, 7], [25, 11, 1], [28, 11, 0], [30, 13, 0], [32, 14, 0], [33, 15, 0], [34, 16, 0], [33, 16, 0], [31, 14, 0], [32, 14, 0], [33, 15, 0], [35, 16, 0], [36, 17, 0], [34, 17, 1], [28, 15, 9], [26, 13, 4], [28, 12, 0], [30, 13, 0]] },
  june: { t: 'Showery June', m: 5, d: 10, ra: 16.8, sum: 'Mild, with showers and sunny breaks', days: [[21, 8, 0], [23, 9, 0], [24, 10, 2], [19, 10, 8], [18, 8, 5], [20, 7, 0], [23, 8, 0], [25, 10, 0], [22, 11, 6], [19, 9, 11], [20, 8, 1], [23, 8, 0], [25, 10, 0], [24, 11, 3], [22, 10, 1], [20, 9, 7], [19, 9, 12], [21, 8, 2], [24, 9, 0], [26, 11, 0], [27, 12, 0], [28, 12, 0]] }
};
const NOW = 14;
const eto = (d, ra) => d.length > 3 ? d[3] : .0023 * ((d[0] + d[1]) / 2 + 17.8) * Math.sqrt(d[0] - d[1]) * ra;
// k: water use factor for the day, z: root depth now, p: usable share, week: irrigation in mm a week, step: days between waterings.
function waterRun(wx, awsc, k, z, p, roof, week, step) {
  const taw = awsc * z, raw = taw * p, out = []; let D = raw * .3;
  wx.days.forEach((d, i) => { const e = eto(d, wx.ra), ks = D > raw ? Math.max(0, (taw - D) / (taw - raw)) : 1, use = k(i - NOW) * e, rain = roof || d[2] < .2 * e ? 0 : d[2], gave = i % step === 0 ? week / 7 * step : 0, before = D + use * ks - rain; D = Math.max(0, Math.min(taw, before - gave)); out.push({ use, rain, gave, lost: Math.max(0, gave - Math.max(0, before)), left: raw - D, f: 1 - D / raw }); });
  return { raw, out };
}
const HEAT = [[.7, '#24597A', 'Plenty', '#FFFDF7'], [.4, '#7FB2CC', 'Good', '#1D2033'], [.12, '#F6E3A1', 'Getting low', '#1D2033'], [0, '#EE9A3A', 'Running short', '#1D2033'], [-99, '#A8341B', 'Too dry', '#FFFDF7']];
const heat = (f) => HEAT.find((h) => f >= h[0] - 1e-9) || HEAT[4];
// ---- Soil: what each crop needs against what the lab found ----
const SOILT = (() => {
  // [N lb/acre, P ppm (Bray), K ppm, B Cu Mn Zn response, pH low, pH high, extra needs]. N, P and response ratings: MSU E2934; fruit: Minnesota.
  const R = {
    tomato: [120, 45, 175, 'HMMM', 6, 7], pepper: [100, 40, 120, 'LLML', 6, 7], eggplant: [120, 40, 120, 'MMMM', 5.5, 6.8], cucumber: [80, 40, 120, 'LMHM', 6, 7], squash: [80, 35, 120, 'LLHM', 6, 7], melon: [100, 40, 150, 'MMHM', 6, 7, 'm'], corn: [120, 35, 120, 'MMHH', 6, 7, 'm'], potato: [180, 60, 175, 'MLHM', 5, 6.5, 'm'],
    broccoli: [140, 40, 150, 'HMML', 6, 7.2, 's'], cabbage: [140, 40, 175, 'MMML', 6, 7.2, 's'], cauliflower: [140, 40, 150, 'HMML', 6.3, 7.2, 'sm'], kale: [140, 40, 150, 'MMML', 6, 7.2, 's'], lettuce: [140, 35, 150, 'MHHM', 6, 7], radish: [50, 35, 120, 'MMHM', 6, 7, 's'], spinach: [170, 35, 150, 'MHHH', 6.2, 7.2], chard: [100, 40, 150, 'MMMM', 6.2, 7.2],
    beet: [100, 40, 175, 'HHMM', 6.2, 7.2], carrot: [100, 35, 175, 'HMML', 6, 7], onion: [190, 45, 150, 'LHHH', 6, 7, 's'], leek: [150, 40, 150, 'LHHH', 6, 7, 's'], garlic: [120, 40, 120, 'LMHM', 6, 7, 's'], pea: [40, 30, 120, 'LLHL', 6, 7, 'm'], bean: [40, 30, 120, 'LLHH', 6, 7],
    strawberry: [80, 31, 161, 'MMHM', 5.8, 6.8], raspberry: [60, 31, 161, 'MMHM', 5.8, 6.8], blackberry: [60, 31, 161, 'MMHM', 5.8, 6.8], blueberry: [50, 31, 161, 'LMLM', 4.5, 5.2], currant: [50, 31, 161, 'MMMM', 5.8, 6.8],
    apple: [30, 31, 161, 'HMHH', 6, 7.5, 't'], pear: [30, 31, 161, 'HMHH', 6, 7.5, 't'], plum: [30, 31, 161, 'HMHH', 6, 7.5, 't'], apricot: [30, 31, 161, 'HMHH', 6, 7.5, 't'], peach: [30, 31, 161, 'HMHH', 6, 7.5, 't']
  };
  const LV = { b: { L: .2, M: .5, H: 1 }, cu: { L: .2, M: .4, H: .6 }, mn: { L: 1, M: 3, H: 5 }, zn: { L: .5, M: 1, H: 1.5 } };
  const PF = { kel: 1, bray: 1, meh: 1.3, ols: .6 };
  // [id, short label, name, group, fix when short]
  const N = [
    ['ph', 'pH', 'pH', 'pH', ''],
    ['n', 'N', 'Nitrogen', 'Macro', 'Add compost or well-aged chicken manure, or grow a legume cover crop such as peas or clover.'],
    ['p', 'P', 'Phosphorus', 'Macro', 'Add aged chicken manure or bone meal, and work it into the root zone.'],
    ['k', 'K', 'Potassium', 'Macro', 'Add compost or sulphate of potash. Use wood ash only where the soil is acidic.'],
    ['ca', 'Ca', 'Calcium', 'Macro', 'Add garden lime if the soil is acidic, or gypsum if the pH is already right.'],
    ['mg', 'Mg', 'Magnesium', 'Macro', 'Add dolomite lime if the soil is acidic, or Epsom salts if the pH is already right.'],
    ['s', 'S', 'Sulfur', 'Macro', 'Add compost or gypsum.'],
    ['b', 'B', 'Boron', 'Micro', 'Use only the small amount your lab advises. A little too much harms plants.'],
    ['zn', 'Zn', 'Zinc', 'Micro', 'Check the pH first, then use zinc sulphate at the rate your lab advises.'],
    ['cu', 'Cu', 'Copper', 'Micro', 'Use only the amount your lab advises, because copper stays in the soil for good.'],
    ['mn', 'Mn', 'Manganese', 'Micro', 'Check the pH first. Plants struggle to take up manganese in alkaline soil.'],
    ['fe', 'Fe', 'Iron', 'Micro', 'Check the pH first. The soil test for iron is a weak guide, so go by yellow new leaves with green veins.']
  ].map(([id, l, n, g, fix]) => ({ id, l, n, g, fix }));
  const FIELDS = [['ph', 'pH', '', 3, 10], ['om', 'Organic matter', '%', 0, 100], ['n', 'Nitrate nitrogen', 'ppm', 0, 1000], ['p', 'Phosphorus', 'ppm', 0, 3000], ['k', 'Potassium', 'ppm', 0, 5000], ['ca', 'Calcium', 'ppm', 0, 30000], ['mg', 'Magnesium', 'ppm', 0, 6000], ['s', 'Sulfur', 'ppm', 0, 3000], ['b', 'Boron', 'ppm', 0, 50], ['zn', 'Zinc', 'ppm', 0, 1000], ['cu', 'Copper', 'ppm', 0, 1000], ['mn', 'Manganese', 'ppm', 0, 2000], ['fe', 'Iron', 'ppm', 0, 3000]];
  // One set of lab results per area. Beds inside an area share it.
  const AREAS = [{ id: 'garden', n: 'Garden', l: 'Garden', g: 'bed' }, { id: 'house', n: 'Greenhouse', l: 'Greenhouse', g: 'house' }, { id: 'berry', n: 'Berries', l: 'Berries', g: 'fruit' }, { id: 'orch', n: 'Fruit trees', l: 'Trees', g: 'fruit' }];
  const EXV = { ph: [6.4, 5.6, 6.8, 6.1, 7.3, 6.6, 5.9], om: [4, 3, 6, 5, 3.5, 7, 2.5], n: [14, 8, 32, 20, 11, 45, 6], p: [38, 22, 74, 45, 30, 124, 17], k: [140, 95, 210, 165, 122, 280, 78], ca: [1400, 620, 2100, 1150, 2600, 1800, 540], mg: [130, 58, 210, 105, 180, 160, 44], s: [14, 8, 24, 18, 11, 30, 6], b: [.4, .2, .8, .5, .6, 1.1, .3], zn: [1.2, .7, 2.6, 1.6, .8, 3.4, .5], cu: [.7, .4, 1.1, .8, .5, 1.4, .3], mn: [6, 9, 4, 7, 2.2, 5, 11], fe: [32, 58, 24, 40, 9, 30, 66] };
  const EX = {}; AREAS.forEach((a, i) => { EX[a.id] = {}; FIELDS.forEach(([f], j) => { EX[a.id][f] = '' + EXV[f][(i * 3 + (j % 3 === 2 ? 1 : 0) + (a.g === 'house' ? 2 : 0)) % 7]; }); });
  const num = (v) => { const t = ('' + (v == null ? '' : v)).trim().replace(/^<\s*/, '').replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(t) ? +t : null; };
  const bad = (f, v) => { const F = FIELDS.find((x) => x[0] === f), t = ('' + (v == null ? '' : v)).trim(); if (!t) return false; const x = num(t); return x === null || x < F[3] || x > F[4]; };
  const need = (c, id, meth) => { const r = R[c], x = r[6] || ''; if (id === 'ph') return [r[4], r[5]]; if (id === 'n') return r[0]; if (id === 'p') return r1(r[1] * PF[meth]); if (id === 'k') return r[2]; if (id === 'ca') return x.includes('t') ? 600 : 300; if (id === 'mg') return x.includes('m') ? 100 : 60; if (id === 's') return x.includes('s') ? 20 : 10; if (id === 'fe') return 4.5; return LV[id][r[3]['b cu mn zn'.split(' ').indexOf(id)]]; };
  // Nitrogen in lb an acre: nitrate in the top 15 cm, plus a cautious 10 lb for each 1% of organic matter, up to 40.
  const have = (a, id) => { const v = bad(id, a[id]) ? null : num(a[id]); if (id !== 'n' || v === null) return v; return Math.round(v * 2 + Math.min(40, 10 * (bad('om', a.om) ? 0 : num(a.om) || 0))); };
  const LEVEL = { red: ['#A8341B', '#FFFDF7', '!', 'Very short'], org: ['#EE9A3A', '#1D2033', '−', 'Short'], yel: ['#F6E3A1', '#1D2033', '·', 'Nearly enough'], ok: ['#7FB2CC', '#1D2033', '✓', 'Enough'], hi: ['#5B3A78', '#FFFDF7', '+', 'Too much'], none: ['#EBE4D4', '#545867', '', 'No result'] };
  const rate = (c, id, a, meth) => {
    const h = have(a, id), w = need(c, id, meth); if (h === null) return { k: 'none', h, w, r: null };
    if (id === 'ph') { const d = h < w[0] ? w[0] - h : h > w[1] ? h - w[1] : 0; return { k: d < .05 ? 'ok' : d <= .3 ? 'yel' : d <= .75 ? 'org' : 'red', h, w, r: 1 - d, side: h < w[0] ? 'Too acidic' : 'Too alkaline' }; }
    const q = h / w, top = { p: 100 * PF[meth], k: 800, b: 2 }[id];
    return { k: (top && h > top) || (id === 'n' && q > 2.5) ? 'hi' : q < .5 ? 'red' : q < .8 ? 'org' : q < 1 ? 'yel' : 'ok', h, w, r: q };
  };
  return { R, N, FIELDS, AREAS, EX, num, bad, need, have, rate, LEVEL };
})();
// ---- Farm log: one log a year, each entry has a type, a date and a place ----
const LOGT = (() => {
  const TYPES = { plant: ['Planted', '#2F6B45', '#FFFDF7'], pick: ['Picked', '#D9482B', '#FFFDF7'], note: ['Note', '#B9D3DE', '#1D2033'] };
  const PLACE = [['garden', 'Garden', 'Garden bed '], ['house', 'Greenhouse', 'Greenhouse bed '], ['berry', 'Berries', ''], ['orch', 'Fruit trees', ''], ['coop', 'Animals', '']];
  const UNITS = [['lb', 'lb'], ['kg', 'kg'], ['each', 'each'], ['bunch', 'bunches'], ['dozen', 'dozen']];
  // What animals give, then the animals themselves, for notes: id, name, animal, usual unit.
  const FARM = [['eggs', 'Eggs', 'hens', 'dozen'], ['honey', 'Honey', 'bees', 'lb'], ['pork', 'Pork', 'pigs', 'lb'], ['chicken', 'Chicken', 'hens', 'lb'], ['hens', 'Chickens', 'hens', ''], ['pigs', 'Pigs', 'pigs', ''], ['bees', 'Bees', 'bees', '']];
  // The same groups as the Water tab, plus animals.
  const GROUPS = [['out', 'Outdoor veggies'], ['house', 'Greenhouse'], ['berry', 'Berries'], ['tree', 'Fruit trees'], ['ani', 'Animals']], grp = (e) => ({ garden: 'out', berry: 'berry', orch: 'tree', coop: 'ani' }[e.area] || 'house');
  const where = (e) => { const p = PLACE.find((x) => x[0] === e.area); return !p ? '' : e.bed ? p[2] + e.bed : p[1]; };
  const say = (n, u) => { const v = Math.round(n * 10) / 10; return v + ' ' + (u === 'each' ? 'pieces' : u === 'bunch' ? (v === 1 ? 'bunch' : 'bunches') : u); };
  // Weights add up in pounds. Anything counted another way keeps its own total.
  const tally = (l) => { const t = {}; l.forEach((e) => { const kg = e.unit === 'kg', u = kg ? 'lb' : e.unit; t[u] = (t[u] || 0) + (kg ? e.amt * 2.20462 : e.amt); }); return t; };
  const total = (l) => { const t = tally(l); return ['lb', 'each', 'bunch', 'dozen'].filter((u) => t[u]).map((u) => say(t[u], u)).join(', '); };
  // Example entries, so the calendar and totals have something to show.
  let k = 0; const EX = [], add = (date, type, place, crop, amt, unit, note) => { const [area, bed] = place.split(':'); EX.push({ id: 'x' + k++, date, type, area, bed: bed ? +bed : 0, crop: crop || '', amt: amt || 0, unit: unit || '', note: note || '', pics: [] }); };
  const row = (y, place, crop, plant, unit, picks, note) => { if (plant) add(plant.length > 5 ? plant : y + '-' + plant, 'plant', place, crop, 0, '', note); picks.forEach(([d, a, n]) => add(y + '-' + d, 'pick', place, crop, a, unit, n)); };
  row(2026, 'garden:1', 'garlic', '2025-10-04', 'lb', [['07-18', 22, 'Hung in the shed to cure.']], 'Hardneck, 6 inches apart.');
  row(2026, 'garden:2', 'pea', '04-12', 'lb', [['06-20', 3], ['06-27', 5.5], ['07-04', 4]], 'Sown along the net.');
  row(2026, 'garden:3', 'potato', '04-26', 'lb', [['07-25', 14, 'New potatoes.'], ['09-12', 96]], 'Hilled twice.');
  row(2026, 'garden:4', 'carrot', '05-02', 'lb', [['07-30', 9], ['09-05', 18], ['10-03', 31]], '');
  row(2026, 'garden:5', 'bean', '05-22', 'lb', [['07-22', 6], ['07-31', 9.5], ['08-10', 8]], '');
  row(2026, 'garden:6', 'corn', '05-24', 'each', [['08-20', 48], ['08-27', 36]], '');
  row(2026, 'garden:7', 'squash', '05-23', 'lb', [['07-16', 11], ['08-02', 19], ['08-22', 24], ['09-15', 17]], '');
  row(2026, 'garden:8', 'cabbage', '04-18', 'lb', [['07-28', 28], ['09-26', 35]], 'Netted the same day for cabbage worms.');
  row(2026, 'garden:5', 'onion', '04-15', 'lb', [['08-15', 44]], '');
  row(2026, 'garden:3', 'beet', '05-05', 'lb', [['07-12', 8], ['09-20', 21]], '');
  row(2026, 'garden:2', 'radish', '08-08', 'bunch', [['09-10', 12]], 'Second crop, after the peas.');
  row(2026, 'house:1', 'tomato', '05-01', 'lb', [['07-08', 6, 'First ripe ones.'], ['07-24', 21], ['08-09', 38], ['08-25', 44], ['09-14', 29], ['10-05', 16]], 'Buried deep, one stake each.');
  row(2026, 'house:2', 'pepper', '05-08', 'lb', [['07-29', 7], ['08-23', 15], ['09-18', 12]], '');
  row(2026, 'house:3', 'cucumber', '05-06', 'lb', [['06-30', 9], ['07-14', 17], ['08-01', 20], ['08-18', 13]], '');
  row(2026, 'house:3', 'lettuce', '03-15', 'each', [['05-02', 14], ['05-16', 18]], '');
  row(2026, 'house:1', 'spinach', '03-10', 'lb', [['04-25', 4], ['05-10', 5]], '');
  row(2026, 'house:2', 'melon', '05-15', 'lb', [], 'Slow start, never set fruit.');
  row(2026, 'berry', 'strawberry', '', 'lb', [['06-14', 8], ['06-22', 13], ['07-01', 7]], '');
  row(2026, 'berry', 'raspberry', '', 'lb', [['07-10', 9], ['07-19', 14], ['07-28', 6]], '');
  row(2026, 'orch', 'apricot', '', 'lb', [['07-27', 32]], ''); row(2026, 'orch', 'peach', '', 'lb', [['08-14', 41]], '');
  row(2026, 'orch', 'plum', '', 'lb', [['08-30', 37]], ''); row(2026, 'orch', 'apple', '', 'lb', [['09-19', 74], ['10-08', 118]], '');
  row(2026, 'coop', 'eggs', '', 'dozen', [['03-31', 14], ['06-30', 38], ['09-30', 33]], '');
  row(2026, 'coop', 'honey', '', 'lb', [['07-25', 24], ['08-19', 31, 'Darker than the July honey.']], ''); add('2026-05-18', 'note', 'coop', 'bees', 0, '', 'Added the first honey box.');
  add('2026-05-29', 'note', 'house:1', 'tomato', 0, '', 'Aphids on the lower leaves. Rinsed them off and moved the fan closer.'); add('2026-07-06', 'note', 'garden', '', 0, '', 'Put straw mulch on every bed before the heat.'); add('2026-09-28', 'note', 'garden', '', 0, '', 'First frost. Covered the squash overnight.');
  row(2025, 'garden:4', 'potato', '04-28', 'lb', [['09-14', 82]], ''); row(2025, 'garden:1', 'carrot', '05-04', 'lb', [['09-08', 41]], ''); row(2025, 'house:3', 'tomato', '05-03', 'lb', [['07-20', 24], ['08-16', 59], ['09-10', 40]], ''); row(2025, 'garden:6', 'squash', '05-25', 'lb', [['08-05', 33], ['09-01', 29]], ''); row(2025, 'garden:5', 'onion', '04-19', 'lb', [['08-18', 36]], ''); row(2025, 'orch', 'apple', '', 'lb', [['09-24', 160]], ''); row(2025, 'berry', 'raspberry', '', 'lb', [['07-16', 21]], '');
  return { TYPES, PLACE, UNITS, FARM, GROUPS, grp, EX, where, say, tally, total };
})();
// ---- Bees: one hive through a year (day 0 is December 1, like the trees) ----
const beeScene = (c, day, bad) => {
  const { between, block, sunny, tips } = KIT, { i, st } = between(c, day), b = bad ? st.b : '', sky = [], out = [], an = {}, K = st.k, snow = K === 'winter';
  const add = (d, f, w, s) => out.push({ d, f: f || 'none', s: s || INK, w: w || 1.8 });
  sunny((d, f) => sky.push({ d, f: f || 'none', s: INK, w: 1.6 }), snow ? '#EADFC2' : '');
  block(add, snow ? '#F4F6F8' : K === 'feed' || K === 'close' ? '#B9BF85' : '#A9C58B', snow);
  if (!snow) for (const [x, y] of [[100, 300], [128, 320], [268, 324], [304, 298], [118, 276], [286, 280]]) add(`M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l4 -7`, 'none', 1.5, '#4F7A3E');
  const bloom = { build: '#FBE3E6', swarm: '#F2B33D', flow: '#B58AC9' }[K];
  if (bloom) for (const [x, y] of [[84, 298], [112, 314], [140, 332], [282, 316], [308, 300], [262, 334]]) { add(`M${x} ${y}v-16`, 'none', 1.6, '#4F7A3E'); add(circ(x, y - 19, 5.5), bloom, 1.2); add(circ(x, y - 19, 1.8), '#8A5A3A', .5); }
  const face = (x, y, w, h, l, r, t) => { add(`M${x} ${y}L${x - w} ${y - w / 2}V${y - w / 2 - h}L${x} ${y - h}Z`, l, 2); add(`M${x} ${y}L${x + w} ${y - w / 2}V${y - w / 2 - h}L${x} ${y - h}Z`, r, 2); add(`M${x} ${y - h}L${x - w} ${y - w / 2 - h}L${x} ${y - w - h}L${x + w} ${y - w / 2 - h}Z`, t, 2); };
  const wrap = snow || K === 'close', L = wrap ? '#4B5060' : '#FFFDF7', R = wrap ? '#383C4A' : '#E6DDC8', W = 58;
  let y = 338; face(195, 346, 64, 8, '#9A7450', '#7E5C3C', '#B98D5E');
  // Two brood boxes, then honey boxes on top in summer.
  const honey = { swarm: 1, flow: 3, harvest: 2 }[K] || 0;
  if (b === 'bear') { face(112, 330, 40, 30, L, R, '#D9B26A'); add('M88 288l30 15M96 284l30 15M104 280l30 15', 'none', 1.6, '#8A5A2A'); add('M262 338l34 -14l4 10l-34 14ZM238 352l30 -6l2 9l-30 6Z', '#E0A63A', 1.6); an.smash = [112, 292]; }
  for (let k = 0; k < (b === 'bear' ? 1 : 2); k++) { face(195, y, W, 38, L, R, '#D9B26A'); add(`M${195 - 34} ${y - 38}l12 6`, 'none', 4); add(`M${195 + 34} ${y - 38}l-12 6`, 'none', 4); if (!k) an.brood = [168, y - 34]; y -= 38; }
  for (let k = 0; k < honey; k++) { face(195, y, W, 24, '#F2B33D', '#D9962A', '#E8C36A'); if (!k) an.honey = [226, y - 28]; y -= 24; }
  if (K === 'first' || K === 'feed') { add(`M${175} ${y - 34}v-26q20 -10 40 0v26q-20 10 -40 0Z`, '#F8E2A6', 2); add(`M173 ${y - 60}q22 -12 44 0v-9q-22 -12 -44 0Z`, '#9AA0AC', 1.8); an.jar = [210, y - 48]; }
  else { face(195, y + 3, 63, 9, '#9AA0AC', '#7C828F', snow ? '#F4F6F8' : '#C5CAD2'); an.lid = [212, y - 38]; if (snow && !b) add(`M132 ${y - 38}q30 -26 63 -30q34 4 63 30q-30 20 -63 32q-32 -12 -63 -32Z`, '#F4F6F8', 1.6); }
  const small = ['winter', 'first', 'harvest', 'feed', 'close'].includes(K) && b !== 'rob'; add(small ? 'M176 326l12 6v6l-12 -6Z' : 'M152 314l36 18v6l-36 -18Z', INK, 1); an.door = [174, 326];
  const bee = (x, y0, q) => { add(circ(x - 1, y0 - 5, 4.4, 3), '#FFFFFF', 1); add(circ(x, y0, 6, 4), q || '#F2B33D', 1.3); add(`M${x - 1.5} ${y0 - 3.5}v7M${x + 2} ${y0 - 3.5}v7`, 'none', 1.5); };
  const n = { winter: 0, first: 3, build: 6, swarm: 9, flow: 11, harvest: 8, feed: 5, close: 1 }[K];
  if (b !== 'light' && b !== 'mice') [[140, 306], [108, 262], [150, 284], [90, 226], [126, 208], [286, 250], [96, 180], [304, 206], [72, 270], [280, 170], [116, 146]].slice(0, n).forEach(([x, y0]) => bee(x, y0)); an.bees = [108, 262];
  if (b === 'light') { add('M112 296V214M100 228l12 -14l12 14', 'none', 4, '#D9482B'); an.sign = [112, 214]; }
  if (b === 'queen') { add('M92 214h54v44h-54Z', '#D9B26A', 2); for (let x = 99; x < 144; x += 9) for (let q = 221; q < 256; q += 9) add(circ(x, q, 3), '#8A5A2A', .6); an.sign = [120, 232]; }
  if (b === 'swarm') { add('M318 118Q296 128 262 122', 'none', 6, '#9A7450'); for (let k = 0; k < 26; k++) bee(284 + ((k * 13) % 34) - 17, 132 + k * 2.1); an.sign = [288, 160]; }
  if (b === 'hot') { for (let k = 0; k < 24; k++) bee(148 + ((k * 11) % 40), 300 + ((k * 7) % 34) + ((k * 11) % 40) * .4); an.sign = [168, 318]; }
  if (b === 'rob') { for (let k = 0; k < 14; k++) bee(126 + ((k * 17) % 60), 286 + ((k * 13) % 44), k % 2 ? '#C9783E' : ''); an.sign = [156, 308]; }
  if (b === 'mites') { add(circ(98, 214, 40, 26), '#F2B33D', 2.4); add('M84 190v48M104 189v50M122 194v40', 'none', 6); add(circ(80, 186, 24, 14), '#FFFFFF', 1.8); for (const [x, y0] of [[94, 206], [113, 220], [74, 220]]) add(circ(x, y0, 6, 4.6), '#9B2D1A', 1.4); an.sign = [113, 220]; }
  if (b === 'mice') { add('M104 330q6 -18 26 -14q16 4 16 16q-20 8 -42 -2Z', '#8A6A55', 1.8); add('M146 330q16 2 22 -8', 'none', 2.4, '#8A6A55'); add(circ(112, 318, 5), '#C9A58F', 1.4); add(circ(108, 326, 1.4), INK, .5); an.sign = [126, 320]; }
  const words = (b ? [[st.p, b === 'bear' ? 'smash' : 'sign']] : st.l).map(([w, k]) => { const [x, y0] = an[k] || an.lid || an.brood; return [w, k === 'door' ? 'bl' : 'tr', x, y0]; });
  return { i, st, sky, shapes: out, ...tips(words), zoom: '' };
};
const BC = 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/animal-production/bee-assets/';
ANI.bee = (() => { const { Z, DZ } = KIT; return { id: 'bee', name: 'Bees', sub: 'One hive through the year', year: 1, draw: beeScene, keys: ['Warmth', 'Space', 'Food', 'Mites'], end: 364,
  src: [['Government of BC, beekeeping calendar', BC + 'api_fs103.pdf'], ['Government of BC, spring management', BC + 'api_fs401.pdf'], ['Government of BC, summer management', BC + 'api_fs406.pdf'], ['Government of BC, checking for varroa mites', BC + 'api_fs222.pdf'], ['Government of BC, varroa control', BC + 'api_fs221.pdf'], ['Government of Manitoba, 2026 treatment guide', 'https://www.gov.mb.ca/agriculture/crops/apiary/pubs/honey-bee-health-treatment-guide.pdf'], ['Government of Ontario, treatment options', 'https://www.ontario.ca/page/treatment-options-honey-bee-pests-and-diseases-ontario'], ['VarroxSan maker, questions and answers', 'https://www.vita-europe.com/beehealth/wp-content/uploads/VarroxSan-FAQ-Apr-2026.pdf'], ['University of Minnesota Bee Lab, varroa', 'https://beelab.umn.edu/varroa-mite-testing']],
  st: [
    Z(0, 'winter', 'Winter cluster', 'The bees huddle around the queen and live on stored honey.', ['They heat themselves. Keep the hive shut', 'A small entrance, kept clear', 'The honey stored in fall', 'Nothing to do now'], ['Clear dead bees from the entrance.', 'Check the weight of the hive without opening it.', 'Order bees, queens and equipment.'], 'light', 'Running out of food', 'The hive lifts easily when you tip it.', 'On a mild day, put dry white sugar on top of the inner cover.', '', [['Keep it shut', 'lid'], ['Keep this clear', 'door']]),
    Z(DZ(3, 1), 'first', 'First look inside', 'The queen is laying again, and food runs down fast.', ['Open only on a mild, calm day', 'Entrance reducer on', 'Thin syrup, equal sugar and water, from mid-March', 'First count of the year'], ['Count mites on the first day mild enough to open the hive.', 'Look for eggs and young brood.', 'Clean the floor of the hive.', 'New to bees? Register before they arrive.'], 'queen', 'No queen', 'No eggs or young brood in the comb.', 'Order a new queen, or ask your local apiary inspector what to do.', '', [['Spring syrup', 'jar'], ['Small entrance', 'door']]),
    Z(DZ(4, 8), 'build', 'Building up', 'Numbers climb with the first blossom. New package bees arrive in April.', ['Open on mild days', 'Two brood boxes for a wintered hive', 'New bees need a gallon of syrup a week, or more', 'Count in April. Treat if over 1 in 100 bees'], ['Check the hive every 10 to 14 days.', 'Give new bees a pollen patty every two weeks.', 'Switch on the bear fence.'], 'bear', 'Bear damage', 'Boxes are knocked over and combs are eaten.', 'Put up an electric fence before the bees arrive. WildSafeBC calls it the best protection.', '', [['Brood boxes', 'brood']]),
    Z(DZ(5, 10), 'swarm', 'Swarm season', 'A crowded hive may leave with its old queen.', ['Comfortable outdoors', 'Add a honey box before they need it', 'Feed until nectar comes in, then stop', 'Count in May. Treat if over 1 in 100 bees'], ['Look for queen cells at each check.', 'Add the first honey box above a queen excluder.'], 'swarm', 'Swarming', 'Queen cells appear, then a ball of bees hangs in a tree.', 'Give them more room early. A hive that is very full can be split in two.', '', [['First honey box', 'honey'], ['Queen below', 'door']]),
    Z(DZ(6, 18), 'flow', 'Honey flow', 'The main flow peaks in July. Boxes can fill quickly.', ['Afternoon shade helps', 'Add boxes as they fill', 'Nectar. Do not feed syrup now', 'Count in June and July. Treat if over 2 in 100 bees'], ['Keep a shallow dish of water with stones close by.', 'Leave room above the brood.', 'Take combs once about two thirds is capped.'], 'hot', 'Bees hanging outside', 'A clump of bees covers the front on a hot evening.', 'This is often just cooling. Offer water and shade, and check that they have enough room.', '', [['Honey boxes', 'honey'], ['Busy entrance', 'door']]),
    Z(DZ(8, 8), 'harvest', 'Honey harvest', 'The flow ends, and the last boxes come off, mostly in the second half of August.', ['Work early or near sunset', 'Take off empty boxes', 'Leave their winter honey', 'Count in early August. Treat if over 2 in 100 bees'], ['Do the August mite count. It matters most, because winter bees are raised next.', 'Take the surplus honey and leave the brood boxes alone.', 'Put the entrance reducer back, unless Formic Pro is on.', 'Log each harvest under Animals.'], 'rob', 'Robbing', 'Bees fight at the entrance and poke at every crack.', 'Narrow the entrance and keep honey covered. Work early in the morning or near sunset.', '', [['Last honey', 'honey'], ['Reduce this', 'door']]),
    Z(DZ(9, 5), 'feed', 'Feed for winter', 'The bees raised now have to last until spring.', ['Cool nights are fine', 'Back to two brood boxes', '50 to 80 lb of stored honey each', 'Count in September and October. Treat if over 1 in 100 bees'], ['Finish any mite treatment while the days are still mild.', 'Do not feed inside the hive while Formic Pro is on.', 'Finish feeding by late October.', 'Join or give up very weak hives before winter.'], 'mites', 'Varroa mites', 'More than 1 mite for every 100 bees in fall, which is more than 3 in a sample of 300.', 'Formic Pro is the quicker choice now, if the day is 10 to 29.5 °C. Count again after the treatment to check that it worked.', '', [['Fall syrup', 'jar'], ['Small entrance', 'door']]),
    Z(DZ(11, 1), 'close', 'Closed for winter', 'Wrapped, fed and left alone.', ['Wrap the hive in colder areas', 'A small entrance with a mouse guard', 'Feeding is finished', 'If needed, oxalic acid once, when there is no brood'], ['Keep the bear fence on until bears are denned.', 'Clean and store spare boxes.'], 'mice', 'Mice', 'Chewed comb and droppings on the floor.', 'Fit a metal mouse guard over the entrance in fall.', '', [['Winter wrap', 'brood'], ['Mouse guard', 'door']])] }; })();
const BEEINFO = [
  { h: 'Before you get bees', items: ['Everyone who keeps bees in BC must register, and so must each place with hives.', 'The province has regional apiary inspectors who can visit.'], src: 'Government of BC', url: 'https://www2.gov.bc.ca/gov/content/industry/agriculture-seafood/animals-and-crops/animal-production/bees/apiculturist-inspectors' },
  { h: 'Keep bears out', items: ['An electric fence around the hives is the best protection.', 'It works for the chickens and fruit trees too.'], src: 'WildSafeBC', url: 'https://wildsafebc.com/wp-content/uploads/2021/02/Urban-Chickens-Bees-and-Electric-Fencing.pdf' },
  { h: 'Count mites, all season', items: ['Count every 4 to 6 weeks. Shake about 300 bees, or half a cup, in icing sugar and count the mites that fall.', 'The slider page shows when to count and when to start VarroxSan or Formic Pro.'], src: 'Government of BC', url: BC + 'api_fs222.pdf' }];
// ---- Varroa: when to count, and when each treatment can start (days from December 1) ----
const MITE = (() => { const { DZ } = KIT;
  return { counts: [[3, 20], [4, 15], [5, 12], [6, 10], [7, 10], [8, 5], [9, 5], [10, 5]].map(([a, b]) => DZ(a, b)), formic: [[DZ(4, 15), DZ(6, 20)], [DZ(8, 15), DZ(9, 30)]], varrox: [[DZ(4, 20), DZ(8, 20)]],
    limit: (d) => d >= DZ(6, 15) && d < DZ(9, 1) ? 2 : 1, season: [DZ(3, 1), DZ(10, 31)], hot: [DZ(6, 21), DZ(8, 14)], late: [DZ(8, 21), DZ(9, 30)] }; })();
// ---- Research: example answers, each written from the linked pages (read 23 December 2026) ----
const RES = [
  { id: 'codling', q: 'How do I control codling moth without spraying?', w: 'codling moth worm apple pear bag', a: 'Clean up and cover up. Take wormy fruit off quickly, and bag young fruit before the worms get in.', pts: [['Check fruit every 1 to 2 weeks, starting 6 to 8 weeks after bloom. Remove any with holes.', 1], ['Bag fruit at 1 to 2.5 cm across, and leave one in each cluster.', 1], ['Crush infested fruit, or drown it in soapy water for at least a week.', 0], ['Clear old wood and props from around the trees. The moths spend winter there.', 0]], diff: 'BC suggests cardboard trunk bands from mid-June, burned and replaced in mid-July. California no longer suggests them for home gardens, because forgotten bands raise more moths.', src: [['Government of BC, Codling moth', 'Canada', 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/plant-health/phu-codling-moth.pdf'], ['University of California, Codling moth', 'United States', 'https://ipm.ucanr.edu/home-and-landscape/codling-moth/']] },
  { id: 'manure', q: 'Can I use pig manure on my vegetable beds?', w: 'pig manure compost fertilizer vegetable safe', a: 'No. Keep it for ornamental plants, even after composting.', pts: [['Pigs can carry roundworms, and composting does not always kill the eggs.', 0], ['Keep pig manure in its own compost pile.', 0], ['For other raw manure, wait 120 days before you harvest crops that touch the soil, and 90 days for the rest.', 1]], diff: '', src: [['University of Maine, Swine ascarids', 'United States', 'https://extension.umaine.edu/publications/1120e/'], ['Utah State University, Manure and compost', 'United States', 'https://extension.usu.edu/yardandgarden/research/sustainable-manure-and-compost-application']] },
  { id: 'varroa', q: 'When should I treat my bees for varroa mites?', w: 'bee bees varroa mite honey hive', a: 'When a count goes over the limit for the season. That is about 1 mite for every 100 bees in spring and fall, and 2 in August. Count every 4 to 6 weeks.', pts: [['Test about 300 bees with icing sugar or an alcohol wash.', 0], ['Levels often rise in late summer and early fall.', 0], ['Formic Pro needs days of 10 to 29.5 °C and takes 14 or 20 days.', 1], ['VarroxSan strips stay in for 42 to 56 days.', 1]], diff: 'Manitoba acts at more than 1 in 100 bees in spring and early fall. Ontario acts at more than 1 in May and 2 in August. The older BC factsheet waits for about 3.', src: [['Government of BC, Varroa detection', 'Canada', BC + 'api_fs222.pdf'], ['Government of Manitoba, 2026 treatment guide', 'Canada', 'https://www.gov.mb.ca/agriculture/crops/apiary/pubs/honey-bee-health-treatment-guide.pdf'], ['Government of Ontario, Treatment options', 'Canada', 'https://www.ontario.ca/page/treatment-options-honey-bee-pests-and-diseases-ontario']] },
  { id: 'ber', q: 'Why do my tomatoes rot at the bottom?', w: 'tomato tomatoes blossom end rot bottom black calcium', a: 'It is likely blossom end rot. The fruit runs short of calcium, often because the soil swings between wet and dry.', pts: [['Water regularly so the soil stays evenly moist.', 0], ['Mulch to hold the moisture.', 0], ['Go easy on nitrogen, and feed by a soil test.', 0], ['Do not dig within 30 cm of the stem.', 0]], diff: '', src: [['University of Minnesota, Tomato disorders', 'United States', 'https://extension.umn.edu/plant-diseases/tomato-disorders']] },
  { id: 'club', q: 'How long do I rotate cabbages after clubroot?', w: 'clubroot club root cabbage broccoli kale brassica rotation', a: 'Keep the whole cabbage family out of that bed for 5 to 7 years. This lowers the disease but does not clear it.', pts: [['The spores can live in soil for close to 20 years.', 0], ['Acid soil below pH 6.5 makes it worse.', 0], ['Clean soil off tools and boots before you move to another bed.', 0]], diff: 'Ontario notes that liming to pH 7.2 or higher has worked in some places but not all.', src: [['University of Minnesota, Clubroot', 'United States', 'https://extension.umn.edu/plant-diseases/clubroot'], ['Government of Ontario, Clubroot', 'Canada', 'https://www.ontario.ca/page/clubroot']] },
  { id: 'garlic', q: 'When do I plant and harvest garlic here?', w: 'garlic plant planting harvest cure', a: 'In the Southern Interior, plant from September to mid-October and harvest the next summer.', pts: [['Set cloves 3 to 5 cm deep and 7 to 12 cm apart, with the point up.', 0], ['Leave at least 20 cm between rows.', 0], ['A straw mulch 10 cm thick keeps weeds down.', 0], ['Hang bundles of 10 to 15 plants somewhere airy to cure.', 1]], diff: 'BC says to harvest when the tops begin to yellow. Ontario says to wait until 30 to 50% of the leaves have died back.', src: [['Government of BC, Garlic production guide', 'Canada', 'https://www2.gov.bc.ca/gov/content/industry/agriculture-seafood/animals-and-crops/crop-production/vegetables-production-guides/garlic'], ['Government of Ontario, Garlic production', 'Canada', 'https://www.ontario.ca/page/garlic-production']] }
];
// Web addresses that only governments, universities and world bodies use, by region.
const RSITES = { ca: ['Canada', ['gc.ca', 'canada.ca', 'gov.bc.ca', 'alberta.ca', 'ontario.ca', 'ubc.ca', 'uoguelph.ca', 'usask.ca', 'ualberta.ca']], us: ['United States', ['edu', 'gov']], eu: ['UK and Europe', ['ac.uk', 'gov.uk', 'europa.eu', 'wur.nl', 'inrae.fr', 'teagasc.ie']], au: ['Australia and NZ', ['edu.au', 'gov.au', 'ac.nz', 'govt.nz']], ot: ['Asia, Africa, Americas', ['ac.in', 'gov.in', 'ac.jp', 'go.jp', 'ac.za', 'gov.za', 'embrapa.br']], un: ['World bodies', ['fao.org', 'cgiar.org', 'who.int']] };
const RALL = ['gc.ca', 'canada.ca', 'gov.bc.ca', 'ubc.ca', 'uoguelph.ca', 'edu', 'gov', 'ac.uk', 'gov.uk', 'europa.eu', 'wur.nl', 'edu.au', 'gov.au', 'govt.nz', 'ac.in', 'ac.jp', 'ac.za', 'embrapa.br', 'fao.org', 'cgiar.org'];
const rsUrl = (q, k) => 'https://www.google.com/search?q=' + encodeURIComponent(q.trim() + ' (' + (k === 'all' ? RALL : RSITES[k][1]).map((x) => 'site:' + x).join(' OR ') + ')');
const rsFind = (q) => { const l = q.toLowerCase().split(/[^a-z]+/).filter((x) => x.length > 2 && !['how', 'the', 'can', 'and', 'for', 'when', 'what', 'why', 'does', 'with', 'should', 'use', 'plant', 'harvest', 'planting'].includes(x)); return RES.map((r) => ({ r, n: l.filter((x) => r.w.split(' ').some((y) => y === x || (x.length > 3 && y.startsWith(x)) || (y.length > 3 && x.startsWith(y)))).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).map((x) => x.r); };
// ---- Storing: checkboxes, and tested ways to keep each crop. how = [method, what to do, page] ----
const STO = (() => {
  const N = 'https://nchfp.uga.edu/how/', F = (p) => N + 'freeze/' + p + '/', V = 'vegetable/freezing-', R = 'fruits/freezing-', CV = N + 'can/canning-vegetables-and-vegetable-products/', CF = N + 'can/canning-fruits-and-fruit-products/', PV = N + 'pickle/vegetable-pickles/', J = N + 'make-jam-jelly/', DV = 'https://extension.colostate.edu/resource/drying-vegetables/', LE = N + 'dry/recipes/vegetable-leathers/', FL = N + 'dry/recipes/fruit-leathers/', DF = 'https://uaf.edu/ces/publications/database/food/files/pdfs/FNH-00745_Drying-Fruit-Vegetable-08-02-24.pdf', KP = 'https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/harvesting-and-storing-home-garden-vegetables', AP = 'https://extension.oregonstate.edu/catalog/fs-147-picking-storing-apples-pears', GA = 'https://extension.oregonstate.edu/food/preservation/preserving-garlic', FR = N.replace('how/', '') + 'blog/fresh-not-frozen';
  const BOX = [['fresh', 'Eaten fresh'], ['can', 'Canned'], ['freeze', 'Frozen'], ['dry', 'Dried'], ['cellar', 'Root cellar'], ['pickle', 'Pickled'], ['ferment', 'Fermented'], ['jam', 'Jam or sauce'], ['fdry', 'Freeze-dried'], ['gift', 'Shared or sold']];
  const PC = 'Needs a pressure canner. A boiling water bath is not safe for this.', BL = 'Blanch, cool quickly, then freeze.', fr = (p, t) => ['freeze', t || BL, F(p)], dr = (t) => ['dry', t, DV], pc = (p, t) => ['can', (t ? t + ' ' : '') + PC, CV + p + '/'];
  const X = {
    tomato: { how: [['can', 'Boiling water canner, with lemon juice or citric acid added to every jar.', N + 'can/how-do-i-can-tomatoes/tomato-acidification-directions/'], fr(V + 'tomatoes', 'Freeze whole or cooked. Best for sauces and soup.'), dr('Peel, slice and dry until crisp.'), ['jam', 'Spiced tomato jam sets with pectin.', J + 'jams/tomato-jam-spiced-pectin/'], ['pickle', 'Use up green ones as dill pickles.', PV + 'kosher-style-dill-green-tomato-pickles/']], idea: ['Tomato leather', 'Cook tomatoes down to a thick puree, spread it thin and dry it at 60 °C. Tear off strips for soup.', LE] },
    pepper: { how: [fr(V + 'bell-or-sweet-peppers', 'Cut and freeze. No long preparation.'), dr('Cut in strips and dry until brittle.'), pc('peppers'), ['pickle', 'Marinate or pickle in vinegar.', PV + 'marinated-peppers/']], idea: ['Golden pepper jelly', 'A sweet and tangy jelly for cheese or roast meat.', J + 'jellies/golden-pepper-jelly/'] },
    eggplant: { no: 'No tested home canning method was found.', how: [fr(V + 'eggplant'), dr('Blanch thin slices, then dry until leathery.')], idea: ['Dried eggplant slices', 'Dry 6 mm slices, then soak them for stews and pasta.', DV] },
    cucumber: { no: 'Can them only as pickles.', nof: 'They turn limp after thawing.', how: [['pickle', 'Quick dill or bread and butter pickles.', N + 'pickle/cucumber-pickles/quick-fresh-pack-dill-pickles/'], ['ferment', 'Dill pickles soured slowly in salt brine.', N + 'ferment/recipes/dill-pickles/']], idea: ['Fermented dill pickles', 'Time in salt brine makes most of the sour taste, instead of a lot of vinegar.', N + 'ferment/recipes/dill-pickles/'] },
    squash: { warn: 'Never can zucchini or mashed pumpkin. Freeze them instead.', how: [['cellar', 'Winter squash only. Cool and dry at 10 to 15 °C, 2 to 6 months.', KP], fr(V + 'summer-squash'), dr('Dry thin slices until brittle.'), pc('pumpkins-and-winter-squash-cubed', 'Winter squash in cubes only.'), ['pickle', 'Bread and butter zucchini.', PV + 'pickled-bread-and-butter-zucchini/']], idea: ['Zucchini in pineapple juice', 'Mild zucchini takes on the pineapple flavour, and it has a tested canning recipe.', CF + 'zucchini-pineapple/'] },
    melon: { no: 'Can melon only as pickles, with a tested recipe.', how: [fr(R + 'melons', 'Freeze in pieces and eat while still a little icy.'), ['pickle', 'Spiced cantaloupe pickles.', N + 'pickle/fruit-pickles/cantaloupe-pickles/']], idea: ['Watermelon rind pickles', 'Turns the part you would compost into a sweet pickle.', N + 'pickle/fruit-pickles/watermelon-rind-pickles/'] },
    corn: { how: [fr(V + 'corn', 'Blanch first. Freeze on the cob or as kernels.'), dr('Blanch, cut off the kernels and dry until brittle.'), pc('corn-whole-kernel')], idea: ['Corn relish', 'A tangy pickled relish, with a tested recipe.', N + 'pickle/relishes-salads/pickled-corn-relish/'] },
    potato: { how: [['cellar', 'Dark, damp and near 4 °C, about 6 months. Keep away from apples.', KP], dr('Blanch slices 7 minutes and dry until brittle.'), fr(V + 'new-irish-potatoes'), pc('potatoes-white-cubed-or-whole')], idea: ['Dried potato slices', 'Light to store, and ready to soak for scalloped potatoes or soup.', DV] },
    broccoli: { no: 'No tested home canning method was found.', how: [fr(V + 'broccoli'), dr('Blanch, then dry until crisp.')], idea: ['Dried broccoli', 'Crumble it into soup, eggs or rice.', DV] },
    cabbage: { no: 'Can it only as sauerkraut or relish.', how: [['cellar', 'Cold and damp at 0 to 4 °C, up to 5 months.', KP], ['ferment', 'Sauerkraut needs only cabbage and salt.', N + 'ferment/recipes/sauerkraut/'], fr(V + 'cabbage-or-chinese-cabbage', 'Blanch and freeze. Good for cooked dishes.'), dr('Blanch thin strips and dry until brittle.')], idea: ['Sauerkraut', 'Shred, salt and pack it down. Weigh the cabbage so the salt is right.', N + 'ferment/recipes/sauerkraut/'] },
    cauliflower: { no: 'Can it only as pickles.', how: [fr(V + 'cauliflower'), ['pickle', 'Pickle the florets in spiced vinegar.', PV + 'pickled-cauliflower-or-brussel-sprouts/'], dr('Blanch small pieces and dry until brittle.')], idea: ['Fall garden relish', 'Uses up mixed vegetables at the end of the season.', N + 'pickle/relishes-salads/fall-garden-relish/'] },
    kale: { how: [fr(V + 'greens-including-spinach'), dr('Blanch and dry until crisp.'), pc('spinach-and-other-greens')], idea: ['Kale flakes', 'Dry it crisp, then crush it to stir into soup or eggs.', DV] },
    lettuce: { no: 'Lettuce cannot be canned.', nof: 'It turns limp after thawing.', how: [['fresh', 'Keeps about a week, cold and damp.', KP]] },
    radish: { no: 'No tested home canning method was found.', how: [['cellar', 'Tops off, cold and damp at 0 to 4 °C, about a month.', KP]], idea: ['Grow winter radishes', 'These are the kind suited to a root cellar. Sow some for fall.', 'https://extension.missouri.edu/publications/mp562'] },
    spinach: { how: [fr(V + 'greens-including-spinach'), dr('Blanch and dry until crisp.'), pc('spinach-and-other-greens')], idea: ['Spinach flakes', 'Dry it crisp, then crush it into pasta dough or soup.', DV] },
    chard: { how: [fr(V + 'greens-including-spinach'), dr('Blanch the leaves and dry until crisp.'), pc('spinach-and-other-greens')], idea: ['Chard flakes', 'Dry the leaves crisp and crush them for soup.', DV] },
    beet: { how: [['cellar', 'Tops off, cold and damp at 0 to 4 °C, up to 5 months.', KP], ['pickle', 'Pickled beets in spiced vinegar.', PV + 'pickled-beets/'], fr(V + 'beets', 'Cook until tender, then freeze.'), dr('Cook first, then dry thin strips.'), pc('beets-whole-cubed-or-sliced')], idea: ['Dried beet strips', 'Cook, slice thinly and dry until brittle. Grind some for a natural red colour.', DV] },
    carrot: { how: [['cellar', 'Tops off, cold and damp at 0 to 4 °C, up to 8 months.', KP], fr(V + 'carrots'), dr('Blanch thin slices and dry until brittle.'), pc('carrots-sliced-or-diced')], idea: ['Pickled carrots', 'Crunchy sticks in vinegar, with a tested canning recipe.', PV + 'pickled-carrots/'] },
    onion: { how: [['cellar', 'Cure 2 to 4 weeks, then keep cold and dry, 4 months or more.', KP], dr('Dry thin slices until very brittle.'), fr(V + 'onions', 'Freeze for cooking. Some flavour is lost.'), ['pickle', 'Pickle small ones whole.', PV + 'pickled-pearl-onions/']], idea: ['Pepper and onion relish', 'Uses up onions that will not keep, such as soft or thick-necked ones.', N + 'pickle/relishes-salads/pickled-pepper-onion-relish/'], no: 'Can them only as pickles or relish.' },
    leek: { no: 'No tested home canning method was found.', how: [['cellar', 'Cold and very damp, at 0 to 4 °C.', 'https://extension.missouri.edu/publications/mp562']] },
    garlic: { warn: 'Never keep garlic in oil at room temperature. In the fridge it is safe for 4 days, then freeze it.', no: 'No tested home canning method was found for plain garlic.', how: [['cellar', 'Cool, dry and airy. Hardneck keeps up to 6 months, softneck up to 9.', GA], ['freeze', 'Chop it, or freeze whole unpeeled cloves.', GA], ['dry', 'Slice and dry at 60 °C until crisp.', GA], ['pickle', 'Peeled cloves in plain vinegar, kept in the fridge.', GA]], idea: ['Your own garlic powder', 'Dry slices until crisp, then grind. For garlic salt, mix 1 part with 4 parts salt.', GA] },
    pea: { how: [fr(V + 'green-peas', 'Shell, blanch and freeze the day you pick.'), dr('Blanch and dry until hard and wrinkled.'), pc('peas-green-or-english-shelled')], idea: ['Dried peas for soup', 'Blanch and dry shelled peas until hard.', DV] },
    bean: { how: [fr(V + 'beans-green-snap-or-wax'), pc('beans-snap-and-italian-pieces-green-and-wax'), dr('Blanch pieces and dry until brittle.'), ['pickle', 'Dilled beans, safe in a boiling water canner.', PV + 'dilled-beans/']], idea: ['Dilled beans', 'Crisp beans in dill vinegar. No pressure canner needed.', PV + 'dilled-beans/'] },
    strawberry: { no: 'Whole strawberries do not can well. Make jam.', how: [fr(R + 'strawberries', 'Freeze whole on a tray, then bag.'), ['jam', 'Cooked jam with pectin.', J + 'jams/strawberry-jam-pectin/'], ['dry', 'Dry slices, or whole small ones.', DF]], idea: ['Uncooked freezer jam', 'Tastes like fresh fruit, because it is never boiled. Keep it in the freezer.', J + 'jams/berry-jam-uncooked/'] },
    raspberry: { how: [fr(R + 'raspberries', 'Freeze on a tray, then bag.'), ['jam', 'Jam without added pectin.', J + 'jams/berry-jams-without-pectin/'], ['can', 'Whole berries in a boiling water canner.', CF + 'berries-whole/']], idea: ['Berry syrup', 'For pancakes, soda or yogurt, and it can be canned.', CF + 'berry-syrup/'] },
    blackberry: { how: [fr(R + 'blackberries-or-dewberries', 'Freeze on a tray, then bag.'), ['jam', 'Jam with pectin.', J + 'jams/blackberry-jam-pectin/'], ['can', 'Whole berries in a boiling water canner.', CF + 'berries-whole/']], idea: ['Berry leather', 'Puree, spread thin and dry. Mix in applesauce to keep it soft.', FL] },
    blueberry: { how: [fr(R + 'blueberries-or-huckleberries', 'Freeze on a tray, then bag.'), ['can', 'Whole berries in a boiling water canner.', CF + 'berries-whole/'], ['dry', 'Dry whole until no moisture shows.', DF]], idea: ['Spiced blueberry and peach jam', 'Two summer crops in one jar.', J + 'jams/blueberry-peach-jam-spiced-without-pectin/'] },
    currant: { how: [fr(R + 'currants', 'Freeze on a tray, then bag.'), ['can', 'Whole berries in a boiling water canner.', CF + 'berries-whole/']], idea: ['Blueberry and currant jam', 'Sets without added pectin.', J + 'jams/blueberry-currant-jam-without-pectin/'] },
    apple: { how: [['cellar', 'Just above freezing. Early kinds keep 2 months, late kinds 4 to 6. Keep away from potatoes.', AP], ['can', 'Applesauce or slices in a boiling water canner.', CF + 'applesauce/'], fr(R + 'apples', 'Slice, treat against browning and freeze for pies.'), ['dry', 'Slice in rings and dry until leathery.', DF], ['jam', 'Apple butter cooks down slowly with spice.', CF + 'apple-butter/']], idea: ['Apple chutney', 'Sweet, sour and spiced. Good with your own pork.', N + 'pickle/chutneys/apple-chutney/'] },
    pear: { how: [['cellar', 'Just above freezing. Bartlett keeps 1 month, late kinds 4 or more. Then ripen indoors.', AP], ['can', 'Halves in a boiling water canner.', CF + 'pears-halved/'], ['dry', 'Slice and dry until leathery.', DF], fr(R + 'pears', 'Heat briefly in syrup, then freeze.')], idea: ['Pear relish', 'A tangy relish, and a good use for a big crop.', N + 'pickle/relishes-salads/pear-relish/'] },
    plum: { how: [['can', 'Halved or whole, in a boiling water canner.', CF + 'plums-halved-or-whole/'], fr(R + 'plums', 'Halve, pit and freeze.'), ['jam', 'Jam without added pectin.', J + 'jams/plum-jam-without-pectin/']], idea: ['Plum conserve', 'A thick preserve for cheese or baking.', J + 'conserves/plum-conserve/'] },
    apricot: { how: [['can', 'Halves in a boiling water canner.', CF + 'apricots-halved-or-sliced/'], ['dry', 'Halve, treat against browning and dry until leathery.', DF], fr(R + 'apricots', 'Halve, treat against browning and freeze.'), ['jam', 'Jam without added pectin.', J + 'jams/apricot-jam-without-pectin/']], idea: ['Apricot leather', 'Puree with a little lemon, spread thin and dry. Freeze the rolls to keep them a year.', FL] },
    peach: { how: [['can', 'Yellow peaches only, in a boiling water canner. White ones are not acidic enough.', CF + 'peaches-halved-or-sliced/'], fr(R + 'peaches-or-nectarines', 'Peel, slice, treat against browning and freeze.'), ['jam', 'Peach jam with pectin.', J + 'jams/peach-jam-pectin/']], idea: ['Peach and apple salsa', 'A tested canning recipe that uses several of your crops.', N + 'can/canning-salsa/peach-apple-salsa/'] }
  };
  const WAYS = [['Root cellar', 'Roots and cabbage like it cold and damp. Onions and garlic like it cold and dry. Keep apples and pears away from the vegetables, because they make potatoes sprout.', 'https://extension.missouri.edu/publications/mp562', 'University of Missouri'], ['Freezing', 'The easiest start. Most vegetables need a quick boil first, called blanching.', N + 'freeze', 'National Center for Home Food Preservation'], ['Drying', 'About 60 °C in a dehydrator or oven. Dried food keeps 4 to 12 months somewhere cool and dark.', 'https://extension.umn.edu/food/preparing/cooking-at-home/food-preservation/drying', 'University of Minnesota'], ['Canning', 'Fruit, jam and pickles can go in a boiling water bath. Plain vegetables need a pressure canner. Use jars within a year.', 'https://www.canada.ca/en/health-canada/services/general-food-safety-tips/home-canning-safety.html', 'Health Canada'], ['Fermenting', 'Salt and time turn cabbage into sauerkraut and cucumbers into sour pickles.', N + 'ferment', 'National Center for Home Food Preservation'], ['Freeze-drying', 'Needs a home machine, and keeps food light and crisp. It does not kill germs, so handle food as you would fresh.', 'https://extension.umn.edu/preserving-and-preparing/freeze-drying-food', 'University of Minnesota']];
  // Example ticks for the made-up harvest.
  const EX = { '2026|tomato': ['fresh', 'can', 'jam'], '2026|potato': ['cellar'], '2026|carrot': ['cellar', 'freeze'], '2026|garlic': ['cellar', 'dry'], '2026|apple': ['fresh', 'cellar'], '2026|strawberry': ['fresh', 'jam'], '2026|bean': ['freeze', 'pickle'], '2025|apple': ['cellar'], '2025|potato': ['cellar'] };
  return { BOX, X, WAYS, EX };
})();
// Seedling counts. kg: fresh kilograms available per person per year in Canada, before waste (2025 vegetables, 2023 potatoes, 2009 melons and fruit).
// put: frozen and canned kilograms per person (2009). y: pounds per 10 ft of row, sp: inches between plants, rs: inches between rows, g: lowest allowed germination %, mo: months eaten fresh.
const SEED = {
  V: {
    tomato: { kg: 6.44, put: 3.70, y: 30, sp: 24, rs: 43, g: 75 }, pepper: { kg: 4.17, y: 11.5, sp: 18, rs: 33, g: 55 }, eggplant: { kg: 0.75, y: 11, sp: 21, rs: 36, g: 60 },
    cucumber: { kg: 2.15, y: 9, sp: 15, rs: 60, g: 80, mo: 5 }, squash: { kg: 2.53, y: 45, sp: 36, rs: 66, g: 75, note: 'The eating figure includes pumpkins. The count is small because one plant can give a lot. Grow at least one summer and one winter type.' },
    melon: { kg: 2.99, y: 20, sp: 30, rs: 75, g: 75, old: 1, note: 'Counted as cantaloupes.' }, broccoli: { kg: 2.64, y: 5, sp: 18, rs: 27, g: 75 }, cabbage: { kg: 3.98, y: 17.5, sp: 15, rs: 27, g: 75 },
    cauliflower: { kg: 1.44, y: 9, sp: 18, rs: 30, g: 75 }, kale: { kg: 0.56, y: 6, sp: 18, rs: 27, g: 75 }, lettuce: { kg: 7.24, y: 5, sp: 12, rs: 14, g: 80, mo: 6, note: 'Start a few every two weeks, not all at once.' },
    spinach: { kg: 0.67, y: 5, sp: 4, rs: 9, g: 60 }, chard: { kg: 0.67, y: 10, sp: 9, rs: 24, g: 65, guess: 1, note: 'No eating figure was found for chard, so this assumes you eat as much as spinach.' },
    onion: { kg: 9.38, y: 8.5, sp: 3, rs: 15, g: 70, note: 'You can sow several seeds in each cell and plant them out as a clump.' }, leek: { kg: 0.19, y: 7.5, sp: 5, rs: 21, g: 60 },
    corn: { kg: 2.27, put: 1.89, y: 8.5, sp: 9, rs: 30, g: 75, d: 'seeds' }, potato: { kg: 55.56, y: 15, sp: 14, rs: 33, g: 100, d: 'seed pieces', note: 'The eating figure includes fries and chips.' },
    radish: { kg: 0.28, y: 4, sp: 1, rs: 9, g: 75, mo: 6, d: 'seeds' }, beet: { kg: 1.02, y: 9, sp: 2.5, rs: 15, g: 65, d: 'seeds' }, carrot: { kg: 6.66, y: 8.5, sp: 1.75, rs: 9, g: 55, d: 'seeds' },
    garlic: { kg: 0.59, y: 4, sp: 6, rs: 12, g: 100, d: 'cloves' }, pea: { kg: 0.20, put: 1.49, y: 4, sp: 2.5, rs: 21, g: 80, d: 'seeds' }, bean: { kg: 0.73, put: 1.27, y: 4, sp: 2, rs: 30, g: 70, d: 'seeds' }
  },
  // Fruit: per is pounds from one plant or tree, once it is grown.
  F: [
    ['apple', 12.08, 168, ''], ['pear', 2.19, 126, ''], ['peach', 1.18, 168, ''], ['plum', 0.74, 100, ''], ['apricot', 0.14, 0, 'No yield figure was found for apricots, but one grown tree should cover this.'],
    ['strawberry', 3.29, 1.5, ''], ['blueberry', 1.16, 5, 'Plant at least two varieties for better fruit set.'], ['raspberry', 1.10, 4, 'The eating figure is frozen raspberries plus all fresh berries sold as "other", so it is a rough one.'],
    ['blackberry', 0, 7.5, 'No separate eating figure found.'], ['currant', 0, 0, 'No separate eating or yield figure found.']
  ],
  calc(id, fam, extra, put) {
    const v = SEED.V[id], lb = (v.kg * (v.mo || 12) / 12 + (put ? v.put || 0 : 0)) * fam * 2.2046, need = Math.max(1, Math.ceil(lb / (v.y / 120 * v.sp) - 1e-6));
    const start = extra ? Math.max(need + 1, Math.ceil(need * (1 + extra / 100) - 1e-6)) : need;
    return { v, lb, need, start, over: Math.round((start / need - 1) * 100), seeds: Math.ceil(start / (v.g / 100) - 1e-6), row: need * v.sp / 12, bed: need * v.sp / 12 * v.rs / 48 };
  }
};
// ---- Daily to do list ----
// g: group (g garden, f fruit, a pigs and chickens, b bees). a, b: first and last day, as [month, day] or ['L' or 'F', weeks from last or first frost].
// ev: 0 = once a season, 1 = every day, more = comes back after that many days. go: the page it opens.
const TODO = (() => {
  const l = [], t = (g, ev, a, b, n, w, go) => l.push({ id: 't' + l.length, g, ev, a, b, n, w, go });
  const YR = [[1, 1], [12, 31]], COLD = [[11, 15], [3, 15]], WARM = [[3, 16], [11, 14]], pig = ['animal', 'pig'], hen = ['animal', 'hen'], bee = ['animal', 'bee'], tab = (x) => ['tab', x];
  // Every day
  t('a', 1, ...WARM, 'Pigs: fresh water and feed', '', pig); t('a', 1, ...COLD, 'Pigs: feed, and water that has not frozen', 'Pigs eat more in the cold. Break or thaw any ice.', pig);
  t('a', 1, ...YR, 'Pigs: all up, eating and moving well', '', pig);
  t('a', 1, ...WARM, 'Chickens: fresh water and feed', '', hen); t('a', 1, ...COLD, 'Chickens: feed, and water that has not frozen', 'They should never go more than about 10 hours without water.', hen);
  t('a', 1, ...YR, 'Chickens: eggs and coop check', '', hen);
  t('a', 1, [6, 15], [8, 31], 'Pigs: shade and a wet spot ready', 'Pigs cannot sweat. Check them again in the afternoon.', pig);
  t('a', 1, [4, 1], [11, 30], 'Shut the chickens in and lock up feed at night', 'Bears are awake.', hen);
  t('g', 1, [2, 15], [5, 31], 'Check your seedlings', 'Damp but not soggy, with moving air and strong light.', tab('seed'));
  t('g', 1, [4, 1], [9, 30], 'Greenhouses: open for air, close for cold nights', '', tab('house'));
  t('g', 1, [6, 1], [9, 15], 'Check the beds for water', 'Water early in the morning, deeply, at the soil.', tab('water'));
  t('f', 1, [4, 5], [5, 28], 'Check tonight’s low for the blossoms', 'Open flowers are hurt at about -2 to -3 °C. Have sheets ready for small trees.', tab('orchard'));
  t('f', 1, [7, 10], [10, 31], 'Pick up fallen fruit', 'It draws bears and shelters pests.', tab('orchard'));
  // Comes back
  t('g', 14, [11, 1], [3, 31], 'Check stored potatoes, squash and apples', 'Take out anything soft before it spoils the rest.', tab('storing'));
  t('g', 7, [4, 15], [9, 30], 'Weed while the weeds are small', '');
  t('g', 7, [5, 15], [9, 15], 'Look under leaves for cabbage worms and aphids', 'Pick worms off. Knock aphids off with water.', ['pest', 'cworm']);
  t('g', 14, ['L', -4], [8, 1], 'Start another small batch of lettuce', 'Little and often beats one big sowing.', ['crop', 'lettuce']);
  t('g', 3, [7, 5], ['F', 0], 'Pick beans, cucumbers and zucchini', 'Picking often keeps them coming.', ['log', 'pick']);
  t('g', 7, [7, 15], [10, 15], 'Freeze, can or dry the extra', 'See what suits each crop.', tab('storing'));
  t('f', 7, [12, 1], [3, 15], 'Check trunk guards after snow', 'Voles and mice chew bark under the snow.', tab('orchard'));
  t('f', 7, [6, 15], [9, 15], 'Check apples and pears for codling moth', 'Remove any fruit with a hole in it.', ['pest', 'codling']);
  t('f', 3, [6, 10], [7, 15], 'Pick ripe strawberries', 'Fruit left on the plant rots.', ['berry', 'strawberry']);
  t('a', 7, ...COLD, 'Top up dry bedding for pigs and chickens', 'Deep straw for the pigs. Keep the coop vents open to let damp air out.', pig);
  t('a', 7, [3, 16], [11, 14], 'Walk the pig and garden fences', 'Fix gaps the day you find them.', pig);
  t('a', 28, ...YR, 'Check hens for mites and lice', 'Part the feathers near the vent.', hen);
  t('a', 28, [5, 1], [10, 31], 'Move the pigs to fresh ground, if you can', 'It breaks the worm cycle.', pig);
  t('b', 14, [12, 1], [2, 28], 'Hives: clear the entrance and check the weight', 'Tip the hive gently. Do not open it.', bee);
  t('b', 14, [4, 8], [6, 17], 'Hives: look inside', 'From May, look for queen cells, an early sign of swarming.', bee);
  t('b', 14, [6, 18], [8, 7], 'Hives: check room for honey', 'Add a box as they fill.', bee);
  // Garden, once a season
  t('g', 0, [12, 1], [1, 31], 'Plan which crops go in each bed', 'Move each plant family to a new bed.', tab('beds'));
  t('g', 0, [12, 15], [2, 10], 'Order seeds', 'The Seedlings page shows how many you need.', tab('seed'));
  t('g', 0, [12, 1], [2, 15], 'Clean and sharpen tools', 'Wipe pruners with rubbing alcohol.');
  t('g', 0, [1, 15], [2, 25], 'Set up lights, trays and potting mix', 'Peppers, eggplant, onions and leeks go first.', tab('seed'));
  t('g', 0, ['L', -7], ['L', -2], 'Send soil samples to a lab', 'Sample once the ground thaws.', tab('soil'));
  t('g', 0, ['L', -6], ['L', -1], 'Spread compost on the beds', 'Work it into the top few inches.', tab('soil'));
  t('g', 0, ['L', -5], ['L', 2], 'Toughen up seedlings before they go out', 'A couple of hours outside in shelter, then more each day.');
  t('g', 0, ['L', -5], ['L', 2], 'Keep frost cover handy', 'About one spring in three has a later frost.');
  t('g', 0, ['L', -3], ['L', 1], 'Turn on and check the irrigation', '', tab('water'));
  t('g', 0, ['L', 1], ['L', 5], 'Put up supports for tomatoes, peas and climbing beans', '');
  t('g', 0, ['L', 5], ['L', 9], 'Feed hungry crops', 'About a month after planting, if they look weak or the soil test says so.', tab('soil'));
  t('g', 0, ['L', 4], ['L', 9], 'Mound soil around the potatoes', '', ['crop', 'potato']);
  t('g', 0, [6, 10], [7, 15], 'Mulch the beds', 'It holds water in and weeds down.');
  t('g', 0, [7, 1], [7, 31], 'Sow beets, carrots, kale and lettuce for fall', '', ['crop', 'beet']);
  t('g', 0, [8, 15], [9, 5], 'Trim the tops off tomatoes', 'The plant ripens the fruit it already has.', ['crop', 'tomato']);
  t('g', 0, [8, 15], [9, 25], 'Sow cover crops in empty beds', '', tab('beds'));
  t('g', 0, [9, 1], [10, 15], 'Dig potatoes once the tops die back', 'Store them in the dark at about 4 °C.', ['log', 'pick']);
  t('g', 0, [9, 5], ['F', 1], 'Bring in the winter squash', 'Pick when the spot on the ground turns cream or gold.', ['log', 'pick']);
  t('g', 0, ['F', -2], ['F', 2], 'Cover or pick tender crops before frost', 'Green tomatoes ripen indoors.', ['crop', 'tomato']);
  t('g', 0, [9, 20], [10, 31], 'Mulch carrots and beets for winter picking', '', ['crop', 'carrot']);
  t('g', 0, [10, 1], [10, 31], 'Drain the irrigation and store hoses', 'Do it before a hard freeze.');
  t('g', 0, [10, 1], [11, 10], 'Clear old plants and clean the greenhouses', 'Compost only what looks healthy.');
  t('g', 0, [10, 20], [11, 30], 'Look back over the season', 'Your farm log adds up the harvest.', ['log', 'sum']);
  // Fruit, once a season
  t('f', 0, [11, 1], [3, 31], 'Prune apples and pears', 'Pick a dry day, before the buds open.', ['tree', 'apple']);
  t('f', 0, [2, 15], [3, 31], 'Prune raspberries and blueberries', 'Take out dead and weak canes.', ['berry', 'raspberry']);
  t('f', 0, [3, 1], [3, 31], 'Prune currants and gooseberries', '', ['berry', 'currant']);
  t('f', 0, [3, 10], [4, 4], 'Prune apricots before the buds open', '', ['tree', 'apricot']);
  t('f', 0, [3, 18], [4, 14], 'Prune peaches before the buds open', '', ['tree', 'peach']);
  t('f', 0, [3, 26], [4, 21], 'Prune plums before the buds open', '', ['tree', 'plum']);
  t('f', 0, [4, 1], [4, 30], 'Give the berries compost', '', ['berry', 'raspberry']);
  t('f', 0, [5, 5], [5, 27], 'Thin apricots', 'When fruit is about 2 cm across.', ['tree', 'apricot']);
  t('f', 0, [5, 28], [6, 20], 'Bag apples and pears, and wrap the trunks', 'Bag before fruit reaches 3 cm. Cardboard around the trunk traps codling moth.', ['pest', 'codling']);
  t('f', 0, [6, 1], [6, 30], 'Thin apples, pears, plums and peaches', 'One apple or pear in each cluster.', ['tree', 'apple']);
  t('f', 0, [6, 20], [7, 15], 'Net the blueberries', 'Before the birds find them.', ['berry', 'blueberry']);
  t('f', 0, [7, 12], [8, 15], 'Pick apricots', '', ['tree', 'apricot']); t('f', 0, [7, 25], [9, 5], 'Pick peaches', '', ['tree', 'peach']);
  t('f', 0, [7, 16], [8, 20], 'Tidy the strawberry bed after harvest', 'Clip the plants, rake out old leaves and cut runners.', ['berry', 'strawberry']);
  t('f', 0, [8, 1], [9, 15], 'Cut out raspberry canes that have fruited', '', ['berry', 'raspberry']);
  t('f', 0, [8, 15], [9, 30], 'Pick pears', '', ['tree', 'pear']); t('f', 0, [8, 28], [9, 30], 'Pick plums', '', ['tree', 'plum']); t('f', 0, [9, 1], [10, 24], 'Pick apples', 'Store good ones at about 4 °C.', ['tree', 'apple']);
  t('f', 0, [10, 10], [11, 30], 'Rake up leaves and dried fruit under the trees', 'Pests spend the winter there.', tab('orchard'));
  t('f', 0, [10, 15], [11, 25], 'Fit trunk guards before snow', '6 mm wire mesh, sunk 5 to 10 cm into the soil.', tab('orchard'));
  t('f', 0, [11, 1], [11, 30], 'Mulch the berries for winter', '', tab('berries'));
  // Animals and bees, once a season
  t('a', 0, [1, 5], [2, 28], 'Decide on spring chicks and piglets', 'Work out how many, and reserve them early.', tab('animals'));
  t('a', 0, [3, 15], [4, 10], 'Switch on the electric fence, if you have one', 'Bears start to leave their dens around April.', tab('animals'));
  t('a', 0, [4, 10], [5, 15], 'Move the chicken run to fresh ground', '', hen);
  t('a', 0, [5, 15], [6, 30], 'Book the abattoir, if you raise pigs for meat', 'Spaces fill early.', pig);
  t('a', 0, [9, 15], [10, 31], 'Decide on a winter light for the hens', 'They need 14 to 16 hours of light to keep laying. A winter rest is fine too.', hen);
  t('a', 0, [10, 10], [11, 14], 'Get ready for frozen water', 'Set up heated waterers and bring in dry straw.', tab('animals'));
  t('b', 0, [12, 1], [1, 31], 'Order bees, queens and equipment', '', bee);
  t('b', 0, [3, 1], [3, 31], 'Check that your hives are registered', 'BC requires it for every beekeeper and every hive site.', bee);
  t('b', 0, [3, 15], [4, 15], 'Feed spring syrup if stores are low', 'Equal sugar and water.', bee);
  t('b', 0, [5, 10], [5, 31], 'Add the first honey box', '', bee);
  t('b', 0, [6, 1], [6, 20], 'Set out water for the bees', 'A shallow dish with stones to stand on.', bee);
  t('b', 0, [8, 8], [8, 31], 'Take off the honey', 'Leave the bees their winter share.', bee);
  t('b', 0, [8, 15], [9, 20], 'Treat for mites if the count is over the limit', 'The bee page has a count checker.', bee);
  t('b', 0, [9, 5], [10, 25], 'Feed hives for winter', 'Aim for 50 to 80 lb of stored honey each. Finish by late October.', bee);
  t('b', 0, [11, 1], [11, 25], 'Wrap the hives and fit mouse guards', '', bee);
  [[3, 20], [4, 15], [5, 12], [6, 10], [7, 10], [8, 5], [9, 5], [10, 5]].forEach(([m, d]) => t('b', 0, [m, d - 4], [m, d + 6], 'Count varroa mites', m === 8 ? 'The most important count of the year.' : 'Shake about 300 bees in icing sugar.', bee));
  const OSU = 'https://extension.oregonstate.edu/';
  return { l, G: [['g', 'Garden', '#D5E2BC'], ['f', 'Fruit', '#F4CDB8'], ['a', 'Pigs and chickens', '#CFE0E6'], ['b', 'Bees', '#F8E2A6']], src: [['Oregon State University, garden jobs by month', OSU + 'collection/monthly-garden-calendars'], ['Oregon State University, cold inland gardens', OSU + 'catalog/pub/em-9473-central-oregon-vegetable-garden-calendar'], ['Michigan State University, pigs in winter', 'https://www.canr.msu.edu/news/management-over-medication-wintering-your-small-swine-facility'], ['University of Illinois, chickens in winter', 'https://extension.illinois.edu/blogs/know-how-know-more/2020-12-12-how-care-backyard-chickens-winter'], ['WildSafeBC, black bears', 'https://wildsafebc.com/species/black-bear/'], ['Government of BC, beekeeping calendar', BC + 'api_fs103.pdf']] };
})();
// ---- Research: plant identifier. The app cannot read a photo yet, so these three answers are examples. ----
// Match percentages are made up. The plant facts come from the linked pages (read 24 December 2026).
const PID = (() => { const gov = 'https://www2.gov.bc.ca/assets/gov/environment/plants-animals-and-ecosystems/invasive-species/alerts/';
  return { ex: [
    { id: 'lamb', t: 'Garden weed', n: 'Lamb’s-quarters', l: 'Chenopodium album', m: 88, tag: 'Weed', bg: '#F8E2A6', know: ['The newest leaves have a dusty white coat.', 'It grows fast and comes back only from seed.'], act: ['Pull or hoe it while it is small.', 'Do not let it set seed.'], alt: [['Spreading orache', 'Atriplex patula', 7]], src: ['University of Maryland, lambsquarter', 'https://extension.umd.edu/resource/lambsquarter'] },
    { id: 'tansy', t: 'Pasture plant', n: 'Tansy ragwort', l: 'Jacobaea vulgaris', m: 81, tag: 'Harms animals', bg: '#F4CDB8', know: ['Yellow daisy flowers with 10 to 15 petals, in clusters at the top.', 'The leaves are deeply cut and ruffled, and smell bad when crushed.', 'It damages the liver of livestock, and the harm builds up.'], act: ['Keep animals away from it.', 'Do not dig or mow it first. Broken roots grow back.', 'Report it to the province.'], alt: [['Common tansy', 'Tanacetum vulgare', 12]], src: ['Government of BC, tansy ragwort alert', gov + 'tansy_ragwort.pdf'] },
    { id: 'hemlock', t: 'Looks like carrot', n: 'Poison hemlock', l: 'Conium maculatum', m: 74, tag: 'Deadly', bg: '#F4CDB8', know: ['Hollow, hairless stems with purple-red blotches.', 'Fern-like leaves and flat clusters of small white flowers.', 'Every part is highly poisonous. It is easily confused with wild carrot.'], act: ['Do not touch it with bare skin, and never taste it.', 'Keep people and animals away.', 'Report it to the province. It has been found in the Southern Interior.'], alt: [['Wild carrot', 'Daucus carota', 19]], src: ['Government of BC, poison hemlock alert', gov + 'poison_hemlock_alert.pdf'] }
  ] }; })();
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const S = {
  unh: { t: 'University of New Hampshire Extension, planting times', u: 'https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet' },
  usu: { t: 'Utah State University Extension, watering', u: 'https://extension.usu.edu/yardandgarden/research/water-recommendations-for-vegetables.php' },
  feed: { t: 'Plantura, feeding groups', u: 'https://plantura.garden/uk/vegetables/growing-vegetables/heavy-medium-and-light-feeder-plants' },
  garlic: { t: 'Government of BC, garlic guide', u: 'https://www2.gov.bc.ca/gov/content/industry/agriculture-seafood/agriservice-bc/production-guides/vegetables/garlic' },
  wcsT: { t: 'West Coast Seeds, tomatoes', u: 'https://www.westcoastseeds.com/blogs/wcs-academy/grow-tomato-seeds' },
  berry: { t: 'Government of BC, berry pests and care', u: 'https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/animal-and-crops/plant-health/gardenguide-11-berries.pdf' },
  sir: { t: 'Okanagan-Kootenay SIR Program, codling moth without chemicals', u: 'https://www.oksir.org/backyard-tree-care/codling-moth-management/' },
  apr: { t: 'Okanagan-Similkameen district, apricots', u: 'https://www.rdos.bc.ca/assets/PUBLICWORKS/Pest-Management-Control/Tree-Fruit-Bush-and-Berry-Pests/Apricot-Fact-Sheet.pdf' },
  pea: { t: 'Okanagan-Similkameen district, peaches', u: 'https://www.rdos.bc.ca/assets/PUBLICWORKS/Pest-Management-Control/Tree-Fruit-Bush-and-Berry-Pests/Peach-Fact-Sheet.pdf' },
  plu: { t: 'Okanagan-Similkameen district, plums', u: 'https://www.rdos.bc.ca/assets/PUBLICWORKS/Pest-Management-Control/Tree-Fruit-Bush-and-Berry-Pests/Prune-Plum-Fact-Sheet.pdf' },
  mat: { t: 'Okanagan-Similkameen district, fruit pest chart', u: 'https://www.rdos.bc.ca/assets/PUBLICWORKS/Pest-Management-Control/Tree-Fruit-Bush-and-Berry-Pests/Matrix.pdf' },
  wsu: { t: 'Washington State University Extension, pest control', u: 'https://extension.wsu.edu/king/tip-sheet-9-pest-and-disease-control' }
};
// ind: weeks grown indoors. out: weeks from last frost to plant out. sow: weeks from last frost to sow outside.
const C = [
  { id: 'tomato', n: 'Tomatoes', g: 2, ind: [6, 8], out: [1, 2], f: 'Heavy', sun: 1, gh: 'w', p: ['flea', 'aphid'], tip: 'Water evenly, because uneven watering leads to blossom end rot. Keep them out of beds that held potatoes or tomatoes last year.', x: 'wcsT' },
  { id: 'pepper', n: 'Peppers', g: 2, ind: [8, 10], out: [2, 2], f: 'Heavy', sun: 1, gh: 'w', p: ['aphid'] },
  { id: 'eggplant', n: 'Eggplant', g: 2, ind: [8, 10], out: [2, 3], f: 'Heavy', sun: 1, gh: 'w', p: ['flea'] },
  { id: 'cucumber', n: 'Cucumbers', g: 2, ind: [3, 4], out: [1, 2], f: 'Heavy', sun: 1, gh: 'w', p: ['mildew'], tip: 'Keep water steady while fruit is forming, or cucumbers turn bitter and misshapen.' },
  { id: 'squash', n: 'Squash and zucchini', g: 2, ind: [3, 4], out: [2, 2], f: 'Heavy', sun: 1, gh: 'w', p: ['mildew'] },
  { id: 'melon', n: 'Melons', g: 2, ind: [3, 4], out: [2, 2], f: 'Heavy', sun: 1, gh: 'w', p: ['mildew'] },
  { id: 'corn', n: 'Sweet corn', g: 2, sow: [1, 3], soil: 'Go by soil temperature: sow at 16 °C.', f: 'Heavy', w: [50, 140], sun: 1, p: [], tip: 'Thirstiest from tasselling until the ears fill.' },
  { id: 'potato', n: 'Potatoes', g: 2, sow: [-2, -1], f: 'Heavy', sun: 1, p: [], tip: 'They share a family with tomatoes, so rotate the two together.' },
  { id: 'broccoli', n: 'Broccoli', g: 0, ind: [4, 6], out: [-4, -2], f: 'Heavy', w: [13, 38], gh: 'c', p: ['cworm', 'flea', 'aphid'] },
  { id: 'cabbage', n: 'Cabbage', g: 0, ind: [4, 6], out: [-4, -4], f: 'Heavy', gh: 'c', p: ['cworm', 'flea', 'slug'], tip: 'Water evenly as heads form, because sudden changes split them.' },
  { id: 'cauliflower', n: 'Cauliflower', g: 0, ind: [4, 6], out: [-2, -2], f: 'Heavy', w: [13, 38], gh: 'c', p: ['cworm', 'flea'] },
  { id: 'kale', n: 'Kale', g: 0, ind: [4, 6], out: [-4, -4], f: 'Medium', w: [13, 38], p: ['cworm', 'flea', 'aphid'] },
  { id: 'lettuce', n: 'Lettuce', g: 0, ind: [4, 5], out: [-4, -3], f: 'Medium', gh: 'c', p: ['slug', 'aphid'] },
  { id: 'radish', n: 'Radishes', g: 0, sow: [-4, -2], f: 'Medium', w: [13, 25], gh: 'c', p: ['flea'] },
  { id: 'spinach', n: 'Spinach', g: 3, ind: [4, 6], out: [-6, -3], f: 'Medium', gh: 'c', p: ['slug'] },
  { id: 'chard', n: 'Swiss chard', g: 3, ind: [4, 6], out: [-2, -2], f: 'Medium', gh: 'c', p: ['slug'], tip: 'You can also sow it straight outside about 4 weeks before your last frost.' },
  { id: 'beet', n: 'Beets', g: 3, sow: [-4, 4], soil: 'Go by soil temperature: sow from 7 °C.', f: 'Medium', gh: 'c', p: [], tip: 'Water matters most in the first six weeks.' },
  { id: 'carrot', n: 'Carrots', g: 3, sow: [0, 6], soil: 'Go by soil temperature: 16 °C gives a good start.', f: 'Medium', gh: 'c', p: ['crust'] },
  { id: 'onion', n: 'Onions', g: 1, ind: [8, 10], out: [-4, -4], f: 'Medium', w: [25, 38], p: [], tip: 'Ease off the water once the tops start to fall over.' },
  { id: 'leek', n: 'Leeks', g: 1, ind: [8, 10], out: [-4, -4], f: 'Heavy', w: [25, 38], p: [] },
  { id: 'garlic', n: 'Garlic', g: 1, abs: [8, 1, 9, 15], f: 'Medium', w: [25, 25], p: [], tip: 'Fall planting suits the Southern Interior. Stop watering two weeks before harvest, and harvest when the tops begin to yellow.', x: 'garlic' },
  { id: 'pea', n: 'Peas', g: 1, sow: [-8, -4], soil: 'Sow as soon as the soil has thawed.', f: 'Fixer', w: [13, 25], gh: 'c', p: ['aphid'], tip: 'Water matters most after flowering.' },
  { id: 'bean', n: 'Beans', g: 1, sow: [0, 4], f: 'Fixer', w: [25, 38], sun: 1, p: ['aphid', 'slug'], tip: 'Dry soil at flowering makes the flowers drop.' }
];
const FEED = { Heavy: 'Heavy feeder. Dig in finished compost before planting.', Medium: 'Medium feeder. Compost once a year is a good base.', Fixer: 'Light feeder. Makes its own nitrogen, so plant it after hungry crops.' };
const G = [
  { n: 'Cabbage family and lettuce', c: 'Broccoli, cabbage, cauliflower, kale, radishes, lettuce', bg: '#2F6B45', fg: '#FFFDF7' },
  { n: 'Peas, beans and onions', c: 'Peas, beans, onions, leeks, garlic', bg: '#BFD9C2', fg: '#1D2033' },
  { n: 'Tomatoes and squash', c: 'Tomatoes, peppers, eggplant, potatoes, cucumbers, squash, melons, corn', bg: '#F2B33D', fg: '#1D2033' },
  { n: 'Roots, chard and spinach', c: 'Carrots, beets, chard, spinach', bg: '#24597A', fg: '#FFFDF7' }
];
// Outdoor beds are split into four blocks that move together. Greenhouse beds follow a three-year loop, with a summer and a cool-season crop each year.
const SPOT_NAMES = ['Garden beds', 'Greenhouse', 'Berries', 'Chickens', 'Pigs', 'Fruit trees', 'Trees', 'Shed or barn', 'Compost', 'House'];
const GW = [
  { n: 'Tomatoes, peppers and eggplant', c: 'Tomatoes, peppers, eggplant', bg: '#F2B33D', fg: '#1D2033' },
  { n: 'Cucumbers, melons and squash', c: 'Cucumbers, melons, squash and zucchini', bg: '#2F6B45', fg: '#FFFDF7' },
  { n: 'Beans', c: 'Climbing or bush beans. They add nitrogen for the next hungry crop.', bg: '#BFD9C2', fg: '#1D2033' }
];
const GC = [
  { n: 'Cabbage family', c: 'Broccoli, cabbage, cauliflower, radishes', bg: '#2F6B45', fg: '#FFFDF7' },
  { n: 'Spinach, chard and roots', c: 'Spinach, chard, beets, carrots', bg: '#24597A', fg: '#FFFDF7' },
  { n: 'Peas and lettuce', c: 'Peas, lettuce', bg: '#BFD9C2', fg: '#1D2033' }
];
const B = [
  { id: 'strawberry', n: 'Strawberries', sub: 'Mulch, narrow rows, morning water', facts: [['Water', 'In the morning at the base, or by drip. Hold off close to harvest.'], ['Feeding', 'Go light on nitrogen, or you get leaves instead of fruit.'], ['Pruning', 'After harvest, clip the plants, rake out old leaves and cut runners.'], ['Mulch', 'Straw or sawdust keeps fruit off the soil.']], p: ['swd', 'slug', 'aphid'] },
  { id: 'raspberry', n: 'Raspberries', sub: 'Cut out old canes after harvest', facts: [['Water', 'In the morning at the base, or by drip. Raised beds need more in summer.'], ['Feeding', 'Avoid too much nitrogen.'], ['Pruning', 'Remove canes that have fruited soon after harvest. Cut close to the crown.'], ['Tidy up', 'Clear wild blackberries nearby, because they shelter crown borers.']], p: ['swd', 'aphid'] },
  { id: 'blackberry', n: 'Blackberries', sub: 'Cared for much like raspberries', facts: [['Water', 'At the base, so the fruit stays dry.'], ['Pruning', 'Take out weak and old canes.'], ['Tidy up', 'Remove fallen fruit and infected canes. Clear wild brambles nearby.']], p: ['swd'] },
  { id: 'blueberry', n: 'Blueberries', sub: 'Need acidic soil, pH 4.5 to 5.2', facts: [['Soil', 'pH 4.5 to 5.2. Test at least six months before planting. Sulphur lowers pH.'], ['Water', 'At the base, so plants dry quickly.'], ['Feeding', 'Go easy on nitrogen.'], ['Pruning', 'Take out diseased wood before the fall rains and keep the bush open.']], p: ['swd'] },
  { id: 'currant', n: 'Currants and gooseberries', sub: 'Cover with mesh after bloom', facts: [['Pruning', 'Cut dead canes out early in summer, as low as possible.'], ['Protect', 'Cover with mesh after bloom, and lay a tarp below to catch dropped fruit.'], ['Fall', 'Rake up and bury infected leaves.']], p: ['aphid', 'swd'] }
];
const T = [
  { id: 'apple', n: 'Apples', sub: 'Prune November to March', facts: [['Prune', 'November to March. Keep the tree open and 3 to 3.7 m tall.'], ['Thin', 'Leave one fruit in each cluster.'], ['Check', 'Weekly, from about six weeks after bloom until the end of summer.'], ['Harvest', 'Depends on your variety. Pick every fruit in fall, and clear what has dropped.'], ['Feeding', 'Medium feeder.']], p: ['codling', 'blight', 'mildew', 'aphid'], src: ['sir', 'mat', 'feed'] },
  { id: 'pear', n: 'Pears', sub: 'Prune November to March', facts: [['Prune', 'November to March. Keep the tree open and 3 to 3.7 m tall.'], ['Thin', 'Leave one fruit in each cluster.'], ['Check', 'Weekly, from about six weeks after bloom until the end of summer.'], ['Harvest', 'Depends on your variety.'], ['Feeding', 'Medium feeder.']], p: ['codling', 'blight', 'aphid'], src: ['sir', 'mat', 'feed'] },
  { id: 'plum', n: 'Plums', sub: 'Harvest September to November', facts: [['Prune', 'Early spring, before the buds open. Not in fall or winter.'], ['Thin', 'June. Leave 2.5 to 5 cm between fruits.'], ['Harvest', 'September to November for prune plums, when almost fully coloured.'], ['Feeding', 'Medium feeder. Too much nitrogen brings aphids.']], p: ['tent', 'pborer', 'aphid', 'bmsb'], src: ['plu', 'feed'] },
  { id: 'apricot', n: 'Apricots', sub: 'Harvest June to August', facts: [['Prune', 'Early spring, before the buds open. Not in fall or winter.'], ['Thin', 'When fruit is about 2 cm across. Leave 2.5 to 5 cm between fruits.'], ['Harvest', 'June to August. Pick often. Apricots can finish ripening off the tree.'], ['Birds', 'Use tree netting.'], ['Feeding', 'Medium feeder.']], p: ['twig', 'earwig', 'aphid', 'bmsb'], src: ['apr', 'feed'] },
  { id: 'peach', n: 'Peaches', sub: 'Harvest July to August', facts: [['Prune', 'Early spring, before the buds open. Not in fall or winter.'], ['Thin', 'June. Leave about 15 cm between fruits.'], ['Harvest', 'July to August. Check and pick often.'], ['Feeding', 'Medium feeder. Avoid extra nitrogen.']], p: ['pborer', 'twig', 'aphid', 'earwig', 'swd'], src: ['pea', 'feed'] }
];
const P = [
  { id: 'aphid', n: 'Aphids', k: 'vt', sub: 'Curled leaves, sticky residue', look: ['Curled new leaves and slow shoots', 'Sticky residue, sometimes with black mould', 'Ants climbing the trunk or stems'], act: ['Knock them off with a strong spray of water.', 'On trees, wrap a sticky band around the trunk to stop the ants that protect them.'], prev: ['Go easy on nitrogen, because aphids like soft new growth.', 'Check tree leaves before buds burst.'], src: ['wsu', 'apr'] },
  { id: 'cworm', n: 'Cabbage worms', k: 'v', sub: 'Holes in cabbage, kale and broccoli', look: ['Ragged holes in leaves', 'Green caterpillars, often along the veins'], act: ['Pick them off by hand.'], prev: ['Cover plants with floating row cover from planting.'], src: ['wsu'] },
  { id: 'flea', n: 'Flea beetles', k: 'v', sub: 'Tiny round holes in young leaves', look: ['Many pinprick holes', 'Tiny dark beetles that jump'], act: ['Cover young plants right away.'], prev: ['Put floating row cover on early transplants.', 'Rotate beds by plant family.'], src: ['wsu', 'wcsT'] },
  { id: 'crust', n: 'Carrot rust fly', k: 'v', sub: 'Rusty tunnels in carrots', look: ['Rust-coloured tunnels in the roots'], act: ['Lift and remove damaged roots.'], prev: ['Cover the bed with floating row cover when you sow.', 'Move carrots to a new bed each year.'], src: ['wsu'] },
  { id: 'slug', n: 'Slugs and cutworms', k: 'vb', sub: 'Chewed or toppled seedlings', look: ['Slime trails and ragged holes', 'Seedlings cut off at the soil'], act: ['Pick them off at night with a flashlight.', 'Lay a board on the soil and clear what hides under it, morning and evening.'], prev: ['Keep boards and debris away from beds when you are not trapping.'], src: ['wsu'] },
  { id: 'mildew', n: 'Powdery mildew', k: 'vt', sub: 'White dusty patches on leaves', look: ['White powder on leaves and shoots'], act: ['Prune off affected shoots and leaves.', 'Disinfect your pruners afterwards.'], prev: ['Leave space for air to move, especially in the greenhouse.'], src: ['mat'] },
  { id: 'swd', n: 'Spotted wing drosophila', k: 'bt', sub: 'Tiny larvae in ripening berries', look: ['Soft, sunken fruit as it ripens', 'Small white larvae inside'], act: ['Pick ripe fruit often.', 'Remove and destroy fallen or infested fruit.'], prev: ['Cover plants with fine mesh netting once bloom is over.'], src: ['mat', 'berry'] },
  { id: 'codling', n: 'Codling moth', k: 't', sub: 'Wormy apples and pears', look: ['Holes in fruit filled with brown crumbs', 'Fruit that ripens or drops early'], act: ['Remove infested fruit all season, and collect what has fallen.', 'Crush it, bury it, or soak it in water for several days. Keep it out of the compost.'], prev: ['Bag fruit while it is under 3 cm. Take bags off a week or two before harvest.', 'Wrap 10 cm of corrugated cardboard around the trunk. Replace and destroy it at least twice a season.', 'Bands catch only 30 to 40% of moths, so use them together with bagging and clean-up.'], src: ['sir'] },
  { id: 'twig', n: 'Peach twig borer', k: 't', sub: 'Wilted tips on peach and apricot', look: ['Wilting new shoots', 'Holes at the stem end of ripening fruit'], act: ['Cut out wilted shoots and destroy the larvae.', 'Seal infested fruit in a bag in the sun, or freeze it for a few days.'], prev: ['Clear dead fruit and leaves from the tree and the ground.'], src: ['apr'] },
  { id: 'pborer', n: 'Peach tree borer', k: 't', sub: 'Gum at the base of peach and plum', look: ['Gum oozing near the soil line', 'Wilting shoots'], act: ['Probe the tunnels with a wire, or open them with a knife.'], prev: ['Fit a metal collar around the base of the trunk.', 'Avoid nicking the bark.'], src: ['pea', 'mat'] },
  { id: 'earwig', n: 'Earwigs', k: 't', sub: 'Chewed leaves and fruit overnight', look: ['Damage that appears overnight', 'Earwigs hiding under bark by day'], act: ['Lay corrugated cardboard under the tree and empty it regularly.'], prev: ['Clear weeds and debris below the tree.'], src: ['apr'] },
  { id: 'tent', n: 'Tent caterpillars', k: 't', sub: 'Silky nests in the branches', look: ['Webbed nests in branch forks', 'Egg masses on twigs'], act: ['Pull nests out by hand and drop them in soapy water.'], prev: ['Check for eggs and webs often.'], src: ['plu'] },
  { id: 'blight', n: 'Fire blight', k: 't', sub: 'Scorched-looking apple and pear shoots', look: ['Blackened shoots that look burnt'], act: ['Get it identified quickly. Local guidance is that the only cure is removing the whole tree.'], prev: ['Check your trees regularly.'], src: ['mat'] },
  { id: 'bmsb', n: 'Brown marmorated stink bug', k: 't', sub: 'Report it to the province', look: ['A brown, shield-shaped bug on fruit'], act: ['Take a photo and report it to the BC Ministry of Agriculture.'], prev: ['Net the tree or bag young fruit.'], src: ['apr'] }
];
const ICON = {
  soil: 'M3 9h18M3 14h18M3 19h18M12 9V4M12 6c0-2 2-3 4-3 0 2-2 3-4 3M7 11.500h.01M15 11.500h.01M10 16.500h.01M18 16.500h.01',
  water: 'M12 3c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3M9 15a3 3 0 0 0 3 3',
  today: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  grow: 'M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 7-8 7M12 15c0-3-2.500-5.500-8-5.500C4 13.500 7 15 12 15',
  orchard: 'M12 21v-7M12 14a6 6 0 0 1-4-10.500 6 6 0 0 1 8 0A6 6 0 0 1 12 14M8 21h8',
  storing: 'M8 3h8v3.500H8zM7 6.500h10a2 2 0 0 1 1.500 2V19a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2V8.500a2 2 0 0 1 1.500 -2M5.500 12h13M5.500 17h13',
  research: 'M10.500 4a6.500 6.500 0 1 0 .01 0M15.500 15.500L20.500 20.500M7.500 9h6M7.500 12h4',
  animals: 'M4 13c0-4 3-6 8-6h5l3-2v4l1 2v3l-2 1c-1 2-2 2-3 2v3h-3v-2h-3v2H7v-3c-2-1-3-2-3-4M16.500 11h.01',
  pests: 'M8 10a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM12 8v11M8 12H4M20 12h-4M8 16l-3 2M16 16l3 2M9 7L7 4M15 7l2-3'
};
