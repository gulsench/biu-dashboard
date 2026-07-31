# Dashboard restructure — what changed and why

The first build cloned Profound's *visual* system faithfully but inherited a structural problem:
every screen showed everything it knew at once. This pass rebuilt the information architecture
against standard dashboard principles. The visual system — fonts, color, type scale, element
naming — is unchanged.

## The problem, measured

| Page | Cards | Charts | Words visible | Scroll depth |
| --- | --- | --- | --- | --- |
| Competitive Intelligence | 35 | 10 | 1,132 | ~3,800px |
| Search Landscape | 36 | 1 | 609 | ~4,500px |
| Social Media Performance | 34 | 0 | 452 | ~5,100px |

Competitive Intelligence carried 14 separate "Evidence / Solution" prose blocks. Nothing was
prioritized, so nothing read as important. Answering "is anything wrong?" required reading the
whole page.

## After

| Page | Cards | Charts | Words visible | Behind disclosure |
| --- | --- | --- | --- | --- |
| Competitive Intelligence | 17 | 2 | 260 | 7 sections |
| Search Landscape | 8 | 1 | 223 | 6 sections |
| Social Media Performance | 8 | 0 | 235 | 2 sections |
| Weekly Operating Plan | 5 | 0 | 152 | 4 sections |
| Creator & Reputation | 8 | 1 | 185 | 5 sections |
| Market Momentum | 9 | 1 | 190 | 4 sections |
| SERP Recon | 3 | 1 | 136 | 1 section |

Competitive Intelligence dropped 77% of its visible text. **No data was deleted** — everything
moved behind a labeled disclosure.

## The three-tier structure

Every page now follows the same shape, so the pattern transfers between screens.

**Tier 1 — above the fold, always visible.** One `.alert` naming the single most important
thing, with the action attached. Then one `.metric-strip` of 4–6 headline numbers. The metric
that needs attention gets `--cell--flag` and a tint, so the eye lands on it without reading.

The alert is the biggest change. Previously the Vitamin C price war — 7 deals lost, ₹12.6L at
risk — sat in the last paragraph of the last card on the page. It's now the first thing you read.

**Tier 2 — the decision cards.** Two to four cards, each opening with a `.readout`: one
plain-language sentence stating the conclusion, not the data. "Ritual/lifestyle has fallen to 51
— below the 55 commodity-risk line" replaces a radar chart the reader had to interpret. Each
card carries one chart chosen to make that specific point, and ends with the action it implies.

**Tier 3 — collapsed.** Supporting analysis behind `<details>` summaries that state the
conclusion in the closed state: *"Audience overlap & engagement — Mamaearth is our real rival,
38% shared, losing 54/46."* You learn the finding without expanding; you expand only to audit it.

## Specific decisions

**Six KPI cards became one strip.** Six bordered cards for six numbers is five borders of visual
noise. `.metric-strip` is one container with internal dividers — same information, far less chrome.

**Charts were cut, not just moved.** Competitive Intelligence had 10; the default view now has 2.
The stacked-area SoV chart was replaced with a sorted horizontal bar chart because the question is
"which channels are weak?", and rank is what bars answer. The area chart still exists under
"Show channel detail & trend" for anyone tracking movement over time.

**Prose became scannable structure.** The 14 Evidence/Solution blocks were rewritten into
`.readout` conclusions plus collapsed detail. Where a solution was genuinely actionable it became
a button (`.card__more`) rather than a paragraph telling you what to do.

**Weekly Operating Plan was inverted.** It previously led with six channel-score cards and buried
the actions in the right rail. Actions are the reason the page exists, so they're now Tier 1;
scores moved to a strip below, since a score you can't act on is context, not a decision.

**Two color corrections.** Competitor momentum figures (`↑ 375%`) rendered in red, which reads as
*our* decline — they're now amber, a threat rather than a loss. In the AI-citation chart, "You" and
a competitor shared the same grey, making our own bar unidentifiable.

## Implementation notes

**Disclosures use native `<details>`.** Keyboard accessible, screen-reader correct, and
survives Ctrl-F, with no JS. The summary label swaps via CSS (`.lbl-closed` / `.lbl-open`) so a
card never reads "Show more" while open.

**Charts inside collapsed disclosures render lazily.** A chart in a closed `<details>` has no
layout box, so anything sized from its container would render at zero width. `charts.js` skips
those on load and renders them on first `toggle`, guarded by a `data-rendered` flag.

