import type { Metadata } from 'next';
import { CatalogueSearch } from '@/components/catalogue-search';
import { Icon } from '@/components/icon';
import { ProductCard } from '@/components/product-card';
import { catalogueUrl, filterProducts, parseFilters } from '@/lib/catalogue';
import { catalogueCards, facets } from '@/lib/products';
import { site, siteOrigin, sitePath } from '@/lib/site';

const origin = siteOrigin();
export const metadata: Metadata = {
  alternates: origin ? { canonical: `${origin}${sitePath('/')}` } : undefined,
  openGraph: { title: site.name, description: site.description, type: 'website', url: origin ? `${origin}${sitePath('/')}` : undefined },
};

export default function Home() {
  const filters = parseFilters({});
  const featured = filterProducts(catalogueCards, filters, true, 2);
  const recent = filterProducts(catalogueCards, filters, false, 4);
  const { categories } = facets;
  return (
    <>
      <section className="wrap hero" aria-labelledby="home-title">
        <p className="hero-kicker"><span className="dot" /> INDEPENDENT SOFTWARE BY MOBIN</p>
        <h1 id="home-title">Good tools for<br /><em>everyday work.</em></h1>
        <p className="hero-description">Explore my apps, find the latest releases, and download the tools that fit your day.</p>
        <CatalogueSearch />
        <a className="hero-link" href={sitePath('/products/')}>Browse all products <Icon name="arrow" /></a>
      </section>
      <section className="wrap featured" aria-labelledby="featured-title">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">THE SOFTWARE SHELF</p>
            <h2 id="featured-title">Featured products</h2>
          </div>
          <a className="outline-link" href={sitePath('/products/')}>View catalogue <Icon name="arrow" /></a>
        </div>
        {featured.products.length
          ? <div className="product-grid featured-grid">{featured.products.map((product) => <ProductCard key={product.slug} product={product} featured />)}</div>
          : <div className="empty"><Icon name="box" /><h3>No featured products yet</h3><p>Published products appear in the catalogue.</p></div>}
      </section>
      {categories.length > 0 && <section className="wrap category-section" aria-labelledby="categories-title">
        <div>
          <p className="eyebrow">FIND YOUR FIT</p>
          <h2 id="categories-title">Browse by category</h2>
        </div>
        <ul className="category-links">
          {categories.map(({ slug, name }) => <li key={slug}>
            <a href={sitePath(catalogueUrl({ ...filters, category: slug }))}><Icon name="grid" /> {name} <Icon name="arrow" /></a>
          </li>)}
        </ul>
      </section>}
      {recent.products.length > 0 && <section className="wrap recent" aria-labelledby="recent-title">
        <p className="eyebrow">THE LATEST ADDITIONS</p>
        <h2 id="recent-title">Recently added</h2>
        <ul className="recent-list">
          {recent.products.map((product) => <li key={product.slug}><a href={sitePath(`/products/${product.slug}/`)}>
            <span><strong>{product.name}</strong><small>{product.category.name}</small></span>
            <Icon name="arrow" />
          </a></li>)}
        </ul>
      </section>}
    </>
  );
}
