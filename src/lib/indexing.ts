/**
 * Whether search engines may index this build.
 *
 * - Netlify deploy previews and branch deploys (CONTEXT other than "production"): never.
 * - SITE_NOINDEX=true: never. Set as an environment variable in the Netlify UI of `wewater-preview`
 *   (preview.wewater.org): its builds are "production" builds of the `preview` branch and must not
 *   compete with wewater.org in search.
 * - Local builds and CI: yes, so Lighthouse checks the real SEO tags.
 *
 * Read at build time by Seo.astro (robots meta, canonical), robots.txt and astro.config.mjs
 * (X-Robots-Tag header).
 */
const context = process.env['CONTEXT'];

export const allowIndexing =
  (!context || context === 'production') && process.env['SITE_NOINDEX'] !== 'true';
