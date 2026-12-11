'use client'

const testimonials = [
  {
    quote:
      'We went from juggling 5 disconnected tools to one integrated system. The audit showed us exactly where to start, and the team training meant we could own it ourselves. Best investment we made this year.',
    author: 'Sarah Chen',
    role: 'Owner, Chen Dental Group',
    initials: 'SC',
  },
  {
    quote:
      "The AI chat captures leads while we sleep. Booking syncs with our calendar automatically. Reviews come in without us asking. It's like having a full ops team for a fraction of the cost.",
    author: 'Marcus Reeves',
    role: 'Partner, Reeves Law Firm',
    initials: 'MR',
  },
  {
    quote:
      "We evaluated several agencies. Kaos was the only one that didn't just build a website and leave. They stayed, trained our front desk, and keep optimizing. Our online bookings are up 340%.",
    author: 'Ana Lopez',
    role: 'Manager, Glow MedSpa',
    initials: 'AL',
  },
]

export function LuminaryTestimonials() {
  return (
    <section
      className="luminary-section luminary-section-center"
      id="testimonials"
      aria-labelledby="testimonials-title"
    >
      <div className="luminary-container">
        <p className="luminary-section-tag luminary-reveal">What Clients Say</p>
        <h2
          id="testimonials-title"
          className="luminary-section-title luminary-reveal luminary-reveal-d1"
        >
          Trusted by local businesses <strong>who ship faster</strong>
        </h2>

        <div className="luminary-testimonials-grid">
          {testimonials.map((item, index) => (
            <div
              key={item.author}
              className={`luminary-testimonial-card luminary-reveal luminary-reveal-d${index + 1} ${index === 1 ? 'luminary-testimonial-offset' : ''}`}
            >
              <p className="luminary-testimonial-quote">"{item.quote}"</p>
              <div className="luminary-testimonial-author">
                <div className="luminary-testimonial-avatar">{item.initials}</div>
                <div>
                  <div className="luminary-testimonial-name">{item.author}</div>
                  <div className="luminary-testimonial-role">{item.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
