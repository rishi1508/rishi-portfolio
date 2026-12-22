/* The course of the line across one stretch, in a 100 x 100 box. "a b t0 t1 kind": from a to b (share of the width),
   between t0 and t1 (share of the height). Kind s slides over; h hangs like a shelf with a lip, so things can rest on it. */
type P = [number, number];
const segs = (spec: string) => spec.split(';').map((s) => { const [a, b, t0, t1, k] = s.trim().split(' '); return { a: +a * 100, b: +b * 100, t0: +(t0 ?? 0) * 100, t1: +(t1 ?? 1) * 100, k: k ?? 's' }; });
export const last = (spec: string) => segs(spec).at(-1)!.b;
export function path(spec: string) {
  const r = (n: number) => +n.toFixed(2); let d = '';
  for (const { a, b, t0, t1, k } of segs(spec)) {
    const w = b - a, h = t1 - t0, m = (t0 + t1) / 2, c = (...n: number[]) => `C${n.map(r).join(' ')}`;
    d += d ? `V${r(t0)}` : `M${r(a)} 0V${r(t0)}`;
    if (!w) continue;
    if (k === 's') { d += c(a, m, b, m, b, t1); continue; }
    const v = t0 + h * .7, l = t0 + h * .32;
    d += c(a, t0 + h * .45, a + w * .06, v, a + w * .36, v) + c(a + w * .62, v, a + w * .74, l, a + w * .87, l) + c(a + w * .97, l, b, l + (t1 - l) * .3, b, t1);
  }
  return d + 'V100';
}
/* The same course as a polygon, for the static clip of the portrait. */
export function polygon(spec: string) {
  const out: P[] = []; let x = 0, y = 0;
  for (const [, c, n] of path(spec).matchAll(/([MVC])([^MVC]*)/g)) {
    const v = n.trim().split(/[ ,]+/).map(Number);
    if (c === 'M') { [x, y] = v; out.push([x, y]); } else if (c === 'V') { y = v[0]; out.push([x, y]); }
    else { for (let i = 1; i <= 8; i++) { const t = i / 8, q = 1 - t, f = (p: number, a: number, b: number, e: number) => q * q * q * p + 3 * q * q * t * a + 3 * q * t * t * b + t * t * t * e; out.push([f(x, v[0], v[2], v[4]), f(y, v[1], v[3], v[5])]); } [x, y] = [v[4], v[5]]; }
  }
  return `polygon(${out.map(([a, b]) => `${a.toFixed(1)}% ${b.toFixed(1)}%`).join(',')},100% 100%,100% 0)`;
}
