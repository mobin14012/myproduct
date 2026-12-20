'use client';

import { useSyncExternalStore } from 'react';
import { CatalogueSearch } from './catalogue-search';
import { Icon } from './icon';
import { ProductCard } from './product-card';
import { catalogueUrl, filterProducts, pageSize, parseFilters, type SearchableCard, type Term } from '@/lib/catalogue';
import { sitePath } from '@/lib/site';

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener);
  return () => window.removeEventListener('popstate', listener);
}

export function CatalogueResults({ catalogue, categories, platforms }: {
  catalogue: SearchableCard[]; categories: Term[]; platforms: Term[];
}) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => '');
  const filters = parseFilters(Object.fromEntries(new URLSearchParams(search)));
  const { products, total } = filterProducts(catalogue, filters);
  const pages = Math.min(10000, Math.ceil(total / pageSize));
  const hasFilters = filters.q || filters.category || filters.platform || filters.sort !== 'recent';
  return <>
    <CatalogueSearch key={search} filters={filters} categories={categories} platforms={platforms} />
    <div className="results-summary">
      <p aria-live="polite">{total} {total === 1 ? 'product' : 'products'}{filters.q && <> for “{filters.q}”</>}</p>
      {hasFilters && <a className="text-link" href={sitePath('/products/')}>Clear filters</a>}
    </div>
    {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.slug} product={product} />)}</div> : (
      <div className="empty">
        <Icon name="search" />
        <h2>{total ? 'No products on this page' : hasFilters ? 'No matching products' : 'No products published yet'}</h2>
        <p>{total ? 'Return to the first page to continue browsing.' : hasFilters ? 'Try a different search or clear filters to see more products.' : 'Check back for new releases.'}</p>
        {total > 0 && <a className="outline-link" href={sitePath(catalogueUrl(filters))}>Back to first page</a>}
      </div>
    )}
    {pages > 1 && filters.page <= pages && <nav className="pagination" aria-label="Catalogue pages">
      {filters.page > 1 && <a className="outline-link" href={sitePath(catalogueUrl(filters, filters.page - 1))}><Icon name="left" /> Previous</a>}
      <span>Page {filters.page} of {pages}</span>
      {filters.page < pages && <a className="outline-link" href={sitePath(catalogueUrl(filters, filters.page + 1))}>Next <Icon name="arrow" /></a>}
    </nav>}
  </>;
}
