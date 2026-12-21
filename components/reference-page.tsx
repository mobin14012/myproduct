import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { mediaUrl } from '@/components/product-card';
import { httpsUrl } from '@/lib/catalogue';
import { getProduct } from '@/lib/products';
import { siteOrigin, sitePath } from '@/lib/site';

const references = {
  tend: { stylesheet: 'style.css', script: undefined },
  studyguard: { stylesheet: 'styles.css', script: 'site.js' },
  'manga-scroll-controller': { stylesheet: 'styles.css', script: 'demo.js' },
  speakband: { stylesheet: 'style.css', script: 'preview.js' },
};
type ReferenceSlug = keyof typeof references;

export function hasReferencePage(slug: string): slug is ReferenceSlug {
  return Object.hasOwn(references, slug);
}

function requireProduct(slug: ReferenceSlug) {
  const product = getProduct(slug);
  if (!product) notFound();
  return product;
}

export function referenceMetadata(slug: ReferenceSlug): Metadata {
  const product = requireProduct(slug);
  const cover = product.screenshots[0];
  const image = mediaUrl(cover?.url);
  const origin = siteOrigin();
  const url = origin ? `${origin}${sitePath(`/products/${slug}/`)}` : undefined;
  const name = slug === 'studyguard' && product.version ? `${product.name} ${product.version}` : product.name;
  const title = product.tagline ? `${name} — ${product.tagline.replace(/\.$/, '')}` : name;
  return {
    title: { absolute: title },
    description: product.short_description,
    icons: mediaUrl(product.icon),
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      title, description: product.short_description, url, type: 'website',
      images: origin && image ? [{ url: new URL(image, origin), alt: cover.alt }] : undefined,
    },
  };
}

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function ReferencePage({ slug }: { slug: ReferenceSlug }) {
  const product = requireProduct(slug);
  const { stylesheet, script } = references[slug];
  const assets = sitePath(`/media/${slug}/`);
  const html = await readFile(join(process.cwd(), 'data', 'reference-pages', `${slug}.html`), 'utf8');
  // Only the checked-in body is rendered; the origin is never requested at build or runtime.
  const body = /<body>([\s\S]*?)<\/body>/i.exec(html)?.[1];
  if (!body) throw new Error(`Missing body for ${slug}`);

  const latest = product.releases[0];
  const history = sitePath(`/products/${slug}/releases/#downloads`);
  const direct = httpsUrl(latest?.files[0]?.external_url)?.href;
  const zip = slug === 'manga-scroll-controller';
  const badge = latest ? `Version ${latest.version}` : 'No published release';
  const tokens: Record<string, string> = {
    assets, home: sitePath(`/products/${slug}/`), catalogue: sitePath('/products/'), history,
    download: direct ?? history,
    downloadLabel: direct ? zip ? 'Download extension ZIP' : 'Download for Windows' : 'See available downloads',
    installerLabel: direct ? 'Download installer' : 'See available downloads',
    versionBadge: slug === 'tend' ? badge.toUpperCase() : badge,
    version: latest?.version ?? '',
    releaseNotes: httpsUrl(latest?.notes_url)?.href ?? history,
    releaseSummary: latest?.notes ?? '',
  };
  const markup = body.replace(/((?:src|href)=")assets\//g, '$1{{assets}}').replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    if (!Object.hasOwn(tokens, key)) throw new Error(`Unknown token ${key} in ${slug}`);
    return escapeHtml(tokens[key]);
  });
  const origin = siteOrigin();
  const image = mediaUrl(product.screenshots[0]?.url);
  const structured = origin && {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: product.name, description: product.short_description,
    url: `${origin}${sitePath(`/products/${slug}/`)}`,
    operatingSystem: product.platforms.map(({ name }) => name).join(', '),
    softwareVersion: product.version, dateModified: product.updated_at,
    screenshot: image ? new URL(image, origin).href : undefined,
  };
  return <>
    <link rel="stylesheet" href={`${assets}${stylesheet}`} precedence="reference" />
    <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: markup }} />
    {script && <Script src={`${assets}${script}`} />}
    {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }} />}
  </>;
}
