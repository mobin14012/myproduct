import { sortOptions, type Filters, type Term } from '@/lib/catalogue';
import { sitePath } from '@/lib/site';
import { Icon } from './icon';

export function CatalogueSearch({ filters, categories = [], platforms = [] }: {
  filters?: Filters;
  categories?: Term[];
  platforms?: Term[];
}) {
  return (
    <form action={sitePath('/products/')} className={filters ? 'catalogue-form' : 'hero-search'} role="search" aria-label="Product search">
      <label className="search-box">
        <Icon name="search" />
        <span className="sr-only">Search products</span>
        <input type="search" name="q" maxLength={100} placeholder="Search products…" defaultValue={filters?.q} />
      </label>
      {filters && <>
        <label className="filter">
          <span>Category</span>
          <select name="category" defaultValue={filters.category}>
            <option value="">All categories</option>
            {filters.category && !categories.some(({ slug }) => slug === filters.category) && <option value={filters.category}>Unknown category</option>}
            {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <label className="filter">
          <span>Platform</span>
          <select name="platform" defaultValue={filters.platform}>
            <option value="">All platforms</option>
            {filters.platform && !platforms.some(({ slug }) => slug === filters.platform) && <option value={filters.platform}>Unknown platform</option>}
            {platforms.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <label className="filter">
          <span>Sort by</span>
          <select name="sort" defaultValue={filters.sort}>
            {sortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </>}
      <button className="button" type="submit">{filters ? 'Apply filters' : 'Search'}</button>
    </form>
  );
}
