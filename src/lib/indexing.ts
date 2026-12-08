/**
 * Whether search engines may index this build.
 *
 * - Netlify deploy previews and branch deploys (CONTEXT other than "production"): never.
 * - SITE_NOINDEX=true: never. Set it in netlify.toml for a production build that must stay out of
 *   search (the site used it as preview.wewater.org before it went live on wewater.org).
 * - Local builds and CI: yes, so Lighthouse checks the real SEO tags.
 *
 * Read at build time by Seo.astro (robots meta, canonical), robots.txt and astro.config.mjs
 * (X-Robots-Tag header).
 */
const context = process.env['CONTEXT'];

export const allowIndexing =
  (!context || context === 'production') && process.env['SITE_NOINDEX'] !== 'true';
