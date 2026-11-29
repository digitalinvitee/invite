/* A small, forgiving HTML reader for this site's own pages (no dependencies).
   It records where every element and attribute value sits in the source text, so tools can change
   a few pieces (text, attributes, links) and leave every other byte of the page exactly as written.

   It is not a general HTML parser: it expects the well-formed, hand-written markup of this project
   (quoted attributes, matching end tags). Script, style, textarea and title content is read as raw text. */

export const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);

const TAG = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/gi;
const ATTR = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

/** Returns the root: { name: '#root', children: [...] }. Elements carry
 *  { name, attrs:[{name, value, start, end}], start, openEnd, innerStart, innerEnd, end, children, parent }.
 *  Text nodes: { type: 'text', start, end }. Comments: { type: 'comment', start, end }. */
export function parse(src) {
  const root = { name: '#root', children: [], innerStart: 0, innerEnd: src.length, start: 0, end: src.length, openEnd: 0 };
  const stack = [root];
  let pos = 0;
  TAG.lastIndex = 0;
  let m;
  const top = () => stack[stack.length - 1];
  const addText = (from, to) => { if (to > from) top().children.push({ type: 'text', start: from, end: to, parent: top() }); };

  while ((m = TAG.exec(src))) {
    addText(pos, m.index);
    pos = m.index + m[0].length;
    if (m[0].startsWith('<!--')) { top().children.push({ type: 'comment', start: m.index, end: pos, parent: top() }); continue; }
    if (/^<!doctype/i.test(m[0])) continue;
    const closing = m[1] === '/', name = m[2].toLowerCase();
    if (closing) {
      let i = stack.length - 1;
      while (i > 0 && stack[i].name !== name) i--;
      if (i === 0) continue;                       // stray end tag
      while (stack.length > i + 1) { const open = stack.pop(); open.innerEnd = open.end = m.index; }   // end tags left out in the source
      const el = stack.pop();
      el.innerEnd = m.index; el.end = pos;
      continue;
    }
    const attrs = [];
    const attrStart = m.index + 1 + name.length;
    const attrText = m[3] || '';
    let a;
    ATTR.lastIndex = 0;
    while ((a = ATTR.exec(attrText))) {
      const full = a[0];
      const hasValue = a[2] !== undefined || a[3] !== undefined || a[4] !== undefined;
      const value = a[2] ?? a[3] ?? a[4] ?? '';
      const base = attrStart + a.index;
      let vs = -1, ve = -1;
      if (hasValue) { ve = base + full.length - (a[4] !== undefined ? 0 : 1); vs = ve - value.length; }
      attrs.push({ name: a[1].toLowerCase(), value, start: vs, end: ve, hasValue });
    }
    const el = { name, attrs, start: m.index, openEnd: pos, innerStart: pos, innerEnd: pos, end: pos, children: [], parent: top() };
    top().children.push(el);
    if (VOID.has(name) || m[4] === '/') continue;
    if (RAW.has(name)) {
      const close = new RegExp('</' + name + '\\s*>', 'ig');
      close.lastIndex = pos;
      const c = close.exec(src);
      const end = c ? c.index : src.length;
      if (end > pos) el.children.push({ type: 'text', start: pos, end, parent: el, raw: true });
      el.innerEnd = end; el.end = c ? c.index + c[0].length : src.length;
      pos = el.end; TAG.lastIndex = pos;
      continue;
    }
    stack.push(el);
  }
  addText(pos, src.length);
  while (stack.length > 1) { const el = stack.pop(); el.innerEnd = el.end = src.length; }
  return root;
}

export function* walk(node) {
  yield node;
  if (node.children) for (const c of node.children) yield* walk(c);
}

export const attr = (el, name) => el.attrs && el.attrs.find((a) => a.name === name);
export const attrValue = (el, name) => { const a = attr(el, name); return a ? a.value : undefined; };

/** Applies edits [{start, end, text}] (no overlaps) to the source. */
export function applyEdits(src, edits) {
  const sorted = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].end > sorted[i - 1].start) throw new Error(`overlapping edits at ${sorted[i].start}-${sorted[i].end} and ${sorted[i - 1].start}-${sorted[i - 1].end}`);
  }
  let out = src;
  for (const e of sorted) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}
