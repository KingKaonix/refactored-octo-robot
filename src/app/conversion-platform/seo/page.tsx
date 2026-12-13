import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function SeoPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">
          SEO Controls & Schema.org Generator
        </h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Automated generation of JSON-LD structured data (LocalBusiness, GeoCoordinates) and meta
          tags.
        </p>
        <div className="overflow-x-auto rounded-xl border bg-card p-8 font-mono text-sm">
          <pre>
            {JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Plumber',
                name: 'Apex Plumbing & Drain',
                telephone: '(555) 019-2834',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: '123 Main St',
                  addressLocality: 'Denver',
                  addressRegion: 'CO',
                },
              },
              null,
              2,
            )}
          </pre>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}
