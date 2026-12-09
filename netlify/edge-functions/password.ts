/**
 * Password gate for preview.wewater.org (the Netlify project `wewater-preview`, built from the
 * `preview` branch) and its deploy previews.
 *
 * Netlify's built-in password protection needs a paid plan, so this edge function asks for HTTP basic
 * auth instead. The password is the SITE_PASSWORD environment variable, set in the Netlify UI of
 * `wewater-preview` (Project configuration > Environment variables), never in this repo. Any username
 * is accepted. A changed password applies from the next deploy.
 *
 * The live project `wewater-updated` (www.wewater.org) has no SITE_PASSWORD, so there the function
 * lets every request through. Never set SITE_PASSWORD on `wewater-updated`.
 */

// Just enough of the Netlify edge runtime's types that `astro check` needs no extra package.
declare const Netlify: { env: { get(name: string): string | undefined } };
interface Context {
  next(): Promise<Response>;
}

export default async (request: Request, context: Context): Promise<Response> => {
  const password = Netlify.env.get('SITE_PASSWORD');
  if (!password || givenPassword(request) === password) return context.next();

  return new Response('Diese Vorschau ist passwortgeschützt.\n', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="WeWater Vorschau", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};

/** The password from an `Authorization: Basic <base64 of "user:password">` header, or null. */
function givenPassword(request: Request): string | null {
  const [scheme, encoded] = (request.headers.get('authorization') ?? '').split(' ');
  if (scheme?.toLowerCase() !== 'basic' || !encoded) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
    const credentials = new TextDecoder().decode(bytes);
    const colon = credentials.indexOf(':');
    return colon === -1 ? null : credentials.slice(colon + 1);
  } catch {
    return null;
  }
}

export const config = {
  path: '/*',
  excludedPath: [
    // Let's Encrypt must reach its challenge files to renew the HTTPS certificate.
    '/.well-known/acme-challenge/*',
    // Hashed build assets (CSS, JS, fonts, images): the gate protects the pages, and skipping these
    // keeps the function from running on every asset request of the live site.
    '/_astro/*',
  ],
};
