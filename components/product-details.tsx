import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/icon';
import { mediaUrl, ProductIcon, ProductImage } from '@/components/product-card';
import { fileSize, formattedDate, httpsUrl, type Product } from '@/lib/catalogue';
import { getProduct } from '@/lib/products';
import { siteOrigin, sitePath } from '@/lib/site';

export type ProductPageProps = { params: Promise<{ slug: string }> };

export async function productMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const origin = siteOrigin();
  const path = sitePath(`/products/${product.slug}/`);
  const url = origin ? `${origin}${path}` : undefined;
  const cover = product.screenshots[0];
  const image = mediaUrl(cover?.url);
  return {
    title: `${product.name} – Downloads & release notes`,
    description: product.short_description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title: product.name, description: product.short_description, url, type: 'website',
      images: origin && image ? [{ url: new URL(image, origin), alt: cover.alt }] : undefined,
    },
  };
}

function Downloads({ product }: { product: Product }) {
  return (
    <section id="downloads" className="download-panel" aria-labelledby="download-title">
      <p className="eyebrow"><Icon name="download" /> RELEASES</p>
      <h2 id="download-title">Download {product.name}</h2>
      {product.releases.length ? product.releases.map((release, index) => (
        <article className="release" key={release.version}>
          <div className="release-heading">
            <h3>Version {release.version}</h3>
            {index === 0 && <span className="pill">Latest release</span>}
            <time dateTime={release.published_at}>{formattedDate(release.published_at)}</time>
          </div>
          {release.notes && <p>{release.notes}</p>}
          {release.files.length ? <ul className="file-list">{release.files.map((file) => {
            const platform = product.platforms.filter(({ slug }) => file.platform_slugs.includes(slug)).map(({ name }) => name).join(' and ');
            return <li key={file.id}>
              <div><strong>{file.name}</strong><small>{[platform, file.format, fileSize(file.bytes)].filter(Boolean).join(' · ')}</small></div>
              <a className={index === 0 ? 'button' : 'outline-link'} href={file.external_url}
                aria-label={`Download ${product.name} ${release.version}${platform ? ` for ${platform}` : ''}: ${file.name}`}><Icon name="download" /> Download</a>
            </li>;
          })}</ul> : <p>No files are available for this release.</p>}
          {httpsUrl(release.notes_url) && <a className="text-link" href={release.notes_url!}>Read version {release.version} release notes <Icon name="upRight" /></a>}
        </article>
      )) : <p>No downloads are available yet.</p>}
    </section>
  );
}

export async function ProductDetails({ params, releaseView = false }: ProductPageProps & { releaseView?: boolean }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const latest = product.releases[0];
  const resources = [
    { title: 'Official product website', url: httpsUrl(product.website_url) },
    { title: 'Product demo', url: httpsUrl(product.demo_url) },
    { title: 'Documentation', url: httpsUrl(product.documentation_url) },
    { title: 'Support and feedback', url: httpsUrl(product.support_url) },
  ].filter(({ url }) => url);
  const screenshots = product.screenshots.filter(({ url }) => mediaUrl(url));
  const origin = siteOrigin();
  const structured = origin ? {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    url: `${origin}${sitePath(`/products/${product.slug}/`)}`,
    description: product.short_description,
    applicationCategory: product.category.name,
    operatingSystem: product.platforms.length ? product.platforms.map(({ name }) => name).join(', ') : undefined,
    softwareVersion: latest?.version,
    dateModified: product.updated_at,
    screenshot: screenshots.length ? new URL(mediaUrl(screenshots[0].url)!, origin).href : undefined,
  } : null;
  return (
    <div className="wrap interior detail">
      {releaseView
        ? <a className="text-link back-link" href={sitePath(`/products/${product.slug}/`)}><Icon name="left" /> Back to {product.name}</a>
        : <a className="text-link back-link" href={sitePath('/products/')}><Icon name="left" /> All products</a>}
      <div className="detail-hero">
        <ProductIcon product={product} />
        <p className="eyebrow">{product.category.name}{product.platforms.length > 0 && <> · {product.platforms.map(({ name }) => name).join(', ')}</>}</p>
        <h1>{product.name}</h1>
        {product.tagline && <p className="detail-tagline">{product.tagline}</p>}
        <p>{product.short_description}</p>
        <div className="detail-actions">
          {latest?.files.length ? <a className="button" href="#downloads"><Icon name="download" /> See downloads</a> : null}
          {latest && <span className="pill">Version {latest.version}</span>}
        </div>
      </div>
      {screenshots.length > 0 && <section className={`gallery ${product.theme === 'lavender' ? 'lavender' : 'mint'}`} aria-label={`${product.name} screenshots`}>
        {screenshots.map((image, index) => <a className={index === 0 ? 'gallery-main' : 'gallery-extra'} href={mediaUrl(image.url)} key={image.url}>
          <ProductImage image={image} eager={index === 0} />
        </a>)}
      </section>}
      <div className="detail-columns">
        <section aria-labelledby="about-title">
          <h2 id="about-title">About {product.name}</h2>
          <p className="body-copy">{product.description}</p>
          <dl className="specs">
            {latest && <div><dt>Latest release</dt><dd><time dateTime={latest.published_at}>{formattedDate(latest.published_at)}</time></dd></div>}
            <div><dt>Catalogue updated</dt><dd><time dateTime={product.updated_at}>{formattedDate(product.updated_at)}</time></dd></div>
            {product.requirements && <div><dt>System requirements</dt><dd>{product.requirements}</dd></div>}
            {product.installation && <div><dt>Installation</dt><dd>{product.installation}</dd></div>}
            {product.limitations && <div><dt>Known limitations</dt><dd>{product.limitations}</dd></div>}
          </dl>
        </section>
        {resources.length > 0 && <aside className="resources" aria-labelledby="resources-title">
          <p className="eyebrow">KEEP EXPLORING</p>
          <h2 id="resources-title">Resources</h2>
          <ul>{resources.map(({ title, url }) => <li key={title}><a href={url?.href}>{title}<Icon name="upRight" /></a></li>)}</ul>
        </aside>}
      </div>
      <Downloads product={product} />
      {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />}
    </div>
  );
}
