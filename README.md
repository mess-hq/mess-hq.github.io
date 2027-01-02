# Ministry of Extremely Serious Science

This repository builds one static site at the organization root. It owns headquarters, the project directory, each project overview, and the short introductions and recorded demonstrations linked from those pages.

| Path | Contents |
| --- | --- |
| `/` | Headquarters and the public project files |
| `/shallow-thought/` | Shallow Thought overview, quick start and featured case |
| `/shallow-thought/cases/001/` | A recorded formatter investigation with two follow-up choices |
| `/shallow-thought/docs/` | Operator’s manual and a local experiment |
| `/xenovox/` | Xenovox overview and agent switchboard |
| `/xenovox/dispatches/001/` | Fictional conversations and a local queue simulation |
| `/xenovox/docs/` | Operator’s manual for pairing, reading and queue permissions |
| `/xenovox/support/` | Host, browser and agent compatibility |
| `/second-look/` | Second Look preview and featured code review |
| `/second-look/reviews/001/` | Two interactive stories from a fictional shuttle booking PR |
| `/second-look/docs/` | Operator’s manual for local comparisons and optional AI assistance |

## Build and preview

Use Node.js 22 or newer. The generator uses only Node built-ins. No package installation, API keys or running product services are needed. Run these commands from the repository root.

```sh
node _src/build.mjs
python3 -m http.server 8008 --bind 127.0.0.1 --directory _site
```

