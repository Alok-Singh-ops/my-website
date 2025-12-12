import React from 'react';
import Button from '../components/ui/Button';

// Homepage now presents primary CTA buttons styled per new design.
export default function Home() {
  return (
    <main style={{maxWidth: '880px', margin: '0 auto', padding: '4rem 1.25rem'}}>
      <h1 style={{fontSize: '3rem', marginBottom: '1rem'}}>BHASHINI Docs</h1>
      <p style={{fontSize: '1.25rem', lineHeight: '1.6', marginBottom: '2.5rem'}}>
        Language & Speech AI for Indic languages. Explore quickstarts, model guides, and interactive tutorials.
      </p>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '1rem'}}>
        <Button size="lg" variant="primary" as="a" href="/docs/get-started/overview">Get started</Button>
        <Button size="lg" variant="secondary" as="a" href="/docs/-developer-guide">Developer guide</Button>
        <Button size="lg" variant="tertiary" as="a" href="/docs/api/overview">API reference</Button>
      </div>
    </main>
  );
}
