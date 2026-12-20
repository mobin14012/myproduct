import type { MetadataRoute } from 'next';
import { siteOrigin, sitePath } from '@/lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return origin
    ? { rules: { userAgent: '*', allow: '/' }, sitemap: `${origin}${sitePath('/sitemap.xml')}` }
    : { rules: { userAgent: '*', disallow: '/' } };
}
