import { Icon } from '@/components/icon';
import { sitePath } from '@/lib/site';

export default function NotFound() {
  return <main id="main" className="wrap interior"><link rel="stylesheet" href={sitePath('/site.css')} precedence="site" /><div className="empty">
    <Icon name="search" /><h1>Page not found</h1>
    <p>This page may have moved or is no longer published.</p>
    <a className="button" href={sitePath('/products/')}>Browse products <Icon name="arrow" /></a>
  </div></main>;
}
