import type { Metadata } from 'next';
import { CatalogueResults } from '@/components/catalogue-results';
import { catalogueCards, facets } from '@/lib/products';
import { siteOrigin, sitePath } from '@/lib/site';

const origin = siteOrigin();
const canonical = origin ? `${origin}${sitePath('/products/')}` : undefined;
export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse software by Mobin. Search the catalogue or filter by category and platform to find the right download.',
  alternates: canonical ? { canonical } : undefined,
  openGraph: { title: 'Products', description: 'Browse software and downloads by Mobin.', url: canonical },
};

export default function Catalogue() {
  return (
    <section className="wrap interior">
      <div className="page-intro">
        <p className="eyebrow"><span className="dot" /> THE SOFTWARE SHELF</p>
        <h1>Product <em>catalogue.</em></h1>
        <p>Browse the collection by category or platform, or search for a specific app.</p>
      </div>
      <CatalogueResults catalogue={catalogueCards} {...facets} />
    </section>
  );
}
