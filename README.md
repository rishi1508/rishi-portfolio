# Rishi Mishra, portfolio

https://rishi1508.github.io/rishi-portfolio/

One page built around one idea: a line. On one side is what software may do, on
the other what a person decides. Each case uses the line in its own way.

## Stack

- [Astro](https://astro.build/) 5, static output, deployed to GitHub Pages by
  `.github/workflows/deploy.yml` on every push to `main`.
- Plain CSS: `global.css` (tokens, resets), `line.css` (opening, Vyaam, DevOps
  Bot), `cases.css` (the other cases, 404, print).
- `src/scripts/line.js` draws the line and runs the opening, Vyaam and DevOps Bot.
  `cases.js` runs Tarkash, TenantHub, the seat bot and contact. No framework.
- Fonts: Bricolage Grotesque, Literata and (in the app demos) Inter, self-hosted, subset to Latin (OFL).

## Content rules

Every figure about the work has a source. Lists run oldest first. No em or en
dashes. Every demo is labelled as an illustration and uses invented data.

## Develop

```bash
npm ci
npm run dev      # http://localhost:4321/rishi-portfolio/
npm run build    # astro check, then a static build into dist/
npm run preview
npm run check:text   # after a build: fails when text is squashed; also runs before every deploy
```

The site is served under `/rishi-portfolio/`, so internal links use
`import.meta.env.BASE_URL`.

## Accessibility and motion

- Every demo works with a mouse, touch, the keyboard and a screen reader.
- `prefers-reduced-motion: reduce` turns the movement off; the demos still work.
- Without JavaScript, the page shows each demo's result as text.
- Light and dark follow the system setting, with a toggle remembered per browser.
- Sections below the opening are laid out one by one after load, which keeps the
  first screen fast on slow phones.

## Rollback

The tag `before-line-redesign` marks the last version of the old design. To go
back, revert the redesign commit on `main` and push.
