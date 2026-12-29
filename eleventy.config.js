import markdownIt from "markdown-it";
import { fromHighlighter } from "@shikijs/markdown-it";
import { createHighlighter } from "shiki";
import { randomBytes, pbkdf2Sync, createCipheriv } from "node:crypto";

// home page: how many posts to list, and how many older ones to link at the bottom
const HOME_POSTS = 5;
const MORE_POSTS = 4;

export default async (eleventyConfig) => {
  // treat src/assets as root for management of favicons etc.
  eleventyConfig.addPassthroughCopy({"src/assets": "."});

  // setup syntax highlighting with Shiki
  const highlighter = await createHighlighter({
    themes: ["everforest-dark", "github-light-high-contrast"],
    langs: ["nix", "bash", "terraform",  "python", "rust", "javascript", "typescript", "html", "css", "json", "markdown"],
  });

  const md = new markdownIt({
    html: true,
    linkify: true,
    typographer: true
  }).use(
    fromHighlighter(highlighter, {
    themes: {
      light: "github-light-high-contrast",
      dark: "everforest-dark"
      },
    // comments: darkened to stay readable on the code background
    colorReplacements: { "github-light-high-contrast": { "#66707b": "#5f685c" } }
    })
  );

  // let wide tables scroll on small screens
  md.renderer.rules.table_open = () => '<div class="table"><table>\n';
  md.renderer.rules.table_close = () => "</table></div>\n";

  eleventyConfig.setLibrary("md", md);

  // collections
  eleventyConfig.addCollection("posts", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/posts/*.md");
  });

  eleventyConfig.addCollection("publicPosts", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft);
  });

  // newest first: the posts listed on the home page
  const newestFirst = (collectionApi) =>
    collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft)
      .sort((a, b) => b.date - a.date);

  eleventyConfig.addCollection("homePosts", (collectionApi) =>
    newestFirst(collectionApi).slice(0, HOME_POSTS));

  // older posts to link at the bottom: featured ones, then the newest. Posts in a
  // series are featured unless they say `featured: false`; others need `featured: true`
  eleventyConfig.addCollection("morePosts", (collectionApi) => {
    const isFeatured = ({ data }) => data.featured ?? Boolean(data.series);
    const older = newestFirst(collectionApi).slice(HOME_POSTS);
    const featured = older.filter(isFeatured);
    const rest = older.filter(post => !isFeatured(post));
    return [...featured, ...rest].slice(0, MORE_POSTS);
  });

  // sections: posts tagged "personal" are personal; everything else defaults to technical
  const isPersonal = (post) => (post.data.tags || []).includes("personal");

  eleventyConfig.addCollection("technicalPosts", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft && !isPersonal(post));
  });

  eleventyConfig.addCollection("personalPosts", (collectionApi) => {
    return collectionApi.getFilteredByGlob("src/posts/*.md")
      .filter(post => !post.data.draft && isPersonal(post));
  });

  // opening words of a rendered post, as plain text, for the home page
  eleventyConfig.addFilter("excerpt", (html, count = 50) => {
    const words = (html || "")
      .replace(/<(pre|table|figure|h[1-6]|sup)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .trim()
      .split(/\s+/);
    if (words.length <= count) return words.join(" ");
    return words.slice(0, count).join(" ").replace(/[.,;:]+$/, "") + "…";
  });

  // encrypt content for draft posts
  eleventyConfig.addFilter("encrypt", (content) => {
    const password = process.env.DRAFT_KEY;
    if (!password) return "";
    const salt = randomBytes(16);
    const key = pbkdf2Sync(password, salt, 100000, 32, "sha256");
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(content, "utf8"), cipher.final()]);
    return JSON.stringify({
      s: salt.toString("base64"),
      i: iv.toString("base64"),
      t: cipher.getAuthTag().toString("base64"),
      d: encrypted.toString("base64")
    });
  });

  eleventyConfig.addFilter("removeHeadings", (content) => {
    return content.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '');
  });

  // safely emit a value as a JSON string (for JSON-LD structured data)
  eleventyConfig.addFilter("jsonString", (value) => JSON.stringify(value ?? ""));

  // notes
  eleventyConfig.addPairedLiquidShortcode("note", (content, type) => {
    const className = type ? `note ${type}` : 'note';
    return `<div class="${className}">${md.render(content.trim())}</div>`;
  });

  // footnotes
  eleventyConfig.addLiquidShortcode("fnref", (num) => {
    return `<sup><a href="#fn${num}" id="fnref${num}">${num}</a></sup>`;
  });

  eleventyConfig.addPairedLiquidShortcode("footnotes", (content) => {
    return `<div class="footnotes">
      <h3>Footnotes</h3>
      ${content}
    </div>`;
  });

  eleventyConfig.addPairedLiquidShortcode("footnote", (content, num, title) => {
    const titleText = title ? ` ${title}` : '';
    return `<div class="footnote" id="fn${num}">
      <p><strong>${num}.${titleText}</strong> ${md.render(content.trim())}
      <a href="#fnref${num}" class="footnote-backlink">↩</a></p>
    </div>`;
  });

  // series
  eleventyConfig.addFilter("getSeriesPosts", (collectionApi, currentSeries) => {
    if (!currentSeries) return [];
    return collectionApi.all
      .filter(post => post.data.series === currentSeries)
      .sort((a, b) => new Date(a.data.date) - new Date(b.data.date))
      .map((post, index) => ({
        ...post,
        seriesIndex: index + 1
      }));
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      layouts: "../layouts"
    },
    markdownTemplateEngine: "liquid"
  };
};
