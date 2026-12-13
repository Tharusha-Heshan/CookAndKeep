# Cook & Keep brand guide

<p align="center"><img src="logo.png" width="420" alt="Cook &amp; Keep logo"></p>

## The idea
**A lidded pot whose body is a bookmark: cook it, keep it.** The pot stands for finding and cooking recipes. The bookmark notch stands for keeping your favourites, notes and photos.

## Files (`assets/brand/`)
| File | Use |
|---|---|
| `symbol.svg` | The mark on its own (256 grid). The master for every size above 24 px. |
| `symbol-small.svg` | Simplified cut for 24 px and below: no knob, thicker parts. |
| `wordmark.svg` | "Cook & Keep" in Recursive Bold, outlined (no live text). |
| `lockup-horizontal.svg` | Symbol + wordmark, the default logo. |
| `app-icon.svg` | White symbol on a full-bleed brand-red square. |

In-app PNGs (1x/2x/3x) live in `assets/logo/` and are used through `<Logo>` (`src/components/ui/Logo.tsx`).

## Colour
| | HEX | RGB |
|---|---|---|
| **Brand red** | `#C81D25` | 200 29 37 |
| Ink | `#1C1716` | 28 23 22 |
| White | `#FFFFFF` | 255 255 255 |

- The logo uses one colour: brand red, or white reversed out of brand red.
- In the app the **same red** fills every primary button, selected chip, badge and the active tab, in light and dark mode. On dark surfaces, red *text* uses the lighter `#FF6B5E` for contrast, but fills stay brand red.
- White on brand red has a contrast ratio of 5.7:1.

## Type
- Logo: Recursive Bold (SIL OFL, see `assets/logo/Recursive-OFL.txt`).
- App: Fraunces for titles, the system font for everything else. Four sizes (32 / 22 / 16 / 13) and two weights (400 / 600).

## Clear space and minimum size
- Keep clear space around the logo equal to the height of the lid on every side.
- Minimum sizes: the symbol at 16 px (use `symbol-small.svg` at 24 px and below); the horizontal lockup at 120 px wide.

## Don't
- Recolour the mark in anything other than brand red, ink or white.
- Add gradients, shadows or outlines to the mark.
- Stretch, rotate or rearrange the pot and the wordmark.
- Set the wordmark in another typeface.
