// A small page renderer. The layout lives in <template id="view"> in index.html.
// {{ name }} prints a value, <sc-if value> shows or hides, <sc-for list as> repeats.
const compile = (() => {
  const EV = { onclick: 'click', onchange: 'input', oninput: 'input' };
  const YES_NO = ['disabled', 'multiple'];
  const only = (t) => { const m = /^\{\{\s*([\w.]+)\s*\}\}$/.exec(t); return m && m[1].split('.'); };
  const get = (scope, path) => path.reduce((v, k) => v == null ? undefined : v[k], scope);
  const text = (t) => {
    const one = only(t); if (one && one[0] === 'true') return () => true; if (one) return (s) => get(s, one);
    const parts = t.split(/\{\{\s*([\w.]+)\s*\}\}/); if (parts.length === 1) return () => t;
    const paths = parts.map((p, i) => i % 2 ? p.split('.') : p);
    return (s) => paths.map((p, i) => { if (!(i % 2)) return p; const v = get(s, p); return v == null ? '' : v; }).join('');
  };
  const node = (n) => {
    if (n.nodeType === 3) { if (!n.data.trim() && n.data.includes('\n')) return null; const f = text(n.data); return { kind: 'text', f }; }
    if (n.nodeType !== 1) return null;
    const tag = n.localName, kids = [...n.childNodes].map(node).filter(Boolean);
    if (tag === 'sc-if') return { kind: 'if', f: text(n.getAttribute('value')), kids };
    if (tag === 'sc-for') return { kind: 'for', f: text(n.getAttribute('list')), as: n.getAttribute('as'), kids };
    const attrs = [], events = []; let ref = null;
    for (const a of n.attributes) {
      const name = a.name.toLowerCase();
      if (name === 'ref') ref = text(a.value);
      else if (EV[name]) events.push([n.getAttribute('type') === 'file' ? 'change' : EV[name], text(a.value)]);
      else { const f = text(a.value); attrs.push([a.name, YES_NO.includes(name) ? (s) => f(s) ? '' : null : f]); }
    }
    return { kind: 'el', tag, ns: n.namespaceURI, attrs, events, ref, kids };
  };
  return (root) => [...root.childNodes].map(node).filter(Boolean);
})();

const patch = (parent, kids, scope) => {
  const want = [];
  const walk = (list, s, key) => list.forEach((k, i) => {
    const id = key + i;
    if (k.kind === 'if') { if (k.f(s)) walk(k.kids, s, id + '.'); }
    else if (k.kind === 'for') (k.f(s) || []).forEach((item, j) => walk(k.kids, Object.assign(Object.create(s), { [k.as]: item }), id + '#' + j + '.'));
    else want.push([id, k, s]);
  });
  walk(kids, scope, '');
  const old = parent._kids || new Map(), now = new Map(), refs = [];
  want.forEach(([id, k, s]) => {
    let el = old.get(id);
    if (k.kind === 'text') {
      const v = k.f(s), t = v == null || v === false ? '' : String(v);
      if (!el) el = document.createTextNode(t); else if (el.data !== t) el.data = t;
    } else {
      const fresh = !el;
      if (fresh) { el = document.createElementNS(k.ns, k.tag); el._attrs = {}; el._on = {}; }
      k.attrs.forEach(([name, f]) => {
        const v = f(s), t = v == null ? null : String(v);
        if (name === 'value') { if (el.value !== (t || '')) el.value = t || ''; return; }
        if (el._attrs[name] === t) return; el._attrs[name] = t;
        if (t === null) el.removeAttribute(name); else el.setAttribute(name, t);
      });
      k.events.forEach(([type, f]) => {
        if (!(type in el._on)) el.addEventListener(type, (e) => { if (el._on[type]) el._on[type](e); });
        el._on[type] = f(s);
      });
      // The growing plant is painted by hand, so its children are left alone.
      if (k.kids.length) patch(el, k.kids, s);
      if (fresh && k.ref) { el._ref = k.ref(s); refs.push(el); }
    }
    now.set(id, el);
  });
  const drop = (el) => { if (el._ref) el._ref(null); if (el._kids) el._kids.forEach(drop); };
  old.forEach((el, id) => { if (!now.has(id)) { drop(el); el.remove(); } });
  let at = parent.firstChild;
  now.forEach((el) => { if (el === at) at = at.nextSibling; else parent.insertBefore(el, at); });
  parent._kids = now;
  refs.forEach((el) => el._ref(el));
};

class View {
  setState(change) {
    const add = typeof change === 'function' ? change(this.state) : change;
    if (!add) return;
    this.state = { ...this.state, ...add };
    if (!this.waiting) { this.waiting = true; queueMicrotask(() => { this.waiting = false; this.render(); this.componentDidUpdate(); }); }
  }
  render() { patch(this.root, this.view, this.renderVals()); }
  mount(root, template) { this.root = root; this.view = compile(template.content); this.render(); this.componentDidMount(); }
}
