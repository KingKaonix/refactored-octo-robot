import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function CmsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Content Publishing CMS</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Visual editor for hero headlines, subheadings, operating hours, theme brand colors, and
          service packages.
        </p>
        <div className="max-w-2xl rounded-xl border bg-card p-8">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Headline</label>
              <input
                type="text"
                defaultValue="Professional Local Services"
                className="w-full rounded-lg border bg-background px-4 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Subheading</label>
              <textarea
                defaultValue="Fast, reliable, and guaranteed service."
                className="w-full rounded-lg border bg-background px-4 py-2"
                rows={3}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Brand Color</label>
              <input
                type="color"
                defaultValue="#2563eb"
                className="h-10 w-16 rounded-lg border bg-background p-1"
              />
            </div>
            <button className="rounded-lg bg-primary px-6 py-2 font-medium text-primary-foreground">
              Save Changes
            </button>
          </div>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}
