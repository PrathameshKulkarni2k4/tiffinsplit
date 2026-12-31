# Regression list

Every bug that shipped gets a line here, with the commit that fixed it.

## 2026-12-31 — UI pass (PR #65)

| # | Bug | Cause | Fixed in |
|---|---|---|---|
| 1 | Sheet painted under the header and the tab bar | `.page-fade` used `animation-fill-mode: both`, which leaves a stacking context; the sheet's `z-50` was trapped inside it | `fix(sheet): the sheet was painted under the header and the tab bar` |
| 2 | Hamburger menu see-through | menu used `chrome-glass`, which under refraction is `blur(2px)`; page text showed through | `fix(ui): the menu was see-through, settings hid its state, months showed zeros` |
| 3 | Tab bar fell to the top of the page | `.chrome-glass` set `position: relative`, overriding Tailwind's `fixed` / `sticky` | `fix(glass): the tab bar fell to the top` |
| 4 | Tab lens stranded on the last tab | `pointerup` outside a tab returned early; `pointercancel` never reset it | `fix(tabbar): the lens no longer strands, and it is glass, not a colour` |
| 5 | Tab lens jittered back and forth on release | `pointerup` reset the lens to the old active tab, then the route moved it again | `fix(tabbar): stop the release jitter, and add the press swell` |
| 6 | Tab lens sat slightly inside the bar corner | lens radius 28px at 6px inset, same as the bar's radius | `fix(tabbar, skeleton): lens corner concentric` |
| 7 | Label text clipped above its input | `Label` had `leading-none`; the input cut the text's line box | `fix(label): leading-none clipped the label text above its input` |
| 8 | Today auto-pick opened the wrong mess | `getMesses` sorts by name; the form opened on `messes[0]` (Krishna) instead of the most recent (Sonavane) | `fix(today): open on the mess you actually eat from` |
| 9 | Tab bar too narrow at 360px cap | capped bar left the bar lost in the middle of the screen | `fix(tabbar): back to full width, and taller tabs` |

## Test coverage

- `tests/` — 72 tests: split (20), billing (17), basket (10), month (10), portion (9), tiffins (6).
- Bugs 1–7 and 9 are layout / CSS — no unit test can fail on them; they were verified in the browser instead.
- Bug 8 is logic and has a test in `tests/tiffins.test.ts` (the last-batch / last-mess helpers).
