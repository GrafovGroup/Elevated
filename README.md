# Elevated.ca

Static English and French website for commercial elevator maintenance, modernization, equipment and planning.

## Recover the site

Use Node.js 22 or newer. Run these commands in the repository root. No package installation is needed to build or preview.

```sh
node build.mjs --release
node search-check.mjs --release
node preview.mjs
```

Open [English](http://127.0.0.1:8974/) or [French](http://127.0.0.1:8974/fr/). The private preview writes to dist, blocks search indexing and disables submission. Stop the preview before running the browser suite.

The ready-to-host copy is in release. Deploy its contents, including .htaccess, to the dedicated Elevated.ca document root on an Apache-compatible web host. Keep source, diagnostics, repository metadata and backups outside the public directory. Preserve the prior deployment and the mail records. Check the certificate for the apex and www, HTTPS redirects, translated error pages, robots.txt, sitemap.xml and both request forms before accepting a deployment. Restore a previous release from its Git commit if needed.

## Editing

- Assign each page and secondary editorial image its own photograph in photography.mjs. Keys combine the locale and shared route ID. The page photo supplies its localized description and search previews. A tile also needs its 720px rendition. Run search-check.mjs to check full-size photos, responsive variants, deferred slides, error pages and social metadata. Keep studio textures and interface icons separate.
- Choose a short filename that describes the subject in the page language. Use lowercase letters and hyphens, with the same base name for a tile and its -720.webp version. When replacing a published path, record it in image-redirects.json relative to assets/ and point all previous names directly to the final file. Deploy the images before the HTML and include release/assets/.htaccess to preserve old links. Test the old URLs for one permanent redirect and the new URLs for a direct 200 response.
- Keep the original WebP for fallback, search, social sharing and the lobby animation. For a smaller download, place the matching AVIF next to its WebP with a width suffix such as `-1056.avif`. The media conditions in pictures.mjs reflect measured image crops and screen densities. Recheck both languages at phone and desktop sizes when changing the layout. The 1536 px alternative must match the full dimensions.
- For a new rendition, use the same master, crop and colour space. Compare it with the original WebP at the target size before including it. Check the net byte savings and review fine details. The build checks filenames, widths, uniqueness, placement and size savings. Keep the AVIF MIME type and caching rules in release/assets/.htaccess.

- build.mjs generates both languages. catalogue.mjs, extended.mjs, directory.mjs, company.mjs, markets.mjs and answers.mjs supply content. Preserve existing public paths and language pairs.
- descriptions.mjs supplies shorter English and French search descriptions when needed. Each language falls back to its page introduction. The search check enforces 25–160 characters on sitemap pages and checks consistency with Open Graph and structured data.
- titles.mjs provides localized search titles where the standard heading needs adjustment. Use 30–60 characters including the automatic “ — Elevated” suffix as the editorial target for sitemap pages. The search check compares decoded titles across languages and checks the Open Graph and structured data values.
- headings.mjs supplies visible service headings separately from navigation labels and search titles. Commercial tools and company pages keep their headings in their templates. The sitemap checks require one unique H1 per page, with an editorial target of 25–60 visible characters. The browser suite checks heading visibility across screen sizes.
- section-headings.mjs contains bilingual prompts for service requests. Each sitemap page needs at least one H2. Aim for 15–65 characters and use distinct, descriptive wording for each section. Run search-check.mjs for the HTML and test.cjs for the rendered headings, including calculator steps. Step numbers are excluded from the character count.
- subheadings.mjs supplies bilingual H3s for service links and city examples. Each sitemap page has a descriptive subsection after an H2 in the HTML. Aim for 15–65 characters, distinct across the catalogue. Use labelled navigation for shared footer links and keep changing calculator results separate from their H3 labels. Run the search, layout, decision and location checks after changes.
- Use H4s only for groups nested under an H3. The service directory, project checklist, design documents and calculator results use 15–65 characters per heading. Keep headings with the content they describe as filters and checklist selections change. The browser checks cover all topics including optional planner items.
- Use H5s for distinct details within an H4, such as requested additions to a contract or a repair cost comparison. Keep the labels stable as results change. Browser tests check nesting, accessibility, uniqueness and the 15–65 character editorial range in English and French.
- Use an H6 only for a subsection inside an H5. A single result, list or action needs no extra heading. The HTML and browser checks compare H6 counts across language pairs and check nesting, uniqueness and the 15–65 character editorial range.
- assets/decisions.js and assets/commercial.js manage comparisons, capital planning and non-binding estimates in Canadian dollars. Keep all availability and schedule claims subject to confirmation.
- assets/designer.js, room.js and ride.js in assets provide interactive cabin design and the ride. The site hosts its own Geist font, scripts and visual assets.
- formspree.mjs holds the public submission endpoint. Match its address in whc.conf and the delivery checks if changing forms. Only the release build submits. The full request sends after review. The short contact form works without JavaScript. Incoming mail, access controls, retention and spam review are managed separately from this repository.

## Verification

The English and French versions of each indexable page use their own HTTPS canonical URL, including the trailing slash. search.mjs builds the same en-CA, fr-CA and x-default links for the HTML and sitemap. Unmatched locales fall back to the corresponding unprefixed English page. This is a search hint and does not redirect visitors. The jobs and request pages stay out of the sitemap and alternate annotations. The header and footer language links still work there.

Run `node search-check.mjs --release` after building. canonical-check.mjs compares each pair with its URLs, language controls, Open Graph metadata and XML entries. It matches translated region paths using province and territory codes from the directories. Keep both language versions synchronized when editing a route. For a public release, also check HTTP status, Link and X-Robots-Tag headers, aliases, and both language switches on the live site.

The build generates one JSON-LD graph per page in structured-data.mjs. Keep stable identifiers for the organization, website, page, breadcrumb and service. Page images come from the same files and descriptions as the visible photographs. Update answers.mjs and decisions.mjs to edit both the visible answers and their markup. A province or territory describes the subject of a guide. Availability still needs confirmation for each building.

The search check runs schema-check.mjs and photo-check.mjs on generated HTML. They verify entity references, page types, language, breadcrumb routes, service providers, image dimensions, visible answers, interactive sections, source links and the two regional directories. For new entity types, also inspect representative public pages in the [Schema.org validator](https://validator.schema.org/) and [Google Rich Results Test](https://search.google.com/test/rich-results). Search features depend on the engine and the page content.

Public reference links are selected by topic in references.mjs. The authorities in markets.mjs use the existing bilingual format. If a translation is unavailable, label the destination language in the visitor's language. Keep provincial examples clearly identified, and link to the relevant document or guidance.

The offline link check verifies HTTPS, source languages, PDF labels, duplicate links and referrer protection. Check the actual destinations separately when publishing. Review the content and publisher as well as the status code, since some sites return security checks or redirect old links to unrelated pages.

Edit the related service lists, service planning prompts and tool recommendations in connections.mjs. The full catalogue stays in the main navigation. Use route IDs and a section ID only when the link should take the visitor directly to a specific tool or example. Both languages share the route choices.

The search check runs link-check.mjs against the generated anchors. It checks page and section destinations, language switches and matching content paths in both languages. Every indexable page must be reachable from its language homepage through the main content without using a shared menu or footer. Also check visible links with filters, saved plans and JavaScript disabled when updating the directory or calculators.

The build groups local styles and scripts in performance.mjs. Filenames include the first twelve hexadecimal characters of the content's SHA-256 digest. Only those versioned CSS and JavaScript files receive a one-year immutable cache policy. Publish new assets before the HTML and keep previous versions accessible for visitors with open tabs. Preserve release/assets/.htaccess when deploying.

The search check runs performance-check.mjs on the sitemap. It checks deferred scripts, the font preload, asset fingerprints and the compressed initial CSS and JavaScript sizes. Keep the renderer out of the initial load. Test the studio by scrolling to it, focusing its controls and opening a saved design in the request form.

When measuring a release, compare cold visits with the same viewport, network profile, CPU settings and interaction. Use the mobile menu or the desktop products menu on each page, then check the commercial tools separately. Record lab results separately from real-visitor Core Web Vitals.

For full regression checks install the pinned development dependencies with npm install, install Playwright WebKit and use Google Chrome on macOS. Run npm test with local ports 8974 and 8984 free. Form tests intercept submissions with synthetic responses. The second local server is for automated tests only. The scripts also check route coverage, metadata, both languages, accessibility, motion, estimates, request isolation and the 3D studio.

The repository includes source and static output. It contains no hosting credentials, inbox history or account settings. Use the same Node version and calendar year to reproduce the copyright line exactly.

