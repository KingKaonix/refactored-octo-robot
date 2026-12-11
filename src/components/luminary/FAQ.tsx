'use client'

import { useEffect, useState } from 'react'

import { faq } from '@/content/faq'

export function LuminaryFAQ() {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  const [allExpanded, setAllExpanded] = useState(false)

  useEffect(() => {
    const toggleAll = document.getElementById('faqToggleAll')
    if (toggleAll) {
      toggleAll.textContent = allExpanded ? 'Collapse All' : 'Expand All'
    }
  }, [allExpanded])

  const toggleItem = (question: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev)
      if (next.has(question)) next.delete(question)
      else next.add(question)
      return next
    })
  }

  const handleToggleAll = () => {
    const nextAllExpanded = !allExpanded
    setAllExpanded(nextAllExpanded)
    if (nextAllExpanded) {
      faq.items.forEach((item, i) => {
        setTimeout(() => setExpandedItems((prev) => new Set(prev).add(item.question)), i * 220)
      })
    } else {
      const total = faq.items.length
      faq.items.forEach((item, i) => {
        setTimeout(
          () =>
            setExpandedItems((prev) => {
              const next = new Set(prev)
              next.delete(faq.items[total - 1 - i].question)
              return next
            }),
          (total - 1 - i) * 60,
        )
      })
    }
  }

  return (
    <section
      className="luminary-section luminary-section-center"
      id="faq"
      aria-labelledby="faq-title"
    >
      <div className="luminary-container">
        <p className="luminary-section-tag luminary-reveal">Frequently Asked</p>
        <h2 id="faq-title" className="luminary-section-title luminary-reveal luminary-reveal-d1">
          Questions we hear <strong>most often</strong>
        </h2>

        <div className="luminary-faq-list luminary-reveal luminary-reveal-d2">
          <div className="luminary-faq-controls">
            <button
              className="luminary-faq-toggle-all"
              id="faqToggleAll"
              onClick={handleToggleAll}
              type="button"
            >
              Expand All
            </button>
          </div>

          {faq.items.map((item) => (
            <div
              key={item.question}
              className={`luminary-faq-item ${expandedItems.has(item.question) ? 'open' : ''}`}
            >
              <button
                className="luminary-faq-question"
                onClick={() => toggleItem(item.question)}
                type="button"
                aria-expanded={expandedItems.has(item.question)}
              >
                {item.question}
                <span className="luminary-faq-icon" aria-hidden="true" />
              </button>
              <div className="luminary-faq-answer">
                <div className="luminary-faq-answer-inner">{item.answer}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
