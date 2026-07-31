# BIU Intelligence — Dashboard

The Profound (`tryprofound.com`) design system, cloned as a **white theme** and applied to the
seven-page BIU prototype.

## Running it

Any static server works — there is no build step:

```bash
cd biu-dashboard
python3 -m http.server 8099
# open http://localhost:8099
```

`index.html` is the design-system reference: live color tokens, the type scale, every component,
and the element-naming table. Start there.

## Files

```
assets/styles.css   design tokens + every component class
assets/app.js       sidebar/topbar shell, icon set, nav config
assets/charts.js    SVG chart renderers + hover tooltips (no external libraries)
assets/ui.js        interaction layer — menus, tabs, sort, search, toasts, modals
index.html          design system reference + live interaction playground
<seven page files>  one per dashboard screen
```

`DESIGN-NOTES.md` records the two redesign passes: the information-architecture
restructure, then the visual/interaction refinement.

## What was cloned, and what changed

Carried over from the source unchanged:

- **Fonts** — originally Inter; now **Geist** (UI) + **JetBrains Mono** (data). See
  `DESIGN-NOTES.md` for why.
- **Type scale** — 24px page title, 30px metric value, 16px card title, 13px body, 12px
  description, 11px uppercase micro-label.
- **Accent palette** — the SearchGPT orange `#ff8000`, teal, purple, blue, and green.
- **Element naming** — `.sidebar`, `.nav-item`, `.topbar`, `.page-title`, `.card__head`,
  `.metric__value`, `.pill`, `.legend`, `.rank-row`, and the rest.
- **Geometry** — 12px card radius, pill buttons, ~16px grid gap, 20px card padding.

The one deliberate change is the **theme inversion**. Every surface and text token flipped;
the accents did not:

| Token | White theme | Source (dark) |
| --- | --- | --- |
| `--bg-page` | `#fafaf9` | `#0a0a0a` |
| `--bg-card` | `#ffffff` | `#141414` |
| `--bg-inset` | `#f4f4f2` | `#1f1f1f` |
| `--border` | `#ececea` | `#262626` |
| `--text-primary` | `#0a0a0a` | `#ffffff` |
| `--text-secondary` | `#666663` | `#a3a3a3` |
| `--text-tertiary` | `#999996` | `#6b6b6b` |

Because saturated accents vibrate against white where they read fine against black, each accent
gained a soft tint (`--tint-orange` and friends) for tag and chip fills. Charts use slightly
deepened variants of the same hues so thin strokes stay legible on a light background.

## Using the system

**Accent a component** by adding `.is-orange`, `.is-teal`, `.is-purple`, `.is-blue` or `.is-green`
to a `.card`, `.tag`, or `.acc-row`. Each sets `--stat-accent` and `--stat-tint`, which everything
nested inside picks up — the icon chip, the top rule on a `.stat-card`, the meter fill.

**Add a page** by copying any page file and editing the `<body data-*>` attributes. The shell
reads them:

```html
<body data-page="serp"          <!-- highlights the matching nav item -->
      data-title="SERP Recon"
      data-subtitle="…"
      data-range="Trailing 90 days"
      data-status="4 sources synced · 2h ago"
      data-tabs="Overview|Keywords &amp; CAC">   <!-- pipe-separated; first is active -->
```

Register it in the `NAV` array in `assets/app.js`.

**Add a chart** declaratively — the renderer runs on `DOMContentLoaded`:

```html
<div class="chart" data-chart="line" data-config='{
  "xLabels":["Mar","Apr","May"],
  "yMax":36, "yFmt":"pct",
  "series":[{"color":"#0f9d58","values":[24,27,34]}]}'></div>
```

Renderers: `donut`, `line`, `area`, `barsH`, `barsV`, `bubble`, `radar`, `sparkline`, `gauge`.

Since JSON can't carry functions, axis formatters are **named strings** resolved in `charts.js`:
`plain`, `pct`, `k`, `inr-k`, `inr-l`, `srh`. Add new ones to the `FORMATTERS` map.

Two gotchas when writing `data-config`: it's single-quoted HTML, so **no apostrophes inside the
JSON**, and duplicate keys silently drop values.

## Data

All figures are prototype placeholders carried over from the source screenshots. Cards whose
numbers depend on an unconnected integration are marked with a `PLACEHOLDER — CONNECT …` tag
rather than presented as live.
