# MAGZ: designmagz.dev

Portfolio site of Magnus Nytrøen (MAGZ): case studies, field notes and the MAGZ design system.

**Live:** <https://www.designmagz.dev>

Plain HTML, CSS and JavaScript with no build step. Most pages use Tailwind CSS from its CDN plus a shared `styles.css`, so you need an internet connection to see them styled correctly.

## Run locally

With Node.js installed, run this from the project root:

```sh
npx serve -l 3000
```

Then open <http://localhost:3000>. `serve` supports URLs without `.html`, as the live site does.

Two small servers are also included, both on port 3000:

```sh
node serve.mjs
powershell -ExecutionPolicy Bypass -File serve.ps1   # Windows, no Node.js needed
```

These do not support URLs without `.html`. Links such as `/work` return a 404, so open `/work.html` directly.

## Structure

| Path | Contents |
| --- | --- |
| `index.html`, `work.html`, `practice.html`, `blog.html` | Home, work overview, About and blog overview |
| `work-*.html`, `magmark.html` | Case studies and smaller projects |
| `blog-*.html` | Blog posts |
| `magz-design-system.html` | Design system page, with its own styles |
| `styles.css` | Shared styles that Tailwind utilities don't cover |
| `lightbox.js` | Full-screen viewer for content images |
| `case-video.js` | Plays case study clips while they are on screen |
| `case-pan.js` | Slowly pans tall images inside a fixed window |
| `templates/case-study.html` | Case study blocks and the rules for using them |
| `assets/`, `brand_assets/` | Site media; logo and brand guidelines |
| `vercel.json`, `sitemap.xml`, `robots.txt` | Hosting and search engine settings |

Each script starts with a comment explaining its options.

## Add a case study

1. Copy an existing `work-*.html` page for the head, navigation, footer and scripts.
2. Build `<main>` from the blocks in `templates/case-study.html`, following the rules in its opening comment.
3. Update the title, description and canonical URL in `<head>`.
4. Put media in `assets/<project>/`.
5. Link to the page from `work.html`, and from `index.html` if it should be featured.
6. Add the page to `sitemap.xml`.

For a blog post, copy a `blog-*.html` page, link to it from `blog.html`, then follow steps 3, 4 and 6.

To keep a page out of search results, set its robots meta tag to `noindex, follow` and leave it out of the sitemap. Anyone with the URL can still open it.

## Conventions

- **Links:** leave out `.html` (`href="work"`, not `href="work.html"`).
- **Colours and fonts:** these are set in the `tailwind.config` block in each page, so a change must be repeated on every page. The design system page is separate.
- **Type:** DM Serif Display for `h1`, DM Sans for the rest. Case studies also use the serif for some smaller headings.
- **Images:** use web-sized files. Some large source files are excluded in `.gitignore`.
- **Lightbox:** add `data-no-zoom` to heroes, covers and overview images.
- **Motion:** respect `prefers-reduced-motion`, as the video and pan scripts do.

## Screenshots

With a local server running and Puppeteer installed (`npm install --no-save puppeteer`):

```sh
node screenshot.mjs http://localhost:3000/work.html work
```

This saves a numbered, full-page image in `temporary screenshots/`, which Git ignores. The last argument is an optional label.

## Hosting

The site is configured for Vercel. `vercel.json` turns on URLs without `.html` and holds redirects. When you rename a page, add a redirect from its old URL.
