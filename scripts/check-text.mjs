/* Fails when text on the built page is squashed: a word cut over several lines, or a tall, thin strip of lines.
   Run after `npm run build`:  npm run check:text   (pictures too:  npm run check:text -- <folder>)  */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = '/rishi-portfolio/', DIST = join(import.meta.dirname, '../dist'), shots = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif' };
const server = createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(q.url.split('?')[0])).replace(BASE, '/');
  const body = await readFile(join(DIST, path.endsWith('/') ? path + 'index.html' : path)).catch(() => null);
  r.writeHead(body ? 200 : 404, { 'content-type': TYPE[extname(path) || '.html'] || 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));

/* Runs in the page. Looks at every block that holds text, down to the last one. */
const squashed = () => {
  const bad = [], blocks = new Map(), range = document.createRange(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const lines = (node, a, b) => { range.setStart(node, a); range.setEnd(node, b); return [...range.getClientRects()].filter((r) => r.width > 0); };
  let last = '';
  for (let node; (node = walk.nextNode());) {
    if (!node.data.trim() || node.parentElement.closest('script,style,svg,noscript,template')) continue;
    let block = node.parentElement;
    while (getComputedStyle(block).display === 'inline') block = block.parentElement;
    if ((block.clientWidth <= 1 && getComputedStyle(block).overflow !== 'visible') || !lines(node, 0, node.length).length) continue; // hidden, or for screen readers only
    const seen = blocks.get(block) || { text: '', rects: [] };
    seen.text += node.data; seen.rects.push(...lines(node, 0, node.length)); blocks.set(block, seen); last = node.data.trim();
    for (const { 0: word, index } of node.data.matchAll(/[^\s-]+-?/g)) {
      const tops = new Set(lines(node, index, index + word.length).map((r) => Math.round(r.top)));
      // a turned or thrown tag has one box per word; only a word on several lines has several tops
      if (tops.size > 1) bad.push(`"${word.slice(0, 40)}" is cut over ${tops.size} lines`);
    }
  }
  for (const [block, { text, rects }] of blocks) {
    const tops = [...new Set(rects.map((r) => Math.round(r.top / 4)))].length, chars = text.replace(/\s+/g, ' ').trim().length;
    if (tops >= 4 && chars / tops < 9) bad.push(`"${text.trim().slice(0, 40)}" runs over ${tops} lines, ${Math.round(chars / tops)} letters each, ${block.clientWidth} px wide`);
  }
  return { bad, count: blocks.size, last, side: document.documentElement.scrollWidth - innerWidth };
};

const local = process.env.CHROME || ['chromium-1243/chrome-linux64/chrome'].map((p) => join(process.env.HOME, '.cache/ms-playwright', p)).find(existsSync);
const browser = await chromium.launch(local ? { executablePath: local } : { channel: 'chrome' });
let failed = 0;
for (const width of [390, 768, 1024, 1280, 1440, 1920]) for (const colorScheme of ['light', 'dark']) {
  const height = width < 720 ? 844 : 900, page = await browser.newPage({ viewport: { width, height }, colorScheme, hasTouch: width < 720 });
  await page.goto(`http://127.0.0.1:${server.address().port}${BASE}`);
  await page.evaluate(() => document.fonts.ready);
  const found = new Set(); let r, n = 0;
  const look = async () => { r = await page.evaluate(squashed); r.bad.forEach((b) => found.add(b)); };
  await look();
  for (let end = false; !end;) { // walk to the very end, so every demo loads and is looked at
    if (shots) await page.screenshot({ path: join(shots, `${width}-${colorScheme}-${String(n).padStart(2, '0')}.png`) });
    n++;
    end = await page.evaluate(() => { const y = scrollY; scrollBy({ top: innerHeight * .9, behavior: 'instant' }); return scrollY - y < 2; });
    await page.waitForTimeout(350);
  }
  await look();
  if (r.side > 0) found.add(`the page is ${r.side} px too wide`);
  failed += found.size;
  console.log(`${found.size ? 'FAIL' : 'ok  '} ${width} ${colorScheme}: ${r.count} text blocks, last one "${r.last.slice(0, 30)}"`);
  for (const f of found) console.log('     ' + f);
  await page.close();
}
await browser.close(); server.close();
process.exit(failed ? 1 : 0);
