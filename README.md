# Mobin Software

**Live site:** [Mobin Software](https://mobin14012.github.io/myproduct/)

A static product showcase for Tend, StudyGuard and Manga Scroll Controller. Each product page uses the design and assets from its official site. StudyGuard’s focus demo and Manga Scroll Controller’s reader demo run locally in the browser. **All versions** opens the shared release history.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open <http://localhost:3000>. To preview the files that will be published, run `npm run build` followed by `npm start`. The static site is in `out/`.

## Publish to GitHub Pages

1. Push the project to a GitHub repository on the `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. In **Actions**, run **Publish catalogue to GitHub Pages**. Subsequent pushes to `main` rebuild the site.

The workflow uses the Pages URL and repository path automatically. It publishes `out/` and needs no database, storage account, or application secrets. For a local preview of a repository subpath, copy `.env.example` to `.env.local` and set `SITE_URL` to the origin and `NEXT_PUBLIC_BASE_PATH` to the repository path before building.

### Google Search Console

Add `https://mobin14012.github.io/myproduct/` as a **URL-prefix** property in [Google Search Console](https://search.google.com/search-console/). Choose **HTML tag**, and set its `content` value as the repository Actions variable `GOOGLE_SITE_VERIFICATION`. Run the Pages workflow again before clicking **Verify**. After verification, submit `sitemap.xml` in **Sitemaps** and request indexing for the homepage with **URL Inspection**.

## Manage products and downloads

- Edit [`data/launch.json`](data/launch.json) for names, categories, platforms, screenshots, versions, release notes, and download URLs. Images go under `public/media/`. New products use the shared product template unless provided their own reference design.
- Upload binaries to the product’s GitHub Releases page, then record the public HTTPS asset URL, exact filename, byte size, and supported platforms in `data/launch.json`. Test the direct download before publishing.
- Set a product’s `status` to `draft` or `archived` to exclude it from the published catalogue, then rebuild. Anything committed to a public repository is still visible in its source and history. The static site is for public downloads.
- For changes to a branded product’s editorial content, stylesheet or demo, update its checked-in snapshot in `data/reference-pages/` and its assets in `public/media/`. Version labels, release notes and download buttons use the central catalogue.

## Check changes

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

The browser suite serves the exported files and checks navigation, search, filters, mobile layout, demo interactions, release links and invalid URLs. To test a non-root path, use the same `SITE_URL` and `NEXT_PUBLIC_BASE_PATH` environment values when building and running the tests.
