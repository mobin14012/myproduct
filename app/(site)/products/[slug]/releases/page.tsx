import { ProductDetails, productMetadata, type ProductPageProps } from '@/components/product-details';
import { products } from '@/lib/products';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: 'not-found' }];
}

export async function generateMetadata(props: ProductPageProps) {
  return { ...await productMetadata(props), robots: { index: false, follow: true } };
}

export default function Releases(props: ProductPageProps) {
  return <ProductDetails {...props} releaseView />;
}
