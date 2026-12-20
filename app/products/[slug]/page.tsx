import { ProductDetails, productMetadata, type ProductPageProps } from '@/components/product-details';
import { products } from '@/lib/products';
import { hasReferencePage, ReferencePage, referenceMetadata } from '@/components/reference-page';
import SiteLayout from '@/components/site-layout';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.length ? products.map(({ slug }) => ({ slug })) : [{ slug: 'not-found' }];
}

export async function generateMetadata(props: ProductPageProps) {
  const { slug } = await props.params;
  return hasReferencePage(slug) ? referenceMetadata(slug) : productMetadata(props);
}

export default async function ProductPage(props: ProductPageProps) {
  const { slug } = await props.params;
  return hasReferencePage(slug) ? <ReferencePage slug={slug} /> : <SiteLayout><ProductDetails {...props} /></SiteLayout>;
}
