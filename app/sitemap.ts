import type { MetadataRoute } from 'next';
import { products } from '@/lib/products';
import { siteOrigin, sitePath } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!origin) return [];
  return [
    { url: `${origin}${sitePath('/')}` }, { url: `${origin}${sitePath('/products/')}` },
    ...products.map(({ slug, updated_at }) => ({ url: `${origin}${sitePath(`/products/${slug}/`)}`, lastModified: updated_at })),
  ];
}
