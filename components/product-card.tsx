import Image from 'next/image';
import { httpsUrl, type Card, type Screenshot } from '@/lib/catalogue';
import { sitePath } from '@/lib/site';
import { Icon } from './icon';

export function mediaUrl(value?: string | null) {
  if (!value) return undefined;
  if (/^\/media\/[a-z0-9/_-]+\.(svg|webp|png|jpg|jpeg|avif)$/i.test(value)) return sitePath(value);
}

export function ProductIcon({ product }: { product: Pick<Card, 'icon' | 'theme'> }) {
  const src = mediaUrl(product.icon);
  return <span className={`app-icon ${tone(product.theme)}`}>
    {src ? <Image src={src} width={42} height={42} alt="" unoptimized={!src.startsWith('/') || src.endsWith('.svg')} /> : <Icon name="box" />}
  </span>;
}

export function ProductImage({ image, className, eager }: { image: Screenshot; className?: string; eager?: boolean }) {
  const src = mediaUrl(image.url);
  if (!src || !image.alt || !Number.isInteger(image.width) || !Number.isInteger(image.height) || image.width < 1 || image.height < 1) return null;
  return <Image
    src={src} alt={image.alt} width={image.width} height={image.height}
    sizes="(max-width: 680px) 88vw, (max-width: 1100px) 48vw, 580px"
    className={className} loading={eager ? 'eager' : 'lazy'} unoptimized={!src.startsWith('/') || src.endsWith('.svg')}
  />;
}

function tone(theme: string) {
  return theme === 'mint' || theme === 'lavender' ? theme : 'neutral';
}

export function ProductCard({ product, featured = false }: { product: Card; featured?: boolean }) {
  const [primary, secondary] = product.screenshots;
  const hasPreview = primary && mediaUrl(primary.url);
  return (
    <article className={`product-card ${tone(product.theme)}`}>
      <a className="card-preview" href={sitePath(`/products/${product.slug}/`)} aria-label={`Explore ${product.name}`}>
        <span className="preview-label"><span className="dot" /> {product.category.name}</span>
        <span className="preview-arrow"><Icon name="upRight" /></span>
        {hasPreview ? <>
          <ProductImage image={primary} className="main-shot" eager={featured} />
          {featured && secondary && <ProductImage image={secondary} className="floating-shot" />}
        </> : <span className="missing-preview" aria-hidden="true"><Icon name="screen" /></span>}
      </a>
      <div className="card-content">
        <ProductIcon product={product} />
        <div>
          <h3><a href={sitePath(`/products/${product.slug}/`)}>{product.name}</a></h3>
          <p>{product.short_description}</p>
        </div>
      </div>
      <div className="card-footer">
        <span className="card-meta">
          {product.platforms.map(({ name }) => name).join(', ')}
          {product.version && <><span aria-hidden="true"> · </span>v{product.version}</>}
        </span>
        {httpsUrl(product.download_url)
          ? <a className="text-link" href={product.download_url!} aria-label={`Download ${product.name}`}><Icon name="download" /> Download</a>
          : <a className="text-link" href={sitePath(`/products/${product.slug}/`)}>View details <Icon name="arrow" /></a>}
      </div>
    </article>
  );
}
