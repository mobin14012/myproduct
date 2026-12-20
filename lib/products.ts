import launch from '../data/launch.json' with { type: 'json' };
import { httpsUrl, identifier, type Product, type Release, type SearchableCard } from './catalogue.ts';

type Entry = (typeof launch.products)[number] & { status?: 'published' | 'draft' | 'archived' };
const active = (launch.products as Entry[]).filter(({ status }) => !status || status === 'published');

function toProduct(entry: Entry): Product {
  const { platform_slugs, category_slug, releases: entries, ...product } = entry;
  const category = launch.categories.find(({ slug }) => slug === category_slug);
  if (!category || !identifier.test(product.slug) || product.slug.length > 80) throw new Error(`Invalid catalogue entry: ${product.slug}`);
  const platforms = platform_slugs.map((slug) => {
    const platform = launch.platforms.find((item) => item.slug === slug);
    if (!platform) throw new Error(`Unknown platform ${slug} for ${product.slug}`);
    return platform;
  });
  const releases: Release[] = entries.map((release) => ({
    ...release,
    files: release.files.map((file) => {
      if (!httpsUrl(file.external_url) || !Number.isSafeInteger(file.bytes) || file.bytes <= 0
        || !file.platform_slugs.length || file.platform_slugs.some((slug) => !platform_slugs.includes(slug))) {
        throw new Error(`Invalid release file: ${file.id}`);
      }
      return file;
    }),
  })).sort((a, b) => b.published_at.localeCompare(a.published_at));
  return { ...product, releases, category, platforms, version: releases[0]?.version, download_url: releases[0]?.files[0]?.external_url };
}

export const products = active.map(toProduct);
if (new Set(products.map(({ slug }) => slug)).size !== products.length) throw new Error('Duplicate product slug');

export const catalogueCards: SearchableCard[] = products.map((product, index) => ({
  slug: product.slug, name: product.name, short_description: product.short_description,
  category: product.category, platforms: product.platforms, icon: product.icon, theme: product.theme,
  screenshots: product.screenshots.slice(0, 2), version: product.version, download_url: product.download_url,
  featured: active[index].featured, created_at: active[index].created_at, updated_at: product.updated_at,
  search: [
    product.name, product.short_description, product.description, product.requirements,
    active[index].keywords.join(' '), product.category.name, ...product.platforms.map(({ name }) => name),
  ].join(' ').toLowerCase(),
}));

export const facets = {
  categories: launch.categories.filter(({ slug }) => products.some(({ category }) => category.slug === slug)),
  platforms: launch.platforms.filter(({ slug }) => products.some(({ platforms }) => platforms.some((platform) => platform.slug === slug))),
};

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}
