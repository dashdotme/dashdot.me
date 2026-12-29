# Design notes

Records of how the blog looks and the palettes worth coming back to.
Nothing in this folder is part of the built site.

## Palettes

| | Status | Colours | Screens |
|---|---|---|---|
| Moss | First choice, in use since December 2026 | [moss.css](palettes/moss.css) | [moss.webp](screens/moss.webp) |
| Navy, cream and gold | Second choice, for a future redesign | [navy-cream-gold.css](palettes/navy-cream-gold.css) | [navy-cream-gold.webp](screens/navy-cream-gold.webp) |

Both files use the same names, so either can replace the colour block at the
top of `src/assets/style.css`. Text and links in both reach 4.5:1 contrast, in
light and dark.

To switch fully, also change:

- the `theme-color` values in `layouts/base.liquid` and `src/assets/site.webmanifest`
- the favicons, using the matching file in `logo/`

## Logo

A sprout above ground with its seed below, in a disc: the sky is dark and the
earth is light. There is a version for each palette in `logo/`, plus black and
white. The header logo takes its colours from `--logo-sky` and `--logo-earth`.

## How the site works

- One quiet column with small headings. Source Serif 4 for headings, Schibsted
  Grotesk for everything else. Both are self-hosted from `src/assets/fonts`, under
  the SIL Open Font License.
- The sprout stands on the footer, which is the ground. Light and dark mode
  swap the sky and the earth.
- The home page lists the newest five posts. The ground links to up to four
  older ones, with no heading, and stays empty until there are more than five
  posts. Featured posts come first, and the newest of the rest fill any gaps.
  Posts in a series are featured by default; `featured: true` or
  `featured: false` at the top of a post overrides that. Both numbers are at
  the top of `eleventy.config.js`.
- The home page shows the first 50 words of each post. The whole post is
  clickable.
- Projects in the footer come from `src/_data/projects.json`.
- A `---` in a post becomes a dash and a dot.
- Header links are text, so the light/dark toggle is the only icon. It is the
  logo's disc without the sprout: the sun is up by day, in the ground at night.