**Responsive.** Below 900px the sidebar becomes a horizontally scrolling icon bar (the active
item keeps its label), grids linearize, and wide tables scroll inside `.table-scroll` rather than
pushing the page. Below 560px the metric strip goes to two columns. Verified with no horizontal
overflow at 1440px, 900px, and 390px.

**States.** `.skeleton` for loading, `.empty` for no-data (states what's missing *and* how to fix
it — the disconnected-channels case now offers a connect action instead of showing "not
connected" twice), `.state-error` with a retry, and `.stale-note` for cached data. Focus rings
use `:focus-visible`, so they appear for keyboard users but not mouse clicks. Motion respects
`prefers-reduced-motion`.

## What to check before shipping

- **The alert must be real.** A permanent alert is banner blindness. It should clear when the
  condition resolves, and a page with nothing wrong should show no alert at all.
- **Disclosure labels must predict their content.** "Show more" is weak; "Show all 7 tracked
  topics" tells you what you get.
- **Placeholder data is still placeholder.** Cards depending on unconnected integrations keep
  their `PLACEHOLDER — CONNECT …` tags. Don't let those ship as real numbers.

---

# Pass 3 — visual refinement & interaction layer

Structure and content are unchanged from Pass 2. This pass raised production quality:
typography, colour depth, motion, and a real interaction layer.

## Typography

Inter → **Geist** (UI) + **JetBrains Mono** (data). Geist is a geometric grotesque built for
product interfaces — more character than Inter at the same legibility. JetBrains Mono carries
true tabular figures and a slashed zero, so columns align and `0`/`O` never read alike.

The scale is now tuned per role rather than stepped mechanically, with optical tracking: the
larger the text, the tighter the letter-spacing (page title −0.025em, metric value −0.03em,
body 0). `font-variant-numeric: tabular-nums` is set globally, so a number never changes width
as it updates — the single most-felt typographic detail in a live dashboard.

## Colour

Surfaces moved to a **warm-neutral ramp** (hue ~40). The slight warmth separates the page from
pure-white cards and reads as considered rather than clinical.

Accents split into two roles: `--accent-*` for text and thin strokes, `--vivid-*` for fills where
area carries the contrast. **Every value was measured, not eyeballed** — four failed WCAG AA on
the first pass and were corrected:

| Token | Was | Now | Contrast |
| --- | --- | --- | --- |
| `--text-tertiary` | `#82827f` | `#71716e` | 3.6:1 → 4.6:1 |
| `--accent-green` | `#3f9142` | `#3a8540` | 3.9:1 → 4.6:1 |
| `--accent-blue` | `#2f6fd0` | `#2a66c2` | 4.3:1 → 4.9:1 on tint |

Depth comes from layered low-alpha shadows plus a 1px top highlight on cards — light from above,
rather than grey haze. Nested radii step down (14px card → 10px inner) so corners look concentric.

## Motion

One scale (90/140/200/260ms), two easings. Everything animates `opacity` and `transform` only,
both compositor-friendly. Charts draw in: lines animate `stroke-dashoffset`, bars scale from their
axis, dots pop with a slight overshoot. Page content rises in a 40ms stagger.

Under `prefers-reduced-motion` every animation is suppressed **and content is forced visible** —
the common bug here is entrance animation leaving elements stuck at `opacity: 0`. Verified.

## Interactions — no dead controls

`assets/ui.js` adds a small state layer. Every visibly-interactive element does something:

- **Date range** (topbar, all pages) — dropdown with keyboard nav; selecting reloads the view
  through a skeleton and toasts the new window. "Custom range…" opens a date modal.
- **Refresh** — skeleton-loads the content region, then confirms.
- **Ask Copilot** — modal with suggested questions.
- **Tabs** — roving tabindex, arrow-key navigation, panel switching where panels exist;
  where a channel genuinely has no data, it says so rather than faking a view.
- **Category chips** (Social) — swap the strategic read-out, the kicker, and the action button.
- **Range switcher** (SERP) — re-renders the trend from 3/6/12-month series.
- **Sortable tables** — click or Enter on a header; numeric vs string detected per column.
- **Search** — filters rows live, with a clear button and a real empty state.
- **Toggle** — "gaps only" filters the keyword table.
- **Send to strategy / plan** — pending → sent state, toast, and a live queue counter.
- **Export** — progress state, then a completion toast.

Modals trap focus, close on Escape or scrim click, and restore focus to the trigger.

## Verification

All 8 pages at 1440 / 900 / 390px: no console errors, no horizontal overflow, no unrendered
charts, and **no button without a handler** (an automated sweep flags any `<button>` lacking an
action, which is how the checks stay honest). 10/10 interaction tests pass. Contrast verified
computationally against WCAG AA.
