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

- One quiet column with system fonts and small headings.
- The sprout stands on the footer, which is the ground. Light and dark mode
  swap the sky and the earth.
- The home page lists the newest five posts. The ground links to the four most
  viewed of the rest, with no heading, and stays empty until there are more
  than five posts. Both numbers are at the top of `eleventy.config.js`.
- Views come from Cloudflare at build time (`src/_data/views.js`), using the
  build variables `ANALYTICS_TOKEN` and `ANALYTICS_ZONE_ID`. Without them, the
  links are the newest first.
- The home page shows the first 50 words of each post. The whole post is
  clickable.
- Projects in the footer come from `src/_data/projects.json`.
- A `---` in a post becomes a dash and a dot.
- Header links are text, so the light/dark toggle is the only icon. It is the
  logo's disc without the sprout: the sun is up by day, in the ground at night.
