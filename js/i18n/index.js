/* The words the scripts show. The site speaks English only (December 2026); the Georgian file is in _archive/georgian/. */
import words from './en.js?v=2612221821';

export const strings = words;

/* t('form.successTitle', { name: 'Ana' }) → "Received. Thank you, Ana." */
export function t(path, vars) {
  const text = path.split('.').reduce((node, key) => (node == null ? node : node[key]), strings);
  if (typeof text !== 'string' || !vars) return text;
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] == null ? '' : String(vars[k])));
}
