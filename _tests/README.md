# Visual review

Chromium on Linux, device scale 1, after the local fonts loaded. Open a capture to inspect the full page. These compressed review copies are excluded from the served site.

| Page | Desktop · 1024 px | Mobile · 390 px |
| --- | --- | --- |
| Headquarters | [Light](captures/hq-1024-light.webp) · [Dark](captures/hq-1024-dark.webp) | [Light](captures/hq-390-light.webp) · [Dark](captures/hq-390-dark.webp) |
| Shallow Thought | [Light](captures/product-1024-light.webp) · [Dark](captures/product-1024-dark.webp) | [Light](captures/product-390-light.webp) · [Dark](captures/product-390-dark.webp) |
| Operator’s manual | [Light](captures/manual-1024-light.webp) · [Dark](captures/manual-1024-dark.webp) | [Light](captures/manual-390-light.webp) · [Dark](captures/manual-390-dark.webp) |
| Case 001 · Euro sign | [Light](captures/euro-1024-light.webp) · [Dark](captures/euro-1024-dark.webp) | [Light](captures/euro-390-light.webp) · [Dark](captures/euro-390-dark.webp) |
| Case 001 · Newline | [Light](captures/newline-1024-light.webp) · [Dark](captures/newline-1024-dark.webp) | [Light](captures/newline-390-light.webp) · [Dark](captures/newline-390-dark.webp) |

## Shallow Thought · Fig. 01

The Shallow Thought captures above show the [BRAND.3 illustration with rear-mounted arms](../README.md#shallow-thought-illustration). Compare them with the [BRAND.2 captures at `2e3e1e3`](https://github.com/mess-hq/mess-hq.github.io/tree/2e3e1e355f9024312046d2a36d550b6f523410a6/_tests/captures) and the [original captures at `df621b1`](https://github.com/mess-hq/mess-hq.github.io/tree/df621b12066ff1f92f6fce963474b1226aff2315/_tests/captures) at the same width and theme. Both upper arms should disappear behind the drive, with brass pivots visible only at the elbows. Check the intact arch, keyboard and loose cable, the glove supporting the tilted head, the four drive stripes and the separate Ministry seal. With scripting disabled the WebP itself should carry the same accessible name as the canvas.

To repeat the comparison, set `CAPTURE_DIR` to a separate directory for each build and follow the [browser checks](../README.md#browser-checks). The four `product-*.webp` review copies use Chromium 156 screenshots encoded with libwebp 1.6.0 at quality 93 and method 4.

## Original reference comparison

The following measurements and notes describe the earlier research terminal.

The unmodified offline reference and product overview were captured at matching component widths in Chromium 156. Each row covers light and dark. The measurements below use the original PNG screenshots, before compression. The geometry column gives the largest absolute change in x, y, width or height across the masthead, lockup, heading, action row, illustration with caption and case folder. The last two columns give the mean absolute RGB channel difference inside the illustration box on a 0–255 scale.

| Width | Maximum geometry change | Illustration, light | Illustration, dark |
| ---: | ---: | ---: | ---: |
| 1024 | 0 px | 0.273 | 0.252 |
| 791 | 0 px | 0.353 | 0.278 |
| 790 | 0 px | 0.353 | 0.278 |
| 681 | 0 px | 0.340 | 0.276 |
| 680 | 0 px | 0.273 | 0.251 |
| 390 | 0 px | 0.276 | 0.255 |
| 320 | 0 px | 0.273 | 0.251 |

For a repeat check, serve the design kit’s reference directory separately. Open `Shallow-Thought-Reference.html` and the local product overview in the same browser at 100% zoom. Match the theme and width, wait for `document.fonts.ready`, move the pointer off the controls, and capture both full pages. Blend the two captures at equal opacity. Inspect the seal, both title baselines, the silhouette and cable, and the case tab and rules. Repeat the manual and both outcomes at desktop and phone sizes.

### Differences from the single-product reference

- The lockup identifies Ministry home. It returns to the directory. Product and report links use real paths. The diagonal arrow uses a rotated right arrow because the system fallback font could display a missing glyph.
- The approved transparent terminal export is drawn onto a canvas for the reference’s scaling behavior. The PNG alone remains available without scripting. The paper uses the exported grain. Minor differences remain in raster sampling. Colors, lettering and source illustration are unchanged.
- The manual adds verified links and execution details. Narrow tablet code blocks use less padding to keep each command on one line. At 360 px and below, slightly smaller definition lists keep hypothesis labels together. The desktop and 390 px result panels retain the original geometry.
- On very wide screens the sheet is capped at 1200 px, with the masthead and ribbon extending to both edges. The campus plate, Ministry motto and numbered project directory are new proposals for review.
