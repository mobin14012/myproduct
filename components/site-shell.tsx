import { site, sitePath } from '@/lib/site';
import { Icon } from './icon';

function Brand() {
  return (
    <a className="brand" href={sitePath('/')} aria-label={`${site.name} home`}>
      <span className="brand-mark"><Icon name="spark" /></span>
      <span>Mobin<span className="brand-subtitle">Software</span></span>
    </a>
  );
}

export function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <a href={sitePath('/')}>Home</a>
          <a href={sitePath('/products/')}>Products</a>
        </nav>
        <a className="header-link" href={site.github}>GitHub <Icon name="upRight" /></a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <Brand />
        <p>Independent software by Mobin.</p>
        <nav aria-label="Footer navigation">
          <a href={sitePath('/products/')}>Product catalogue</a>
          <a href={site.github}>Mobin on GitHub <Icon name="upRight" /></a>
        </nav>
      </div>
    </footer>
  );
}
