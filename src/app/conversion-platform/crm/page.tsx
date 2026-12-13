import { FooterCtaLuminary } from '@/components/footer-cta-luminary'
import { HeaderLuminary } from '@/components/header-luminary'

export default function CrmPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderLuminary />
      <main className="mx-auto max-w-7xl px-4 py-16">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">Lead Capture & CRM</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Manage quote requests, simulated SMS/Email notifications, and lead pipeline status.
        </p>
        <div className="overflow-hidden rounded-xl border bg-card">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-4 font-semibold">Business Name</th>
                <th className="p-4 font-semibold">Contact Email</th>
                <th className="p-4 font-semibold">Phone</th>
                <th className="p-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-4">Metro Electric</td>
                <td className="p-4">contact@metroelectric.com</td>
                <td className="p-4">(555) 019-2834</td>
                <td className="p-4">
                  <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-500">
                    New
                  </span>
                </td>
              </tr>
              <tr>
                <td className="p-4">Apex Roofing</td>
                <td className="p-4">info@apexroofing.com</td>
                <td className="p-4">(555) 482-9102</td>
                <td className="p-4">
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-500">
                    Contacted
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
      <FooterCtaLuminary />
    </div>
  )
}
