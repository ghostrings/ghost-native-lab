import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const files = Object.freeze([
  'demo/app.mjs', 'demo/style.css', 'assets/banner.svg', 'assets/mark.svg',
  'src/curve.mjs', 'src/threshold.mjs', 'src/pool.mjs', 'src/demo.mjs',
  'data/status.json', 'data/status.csv', 'data/metrics.csv', 'data/pool-transitions.csv',
  'data/split-transitions.csv', 'data/reference-vectors.json'
]);
export const contentTypes = Object.freeze({html:'text/html; charset=utf-8', mjs:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', svg:'image/svg+xml', json:'application/json; charset=utf-8', csv:'text/csv; charset=utf-8'});
export const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
export async function page() {
  const html = await readFile(new URL('../demo/index.html', import.meta.url), 'utf8');
  return html.replace(/(src|href)="\/(assets|demo|data)\//g, '$1="./$2/');
}