Open [headquarters](http://127.0.0.1:8008/) or [Case 001](http://127.0.0.1:8008/shallow-thought/cases/001/). Serve at the origin root so paths such as `/assets/design.css` work from nested documents. Each build replaces the disposable `_site/` directory. Any static HTTP server can serve it.

**Before committing**, regenerate the checked-in documents and run the tests.

```sh
node _src/build.mjs --sync
node --test _tests/site.test.mjs
```

The existing GitHub Pages source is the root of `main`. It cannot run a custom Node build there. The sync command builds the same preview, copies its generated HTML and sitemap to the branch root, then checks the public files against the clean output. Commit those generated changes alongside the templates and assets. Never edit the generated pages directly. The pull request check repeats the comparison and tests without deploying anything. A merge to the configured branch can publish the result.

`_config.yml` excludes development sources, tests, captures and this README from the branch-based Pages build. Local previews use only the generated output. A stale route or unused public asset fails the comparison. Review and remove obsolete files explicitly, then rerun sync and the tests.

## Add a project

1. Confirm the project can be announced and check every proposed public link. Keep confidential drafts, artwork and captures outside this public repository, including its Git history.
2. Add the approved transparent illustration to `assets/`. Record its actual dimensions and a descriptive alternative. A double-resolution export is optional.
3. Append one entry to `projects` in [the catalog](_src/catalog.mjs). Keep the slug stable even if the source repository moves. The directory, file numbers, navigation, product pages, canonical URLs and sitemap use the same filtered catalog in declaration order.
4. Run sync and the tests. Open the new route directly, follow its navigation, and check the directory at phone and desktop widths.

For example, an entry for a fictional notebook could look like this after adding its artwork.

```js
{
  visibility: 'public',
  slug: 'field-notes',
  name: 'Field Notes',
  cli: 'notes',
  category: 'Local notebook',
  summary: 'Record an observation alongside the experiment that produced it.',
  accent: 'pine',
  art: {
    file: 'notebook.png',
    width: 1272,
    height: 1120,
    caption: 'Field notebook',
    alt: 'A ruled notebook and pencil on the laboratory desk',
  },
}
```

Only the literal visibility `public` enters the build. Missing visibility and drafts are filtered before rendering or copying project assets. The catalog stays on the build side. The browser receives the resulting pages and their local assets. There is no client project list or separate search index. Filtering protects the generated site. Anyone can read files committed to this repository.

Release availability is independent of visibility. For an announced project, set `availability: 'coming-soon'` to stamp both the directory entry and the overview. When the release is available, change that field to `'released'`, keep `visibility: 'public'`, then sync and test. Omitting availability preserves the original unstamped layout. Release status never creates a link or changes a route.

The overview uses the summary by default. Supply `introduction`, `motto`, `links.source`, a featured section or product-specific pages when there is content to support them. Omit `accent` for the original rust trim. For a larger project, follow [Shallow Thought](_src/shallow-thought.mjs). Each child page declares a lowercase relative path ending in `/`, navigation label, document title, action and HTML renderer. A primary page supplies the leading action. Set `outline` to override its navigation styling. A child page with a `note` appears as an inline link below the actions, outside the masthead. Use `italicSuffix` to emphasize the end of a single-word name and `footer` to customize the division and slogan. A local script can enhance an individual page. Shared layout and navigation live in [_src/layout.mjs](_src/layout.mjs).

The optional `portrait` field names a local 512 × 512 image beside a project’s `motto`. It has empty alt text because it repeats the identity in the heading. Shallow Thought appears only in Fig. 01, so its motto stays text-only.

## Sources and behavior

[ShallowThought](https://github.com/mess-hq/ShallowThought) owns the CLI, [build instructions](https://github.com/mess-hq/ShallowThought#build-and-run-from-source), [investigation guide](https://github.com/mess-hq/ShallowThought/blob/main/docs/investigations.md), and [follow-up example and reports](https://github.com/mess-hq/ShallowThought/tree/main/examples/follow-up). Check these before changing commands, requirements or results here.

The manual was checked against [276a872](https://github.com/mess-hq/ShallowThought/commit/276a87234b32baff5e61aa4ea05fa6f176d68e7c). The six handoff commands were run sequentially in a fresh directory with a locked release build and Go 1.27.5 on Linux. Ordered passed six cases and recorded two timings. Sorted failed first-occurrence order and skipped timing. The manual names the two report paths, links to the build and guides, and clarifies the shell, absolute PATH and lack of a memory limit or sandbox.

Case 001 replays the [long-tab report](https://github.com/mess-hq/ShallowThought/blob/main/examples/follow-up/reports/tab.txt). A euro sign leaves both predictions possible. Newline separates them. The original mismatch still rejects the candidate. The page sends no prompts and executes no visitor code. Selection updates the local status, `?test=euro` or `?test=newline`, and tab storage when available. Explicit URLs take precedence. Without JavaScript, both results are readable.

Dispatch 001 is a self-contained simulation. Switching lines preserves the queued question on Platform tests. Restart and reload return to Release notes. The walkthrough is readable without JavaScript. The simulation uses no storage or network services.

Review 001 follows two stories across a three-commit PR. The build renders all six cases, with Before and This PR outcomes for the same request and a Why? disclosure for code and test evidence. The page script switches between stories and preserves each selected case until reload. Without JavaScript the full walkthrough remains readable. No repository or AI provider is contacted. Fig. 03 uses a locally served, transparent WebP created for this site from the switchboard illustration.

## Visual checks

The [capture index](_tests/README.md) links desktop and mobile reviews in both themes. The project illustrations, paper grain, sunburst, Fraunces faces and DM Sans are served locally. Font sources and both OFL texts are in [assets/fonts](assets/fonts). The live lockup, four bands and type settings share [one stylesheet](assets/design.css). The [campus drawing](_src/campus.mjs) adapts the supplied terminal skyline primitives. To regenerate its static plate, call `drawCampus(canvas)` on a 1704 × 1314 HTML canvas and export it as a transparent PNG.

### Shallow Thought illustration

The Shallow Thought overview uses one local [illustration](assets/shallow-thought-hero.webp) in Fig. 01. The drawing combines the skyline from the [original research terminal](https://github.com/mess-hq/mess-hq.github.io/blob/df621b12066ff1f92f6fce963474b1226aff2315/assets/research-terminal.png) at `df621b1` with the [original idle pose](https://github.com/mess-hq/ShallowThought/blob/d4a5f5a83bcc1266cc772e570f5e70c1f326db46/assets/brand/exports/idle.png) at `d4a5f5a`. The product owns the character. The website owns this scene. The small bezel dial is separate from the 24-ray Ministry seal in the masthead.

For new comparisons use the [BRAND.1a idle portrait](https://github.com/mess-hq/ShallowThought/blob/69213d76c4edc311cf9723d2e54bf5e122cd6fe8/assets/brand/exports/idle.png) and [asset manifest](https://github.com/mess-hq/ShallowThought/blob/69213d76c4edc311cf9723d2e54bf5e122cd6fe8/assets/brand/manifest.tsv) at [69213d7](https://github.com/mess-hq/ShallowThought/commit/69213d76c4edc311cf9723d2e54bf5e122cd6fe8). The [website handoff](https://github.com/mess-hq/ShallowThought/blob/69213d76c4edc311cf9723d2e54bf5e122cd6fe8/assets/brand/README.md#website-handoff) preserves the full skyline scene. The product portrait serves as a reference only.

| Source | SHA-256 |
| --- | --- |
| Original website skyline at `df621b1` | `376abbd16a2b94c3e7f38a71491f38fbb460fb40cd9210ea1d686a49cff43528` |
| Original idle pose at `d4a5f5a` | `49e67e0128200e0fa09eb78ecc60007f876d47cfbaa4d85d7eb7cd80f6dcec8a` |
| BRAND.1a idle reference at `69213d7` | `6c426c38327fb9f278e5d59f36a53d1e83ceab7a351e137f6dda8919a502ede8` |
| Illustrated PNG with rear-mounted arms | `095fd2ff3208d296ccfa1d940874d81041f3c2a1a25a5829630f20a0546ff4ca` |
| Served WebP | `1bdebf4cfd25182d8873932b9fa84acc42f01f5f1f3aa2d79246c8e4ceac72f4` |

The build copies the 454,202-byte transparent WebP unchanged. At 1337 × 1177 pixels it covers the widest rendering (about 591 CSS pixels) at 2× density. The canvas and the static fallback use the same file. Keep the source PNG, pose reference and comparison tools outside the site.

### Browser checks

For optional end-to-end tests, install Python Playwright and its browsers in a development environment. With the preview running in another terminal, run the following from the repository root.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium firefox
python3 _tests/browser.py
BROWSER=firefox python3 _tests/browser.py
```

Set `SITE_URL` for a different preview origin, `CHROMIUM` for a local Chromium executable, or `CAPTURE_DIR` to save public PNGs outside the checkout. The browser suite covers both themes, breakpoints, keyboard focus, history, direct links, high-density artwork, disabled storage and disabled JavaScript.
