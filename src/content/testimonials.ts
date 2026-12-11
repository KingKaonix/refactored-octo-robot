export type Testimonial = {
  quote: string
  author: string
  role: string
  avatar: string
}

export const testimonials = {
  eyebrow: 'What Teams Say',
  title: 'Trusted by teams who <strong>ship faster</strong>',
  items: [
    {
      quote:
        'Luminary replaced three tools we were paying for separately. The workflow builder alone saved our ops team 20 hours a week.',
      author: 'Anna Kim',
      role: 'VP Operations, Arcline Systems',
      avatar: 'AK',
    },
    {
      quote:
        "The predictive insights caught a supply chain disruption 72 hours before it would have hit us. That's not incremental — that's transformational.",
      author: 'Marcus Reeves',
      role: 'CTO, Nova Engineering',
      avatar: 'MR',
    },
    {
      quote:
        "We evaluated six platforms. Luminary was the only one our engineers didn't complain about. Clean API, real documentation, zero bloat.",
      author: 'Sarah Lin',
      role: 'Head of Engineering, Prism Analytics',
      avatar: 'SL',
    },
  ] satisfies Testimonial[],
}
