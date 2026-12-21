import { expect, test } from '@playwright/test';

test('homepage navigation renders real previews, and search finds description metadata', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Good tools for everyday work.' })).toBeVisible();
  const featured = page.getByRole('region', { name: 'Featured products' });
  await expect(featured.getByRole('heading', { name: 'Tend', exact: true })).toBeVisible();
  await expect(featured.getByRole('heading', { name: 'StudyGuard', exact: true })).toBeVisible();
  const screenshot = featured.getByAltText(/Tend’s Today view/);
  await screenshot.scrollIntoViewIfNeeded();
  await expect(screenshot).toHaveJSProperty('complete', true);
  expect(await screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  await page.getByRole('searchbox', { name: 'Search products' }).fill('analytics');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'StudyGuard', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tend', exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('homepage motion settles, respects reduced motion, and stays off the catalogue', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  const hero = page.locator('.hero');
  const ringOpacity = () => hero.evaluate((element) => Number(getComputedStyle(element, '::before').opacity));
  expect(await hero.evaluate((element) => getComputedStyle(element, '::before').animationName)).toBe('home-orbit');
  await expect.poll(ringOpacity).toBeGreaterThan(.5);
  const headline = page.getByRole('heading', { level: 1 });
  await expect(headline).toHaveCSS('animation-name', 'home-arrive');
  await expect(headline).toHaveCSS('opacity', '1');
  const card = page.locator('.featured .product-card').first();
  await expect(card).toHaveCSS('animation-timeline', 'view()');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveCSS('opacity', '1');
  await expect.poll(ringOpacity).toBe(0);
  if (await page.evaluate(() => matchMedia('(hover: hover)').matches)) {
    await hero.hover();
    await expect.poll(ringOpacity).toBeGreaterThan(.5);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(headline).toHaveCSS('animation-name', 'none');
  await expect(card).toHaveCSS('animation-name', 'none');
  expect(await hero.evaluate((element) => getComputedStyle(element, '::before').content)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('products/');
  await expect(page.locator('.product-card').first()).toHaveCSS('animation-name', 'none');
});

test('catalogue combines filters, handles empty results, and sorts', async ({ page }) => {
  await page.goto('products/');
  await page.getByRole('searchbox').fill('floating');
  await page.getByLabel('Category').selectOption('productivity');
  await page.getByLabel('Platform').selectOption('windows');
  await page.getByLabel('Sort by').selectOption('name');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page).toHaveURL(/q=floating.*category=productivity.*platform=windows.*sort=name/);
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Tend']);
  await page.getByLabel('Category').selectOption('study-focus');
  await page.getByRole('searchbox').fill('rainbow');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByRole('heading', { name: 'No matching products' })).toBeVisible();
  await page.getByRole('link', { name: 'Clear filters' }).click();
  await page.getByLabel('Sort by').selectOption('name');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Manga Scroll Controller', 'SpeakBand AI', 'StudyGuard', 'Tend']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('Tend and StudyGuard use their official designs and link to release history', async ({ page }) => {
  await page.goto('products/');
  await page.getByRole('link', { name: 'Explore Tend' }).click();
  await expect(page.getByRole('heading', { name: 'A little room to think.' })).toBeVisible();
  await expect(page.locator('link[href$="/media/tend/style.css"]')).toHaveAttribute('rel', 'stylesheet');
  await expect(page.getByRole('link', { name: 'Download for Windows' }).first()).toHaveAttribute('href', /github\.com\/mobin14012\/tend\/releases\/download\/v1\.2\.1/);
  await page.getByRole('link', { name: 'All products' }).click();
  await page.getByRole('link', { name: 'Explore StudyGuard' }).click();
  await expect(page.getByRole('heading', { name: 'Make room for real focus.' })).toBeVisible();
  await page.getByRole('button', { name: 'Distraction' }).click();
  await expect(page.getByText('Not counted')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download for Windows' })).toHaveAttribute('href', /github\.com\/mobin14012\/StudyGuard\/releases\/download\/v1\.1\.0/);
  await page.getByRole('link', { name: 'All versions' }).click();
  await expect(page.getByRole('heading', { name: 'Version 1.0.0' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Download StudyGuard 1\.1\.0/ })).toHaveAttribute('href', /github\.com\/mobin14012\/StudyGuard\/releases\/download\/v1\.1\.0/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('Manga is discoverable by platform and its official reader demo works', async ({ page }) => {
  await page.goto('products/?platform=brave');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Manga Scroll Controller']);
  await page.getByRole('link', { name: 'Explore Manga Scroll Controller' }).click();
  await expect(page.getByRole('heading', { name: 'Read at your own pace.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download extension ZIP' }).first()).toHaveAttribute('href', /manga-scroll-controller-1\.1\.0\.zip$/);
  const reader = page.getByRole('region', { name: 'Sample comic chapter' });
  await page.getByRole('button', { name: 'Scroll demo down' }).click();
  await expect.poll(() => reader.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('SpeakBand is searchable and keeps its speaking preview and installer link', async ({ page }) => {
  await page.goto('products/?q=ielts&category=study-focus&platform=windows');
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['SpeakBand AI']);
  const preview = page.getByAltText(/SpeakBand AI’s online speaking preview/);
  await expect(preview).toHaveJSProperty('complete', true);
  expect(await preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('link', { name: 'Explore SpeakBand AI' }).click();
  await expect(page.getByRole('heading', { name: 'Find your speaking rhythm.' })).toBeVisible();
  await page.getByRole('button', { name: 'Cue card' }).click();
  await expect(page.getByText('Describe a place in your community that you enjoy visiting.')).toBeVisible();
  await page.getByRole('button', { name: 'Start 15-sec timer' }).click();
  await expect(page.getByRole('button', { name: 'Reset timer' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset timer' }).click();
  await expect(page.getByRole('link', { name: 'Download for Windows' })).toHaveAttribute('href', /speakband\/releases\/download\/v0\.2\.1\/SpeakBand-AI-0\.2\.1-Windows-x64\.exe$/);
  await page.getByRole('link', { name: 'All versions' }).click();
  await expect(page.getByRole('heading', { name: 'Version 0.2.1' })).toBeVisible();
});

test('static export has product routes, SEO and a useful 404', async ({ page, request }) => {
  expect((await page.goto('products/not-a-product/'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  const sitemap = await request.get('sitemap.xml');
  expect(sitemap.status()).toBe(200);
  await page.goto('./');
  await expect(page).toHaveTitle('Mobin Software — Apps & Downloads');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Windows apps and browser extensions by Mobin/);
  if (process.env.GOOGLE_SITE_VERIFICATION) {
    await expect(page.locator('head meta[name="google-site-verification"]')).toHaveAttribute('content', process.env.GOOGLE_SITE_VERIFICATION);
  }
  if (process.env.SITE_URL) {
    const home = `${process.env.SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/`;
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', home);
    expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('"name":"Mobin Software"');
    expect(await sitemap.text()).toContain('/products/manga-scroll-controller/');
    expect(await sitemap.text()).toContain('/products/speakband/');
    await page.goto('products/studyguard/');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${process.env.SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/products/studyguard/`);
  }
});
