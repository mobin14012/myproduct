export const site = {
  name: 'Mobin Software',
  description: 'Download independent Windows apps and browser extensions by Mobin. Explore official screenshots, installation guides, and the latest releases.',
  github: 'https://github.com/mobin14012',
};

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function sitePath(path: string) {
  return `${basePath}${path}`;
}

export function siteOrigin() {
  const value = process.env.SITE_URL;
  if (!value) return undefined;
  const url = new URL(value);
  if (url.username || url.password || !['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be a site origin');
  }
  return url.origin;
}
