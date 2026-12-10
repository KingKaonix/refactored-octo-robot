interface Place {
  position?: number
  title?: string
  rating?: number
  reviews?: number
  type?: string
  address?: string
  phone?: string
  website?: string
  score?: number
  gaps?: string[]
  place_id?: string
}

interface Result {
  query: { business: string; category: string; city: string }
  totalFound: number
  business: Place | null
  businessRank: number | null
  competitors: Place[]
  note: string | null
  error?: string
}

interface ResultsDisplayProps {
  result: Result | null
  error: string
}

export function ResultsDisplay({ result, error }: ResultsDisplayProps) {
  if (error) {
    return (
      <p className="mt-6 rounded-md border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
        {error}
      </p>
    )
  }

  if (!result) return null

  return (
    <div className="mt-10 space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Your rank</p>
          <p className="mt-2 text-4xl font-bold">
            {result.businessRank ? `#${result.businessRank}` : 'Not found'}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            for "{result.query.category} in {result.query.city}"
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Visibility score</p>
          <p className="mt-2 text-4xl font-bold">
            {result.business ? `${result.business.score}/100` : '—'}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">based on listing signals</p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Competitors found</p>
          <p className="mt-2 text-4xl font-bold">{result.totalFound}</p>
          <p className="mt-2 text-sm text-muted-foreground">local results for this search</p>
        </div>
      </div>

      {result.note && <p className="rounded-md border bg-muted/40 p-4 text-sm">{result.note}</p>}

      {result.business && (
        <div className="rounded-xl border bg-card p-6">
          <h2 className="text-xl font-semibold">Your listing</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="font-medium">{result.business.title}</p>
              <p className="text-sm text-muted-foreground">{result.business.address}</p>
              <p className="mt-2 text-sm">
                Rating: {result.business.rating ?? '—'} ({result.business.reviews ?? 0} reviews)
              </p>
              <p className="text-sm">
                Website:{' '}
                {result.business.website ? (
                  <a
                    className="underline"
                    href={result.business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {result.business.website}
                  </a>
                ) : (
                  'Missing'
                )}
              </p>
            </div>
            <div>
              <p className="font-medium">Gaps to fix</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground">
                {result.business.gaps?.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Top competitors</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 pr-3">#</th>
                <th className="py-2 pr-3">Business</th>
                <th className="py-2 pr-3">Rating</th>
                <th className="py-2 pr-3">Reviews</th>
                <th className="py-2 pr-3">Website</th>
                <th className="py-2">Score</th>
              </tr>
            </thead>
            <tbody>
              {result.competitors.map((c) => (
                <tr key={`${c.position}-${c.title}`} className="border-b last:border-0">
                  <td className="py-2 pr-3">{c.position}</td>
                  <td className="py-2 pr-3 font-medium">{c.title}</td>
                  <td className="py-2 pr-3">{c.rating ?? '—'}</td>
                  <td className="py-2 pr-3">{c.reviews ?? 0}</td>
                  <td className="py-2 pr-3">{c.website ? 'Yes' : 'No'}</td>
                  <td className="py-2">{c.score}/100</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border bg-primary/5 p-6">
        <h2 className="text-xl font-semibold">Want the full report + a plan to rank higher?</h2>
        <p className="mt-2 text-muted-foreground">
          Kaos Digital helps local businesses fix these gaps — website, booking, AI integration, and
          review management.
        </p>
        <a
          href="mailto:hello@kaosnet.org?subject=Ranking%20Report%20Request"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground"
        >
          Request Consultation
        </a>
      </div>
    </div>
  )
}
