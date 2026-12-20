import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogueUrl, fileSize, filterProducts, httpsUrl, parseFilters } from '../lib/catalogue.ts';
import { catalogueCards, getProduct } from '../lib/products.ts';

test('filters compose and survive pagination', () => {
  const filters = parseFilters({ q: '  floating    windows ', category: 'productivity', platform: 'windows', sort: 'name', page: '2' });
  assert.equal(filters.q, 'floating windows');
  assert.equal(catalogueUrl(filters, 2), '/products/?q=floating+windows&category=productivity&platform=windows&sort=name&page=2');
  assert.deepEqual(filterProducts(catalogueCards, { ...filters, page: 1 }).products.map(({ slug }) => slug), ['tend']);
  assert.equal(filterProducts(catalogueCards, filters).products.length, 0);
  assert.equal(filterProducts(catalogueCards, filters).total, 1);
  assert.equal(filterProducts(catalogueCards, { ...filters, page: 1, category: 'study-focus', q: 'notes' }).total, 0);
});

test('sorting applies before pagination and malformed filters use defaults', () => {
  assert.deepEqual(parseFilters({ q: ['x', 'y'], page: '-2', sort: 'random()', platform: '../etc' }), parseFilters({}));
  assert.equal(filterProducts(catalogueCards, parseFilters({ sort: 'name' }), false, 1).products[0].slug, 'manga-scroll-controller');
  assert.equal(filterProducts(catalogueCards, parseFilters({ sort: 'name', page: '2' }), false, 1).products[0].slug, 'studyguard');
  assert.equal(filterProducts(catalogueCards, parseFilters({ sort: 'name-desc' }), false, 1).products[0].slug, 'tend');
  assert.deepEqual(filterProducts([], parseFilters({})), { total: 0, products: [] });
});

test('latest and historical file details use the same release data', () => {
  const product = getProduct('studyguard')!;
  assert.equal(product.version, '1.1.0');
  assert.equal(product.download_url, product.releases[0].files[0].external_url);
  assert.equal(fileSize(product.releases[0].files[0].bytes), '105.5 MB');
  assert.equal(getProduct('missing'), undefined);
});

test('Manga Scroll Controller publishes one ZIP for both supported browsers', () => {
  const manga = getProduct('manga-scroll-controller')!;
  assert.deepEqual(manga.releases[0].files[0].platform_slugs, ['chrome', 'brave']);
  for (const platform of ['chrome', 'brave']) {
    assert.deepEqual(filterProducts(catalogueCards, parseFilters({ platform })).products.map(({ slug }) => slug), [manga.slug]);
  }
});

test('download and resource URLs reject unsafe schemes and credentials', () => {
  for (const candidate of ['javascript:alert(1)', 'http://example.com', '//example.com', 'https://user:password@example.com']) {
    assert.equal(httpsUrl(candidate), undefined);
  }
  assert.equal(httpsUrl('https://github.com/')?.hostname, 'github.com');
});
