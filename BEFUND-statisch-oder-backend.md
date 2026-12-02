# beckmann-elektronik.de: static site or backend?

**Verdict: a static site is enough.** None of the features need a server of their own. Two things need a small external service: the forms (a form service) and the newsletter (already external).

Crawled 2026-12-01 via the sitemap, the WordPress REST API and the WooCommerce Store API.

| Page / feature | What it does today | Needs backend? | In the rebuild |
|---|---|---|---|
| Home, Hersteller, Lösungen, Über uns, FAQ | Text, images, YouTube videos | No | JSON pages |
| Blog (5 posts, 2022) | WordPress posts | No | `content/blog.json` |
| Karriere (2 jobs) | Text, apply by email | No | `content/jobs.json` |
| Impressum, Datenschutz, AGB, Rechtliche Hinweise, Barrierefreiheit | Text | No | JSON pages |
| Produkte (~49,833 items) | WooCommerce products **without prices**, each with an inquiry form | No: it's a catalog, not a shop | Searchable JSON catalog with an "Anfragen" button |
| shop-2, Einkaufswagen, Zur Kasse, Mein Konto | Leftover WooCommerce pages, not linked in the menu | No (not used) | Dropped |
| Login | Only WooCommerce's customer login | No (not used) | Dropped |
| Contact and inquiry forms (Contact Form 7), feedback widget | Send email | Small service | Form service (Formspree, Web3Forms, Netlify Forms) with an EU data processing agreement (AVV) |
| Newsletter | Already posts to emailsys1a (rapidmail) | No, external already | Same form action kept |
| Google Maps embed | Map | No | Replaced by a link (no cookie banner needed) |
| Accessibility plugin (OneTap), Borlabs cookies, Matomo | Plugins | No | Dropped; add Matomo/consent later only if wanted |

## Caveats

- Routing uses `#/page` addresses, so search engines see less. If SEO matters, add a small prerender step or path routing later. The JSON stays the same.
- The catalog is 49,833 items. As one JSON file that's roughly 5–8 MB, fine for search but slow on a phone. If that's a problem, split it per manufacturer.
- The privacy policy names Sendinblue, but the newsletter form posts to emailsys1a (rapidmail). Fix this with the policy update before launch.
