'use client';

import { sitePath } from '@/lib/site';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="wrap interior"><div className="empty">
    <h1>We couldn’t load this page</h1>
    <p>Try again in a moment, or return to the homepage.</p>
    <div className="detail-actions"><button className="button" type="button" onClick={reset}>Try again</button><a className="outline-link" href={sitePath('/')}>Home</a></div>
  </div></section>;
}
