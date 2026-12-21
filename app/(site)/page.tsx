import type { Metadata } from 'next';
import { CatalogueSearch } from '@/components/catalogue-search';
import { Icon } from '@/components/icon';
import { ProductCard } from '@/components/product-card';
import { catalogueUrl, filterProducts, parseFilters } from '@/lib/catalogue';
import { catalogueCards, facets } from '@/lib/products';
import { site, siteOrigin, sitePath } from '@/lib/site';

const origin = siteOrigin();
const canonical = origin ? `${origin}${sitePath('/')}` : undefined;
const title = `${site.name} — Apps & Downloads`;
const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  title: { absolute: title },
  alternates: canonical ? { canonical } : undefined,
  openGraph: { title, siteName: site.name, description: site.description, type: 'website', url: canonical },
  verification: verification ? { google: verification } : undefined,
};

const siteIdentity = canonical ? {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.name,
  url: canonical,
  description: site.description,
  publisher: { '@type': 'Person', name: 'Mobin', sameAs: [site.github] },
} : undefined;

export default function Home() {
  const filters = parseFilters({});
  const featured = filterProducts(catalogueCards, filters, true, 2);
  const recent = filterProducts(catalogueCards, filters, false, 4);
  const { categories } = facets;
  return (
    <>
      {siteIdentity && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteIdentity).replace(/</g, '\\u003c') }} />}
      <section className="wrap hero" aria-labelledby="home-title">
        <p className="hero-kicker"><span className="dot" /> {site.name}</p>
        <h1 id="home-title">Good tools for<br /><em>everyday work.</em></h1>
        <p className="hero-description">Discover Windows apps and browser extensions built by Mobin, and download the latest releases.</p>
        <CatalogueSearch />
        <a className="hero-link" href={sitePath('/products/')}>Browse all products <Icon name="arrow" /></a>
      </section>
      <section className="wrap featured home-section" aria-labelledby="featured-title">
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
      {categories.length > 0 && <section className="wrap category-section home-section" aria-labelledby="categories-title">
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
      {recent.products.length > 0 && <section className="wrap recent home-section" aria-labelledby="recent-title">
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
