# Design system

All tokens live in `app/globals.css`. Light values are on `:root`; dark values override them under `.dark` (set by `next-themes`).

## Colour

Colours are bare RGB channels so they can take an alpha:

```css
color: rgb(var(--text-strong));
background: rgb(var(--fill-brand-strong) / 0.2);
```

| Role | Tokens |
| --- | --- |
| Text | `--text-strong`, `--text-weak`, `--text-brand`, `--text-disabled`, `--text-error`, `--text-inverse-strong` |
| Surfaces | `--background-base`, `--background-raised`, `--background-overlay` |
| Fills | `--fill-weak`, `--fill-weaker`, `--fill-brand-strong`, `--fill-brand-weak`, `--fill-disabled`, … |
| Hairlines | `--stroke-color-weak` (a colour, for borders) |

`--stroke-*`, `--overlay-hover`, `--overlay-press` and `--elevation-*` are complete `box-shadow` values, not colours:

```css
.control:hover { box-shadow: var(--ring-weak-hover), var(--overlay-hover); }
```

Never pass a `--stroke-*` token to `rgb()` or use it in `border`: it isn't a colour, and the whole declaration is silently dropped.

A colour token that already carries an alpha (`--grey-light-700` is `0 9 51 / 0.65`) can't take a second one: `rgb(0 9 51 / 0.65 / 0.2)` is invalid and the declaration is dropped. `--text-strong` is opaque in both themes for this reason, so `rgb(var(--text-strong) / 0.2)` works; don't add an alpha to `--text-weak`, `--text-disabled` or `--icon-*`.

## Focus

One global rule draws focus as a 2px brand `outline` with a 2px offset. It's an outline rather than a box-shadow so component shadows can't override it. Don't set `outline: none`; inside an `overflow: hidden` parent, use a negative `outline-offset`.

## Layout

One reading column: `--measure` (540px) plus `--gutter` (24px) either side. Post demos break out wider on larger screens.

The header, the footer, the home page and case studies use `--frame` (1080px), so the site name and nav sit in the same place on every page. The nav is Effort Keeper, Writing and the theme switch, and drops under the name below 350px. The footer has LinkedIn, GitHub and Email on every page.

A link that stands alone takes `site.tap` for a 44px high tap target. The last post leads back to the first.

The home page is the intro, the work, the writing and the record. The work is the working island in a wide frame (`components/work/play-frame.tsx`), a short text, and four clips as whole phone screens (`components/work/clip-tiles.tsx`, `row`), which scroll sideways below 720px. The writing is two columns of links, each a title over its description, one column below 720px. The post demos live in the posts. Each role in the record has one line under it.

## Case studies

`app/work/effort-keeper` opens with a working piece and two clips in a row, then the island in a wide frame (the home page already opens with it), then twelve tiles (`clip-tiles.tsx`, chosen by `picked`), then the index inside a disclosure. Three decisions sit between the island and the tiles, in `_data/decisions.ts`; each one is taken from the app's own rules. Data is in its `_data` folder.

- **Clips take turns.** `components/work/clip.tsx` plays muted, one at a time (`turns.ts`): when a clip ends, the next one on screen starts. Pointing at one gives it the turn. Sound is opt-in, there is always a pause button named after its clip, and nothing plays by itself under reduced motion. Files load when the clip is within 300px of the screen.
- **Working pieces** (`play-frame.tsx`) are small static pages in `public/work/effort-keeper/play`, in a sandboxed frame, loaded within 400px of the screen. `first` marks one on the first screen: its picture is preloaded. `phone` is for a frame with another shape on phones, which get their own `<poster>-phone-<theme>.webp`. They let vertical swipes scroll the page.
- **The index** (`clip-index.tsx`) is every clip as text with one player, beside the list from 860px, in a dialog below that. `#clip-<id>` opens a clip.
- **The buddies** (`buddies.tsx`) and the theme switch (`claw-theme.tsx`, also run by the button in `lights.tsx`) only move when touched. The theme switch falls back to the circle when the browser has no view transitions or its pictures haven't loaded, and to nothing under reduced motion.
- To add a clip: put `<id>-light.mp4`, `<id>-dark.mp4` (528px wide) and their first frames as `.webp` in `public/work/effort-keeper/clips`, and a row in `_data/clips.ts`.

## Small surprises

The site has three, and none of them is needed to use it. Each one waits for a touch and says nothing about itself.

- **The theme switch** on the home and Effort Keeper pages is a buddy clawing the page open, and a sunrise going back. Everywhere else it's the circle, which "The boring components" describes.
- **The full stop** after KovaaK Games (`components/site/full-stop.tsx`) is an aim trainer: five targets around the intro, then the time. Pointer only, so it's hidden from screen readers and out of the tab order. It goes home after 4 seconds alone.
- **The 404 page** has a buddy asleep on the line. Poke it and it wakes up, then nods off again.

A new one replaces one of these.

## Type

Allo (Josh Puckett, SIL OFL 1.1) for everything and Geist Mono for code, used through role tokens. Allo's roundness is fixed at 0, its sharpest, in `app/fonts/allo-sharp.woff2`; `scripts/build-allo.py` builds that file, and the licence is next to it. It has weights 400 to 600 only. Each size has exactly one line height; apply a role with `font: var(--type-body)` and adjust only the weight.

Every role is in rem, so text follows the reader's font-size setting. The table gives the sizes in px at the default setting. `--measure` is in rem too.

| Token | Size / line height | Use |
| --- | --- | --- |
| `--type-hero` | 24–32 / 1.25, 500 | Home intro, home and case study titles |
| `--type-figure` | 17 / 1.4, 500 | Figure titles, clip names |
| `--type-display` | 30 / 1.2, 600 | Post title |
| `--type-title` | 22 / 30, 500 | Page title |
| `--type-heading` | 20 / 28, 600 | Section heading, on every page |
| `--type-body` | 16 / 28 | Reading text |
| `--type-row` | 15 / 24 | List rows, links, site name |
| `--type-small` | 14 / 22 | Metadata, descriptions, nav |
| `--type-caption` | 13 / 20 | Captions, list headings, footer |
| `--type-label` | 12 / 16 | Code labels |
| `--type-code` | 13 / 21, mono | Code blocks |

The reading column is `--measure` (540px), about 70 characters a line. Code wraps, with the wrapped part two characters in, so nothing hides past an edge. Dates and year ranges use `tabular-nums`.

## Motion

- Hover colour changes: 150ms `ease`.
- State changes: 200–300ms `--ease-out-cubic`.
- Nothing animates on scroll or page load. Motion answers to input.
- Anything that loops on its own has a pause control (`<Demo loop>` in posts).
- Keyboard-driven changes (arrow keys in tabs and segmented controls) snap instead of animating.
- Infinite loops and JS-driven animations check `useReducedMotion()`; `MotionConfig` only stops transform and layout animations.
- `prefers-reduced-motion` collapses CSS durations globally, and `MotionConfig reducedMotion="user"` does the same for Framer Motion.
- The theme switch grows the new theme as a circle from the toggle (View Transitions API), or plays the buddy on the home and Effort Keeper pages. Both are skipped under reduced motion.

## Sharing

Every page has its own share image in `app/og/[image]/route.tsx`, drawn by `app/_og/og.tsx` in Allo. The Effort Keeper card is the name over the island (`app/_og/island.jpg`). A new page passes its address, title and image to `share()` in `lib/share.ts`, or it inherits the home page's card.

## Words

British spelling (colour, favourite), sentence case for titles and headings, and straight quotes and apostrophes.
