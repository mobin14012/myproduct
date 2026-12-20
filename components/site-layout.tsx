import localFont from 'next/font/local';
import { Footer, Header } from '@/components/site-shell';
import { sitePath } from '@/lib/site';

const inter = localFont({ src: '../app/fonts/inter.woff2', weight: '100 900', display: 'swap', variable: '--font-inter' });

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${inter.variable} site-shell`}>
      <link rel="stylesheet" href={sitePath('/site.css')} precedence="site" />
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </div>
  );
}
