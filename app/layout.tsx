import type { Metadata } from 'next';
import { site, siteOrigin } from '@/lib/site';
const origin = siteOrigin();

export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  robots: origin ? undefined : { index: false, follow: false },
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
