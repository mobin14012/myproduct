export type Term = { slug: string; name: string };
export type Screenshot = { url: string; alt: string; width: number; height: number };
export type DownloadFile = { id: string; platform_slugs: string[]; name: string; bytes: number; format: string; external_url: string };
export type Release = {
  version: string;
  published_at: string;
  notes?: string | null;
  notes_url?: string | null;
  files: DownloadFile[];
};
export type Card = {
  slug: string;
  name: string;
  short_description: string;
  category: Term;
  platforms: Term[];
  icon?: string | null;
  theme: string;
  tagline?: string | null;
  screenshots: Screenshot[];
  version?: string | null;
  download_url?: string | null;
};
export type Product = Card & {
  description: string;
  updated_at: string;
  requirements?: string | null;
  installation?: string | null;
  limitations?: string | null;
  website_url?: string | null;
  documentation_url?: string | null;
  support_url?: string | null;
  demo_url?: string | null;
  releases: Release[];
};
export type SearchParams = Record<string, string | string[] | undefined>;
export type Filters = ReturnType<typeof parseFilters>;
export type SearchableCard = Card & { search: string; created_at: string; updated_at: string; featured: boolean };
export type Listings = { products: Card[]; total: number };

export const pageSize = 12;
export const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const sortOptions = [
  { value: 'recent', label: 'Recently added' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'name', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
] as const;

export function parseFilters(params: SearchParams) {
  const text = (key: string) => typeof params[key] === 'string' ? params[key].trim() : '';
  const term = (key: string) => {
    const value = text(key);
    return value.length <= 80 && identifier.test(value) ? value : '';
  };
  const page = text('page');
  const sort = sortOptions.find(({ value }) => value === text('sort'))?.value ?? 'recent';
  return {
    q: text('q').replace(/\s+/g, ' ').slice(0, 100).trim(),
    category: term('category'),
    platform: term('platform'),
    sort,
    page: /^\d{1,5}$/.test(page) ? Math.max(1, Math.min(10000, Number(page))) : 1,
  };
}

export function catalogueUrl(filters: Filters, page = 1) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.platform) params.set('platform', filters.platform);
  if (filters.sort !== 'recent') params.set('sort', filters.sort);
  if (page > 1) params.set('page', String(page));
  return params.size ? `/products/?${params}` : '/products/';
}

export function filterProducts(products: SearchableCard[], filters: Filters, featured = false, limit = pageSize): Listings {
  const words = filters.q.toLowerCase().split(' ');
  const filtered = products.filter((product) =>
    (!featured || product.featured)
    && (!filters.category || product.category.slug === filters.category)
    && (!filters.platform || product.platforms.some(({ slug }) => slug === filters.platform))
    && words.every((word) => product.search.includes(word)),
  );
  filtered.sort((a, b) => {
    const name = a.name.localeCompare(b.name, 'en');
    if (filters.sort === 'name') return name;
    if (filters.sort === 'name-desc') return -name;
    const date = filters.sort === 'updated' ? 'updated_at' : 'created_at';
    return b[date].localeCompare(a[date]) || a.slug.localeCompare(b.slug);
  });
  const start = (filters.page - 1) * limit;
  return { total: filtered.length, products: filtered.slice(start, start + limit) };
}

export function httpsUrl(value?: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url;
  } catch {
    return undefined;
  }
}

export function fileSize(bytes: number) {
  const unit = bytes >= 1e9 ? 'GB' : bytes >= 1e6 ? 'MB' : bytes >= 1e3 ? 'KB' : 'B';
  const divisor = { GB: 1e9, MB: 1e6, KB: 1e3, B: 1 }[unit];
  return `${new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(bytes / divisor)} ${unit}`;
}

export function formattedDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));
}
