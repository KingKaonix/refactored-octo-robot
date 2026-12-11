'use client'

import { useEffect } from 'react'

export function LuminaryClient() {
  useEffect(() => {
    // Smooth Scroll
    const smoothScrollHandler = (e: Event) => {
      const link = e.currentTarget as HTMLAnchorElement
      const href = link.getAttribute('href')
      if (!href || href === '#') {
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        const target = document.querySelector(href)
        if (target) {
          e.preventDefault()
          target.scrollIntoView({ behavior: 'smooth' })
        }
      }
    }

    const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    links.forEach((link) => link.addEventListener('click', smoothScrollHandler))

    // ── Reveal Animation (IntersectionObserver) ──
    const reveals = document.querySelectorAll('.luminary-reveal')
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' },
    )
    reveals.forEach((el) => revealObserver.observe(el))

    // ── Counter Animation ──
    const counterElements = document.querySelectorAll('.luminary-counter')
    const counterObservers: IntersectionObserver[] = []
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
    counterElements.forEach((el) => {
      const htmlEl = el as HTMLElement
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          const target = parseFloat(htmlEl.dataset.target || '0')
          const decimals = parseInt(htmlEl.dataset.decimals || '0', 10)
          const duration = 1800
          const start = performance.now()
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1)
            el.textContent = (target * ease(progress)).toFixed(decimals)
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        },
        { threshold: 0.5 },
      )
      observer.observe(el)
      counterObservers.push(observer)
    })

    // ── Nav Scroll Effect ──
    const topNav = document.getElementById('topNav')
    const handleNavScroll = () => {
      topNav?.classList.toggle('scrolled', window.scrollY > 60)
    }
    window.addEventListener('scroll', handleNavScroll, { passive: true })
    handleNavScroll()

    // ── Hero Grid Spotlight ──
    const heroGrid = document.querySelector('.luminary-hero-grid') as HTMLElement | null
    const heroEl = document.getElementById('hero') as HTMLElement | null
    let gx = 0,
      gy = 0,
      tx = 0,
      ty = 0

    const handleMouseMove = (e: Event) => {
      const me = e as MouseEvent
      if (!heroEl || !heroGrid) return
      const heroRect = heroEl.getBoundingClientRect()
      const gridRect = heroGrid.getBoundingClientRect()
      const activeTop = heroRect.top + heroRect.height * 0.3
      if (me.clientY >= activeTop && me.clientY <= heroRect.bottom) {
        tx = me.clientX - gridRect.left
        ty = me.clientY - gridRect.top
      } else {
        tx = gridRect.width / 2
        ty = gridRect.height * 0.3
      }
    }

    const lerpGrid = () => {
      if (!heroGrid) return
      gx += (tx - gx) * 0.08
      gy += (ty - gy) * 0.08
      heroGrid.style.setProperty('--mx', `${gx}px`)
      heroGrid.style.setProperty('--my', `${gy}px`)
      requestAnimationFrame(lerpGrid)
    }

    let rafId = 0
    if (heroGrid && heroEl) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
      lerpGrid()
    }

    // ── Active Nav + Side Panels ──
    const navAnchors = document.querySelectorAll('.luminary-nav-links a')
    const sectionEls = document.querySelectorAll('section[id]')
    const leftDots = document.querySelectorAll('.luminary-side-panel.left .luminary-side-dot')
    const rightDots = document.querySelectorAll('.luminary-side-panel.right .luminary-side-dot')
    const leftTrack = document.getElementById('leftTrack')
    const rightTrack = document.getElementById('rightTrack')
    const scrollPctEl = document.getElementById('scrollPct')

    const updateNavAndPanels = () => {
      const y = window.scrollY + window.innerHeight * 0.4
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const pct = Math.min(window.scrollY / maxScroll, 1)

      let id = ''
      let activeIndex = 0
      sectionEls.forEach((s, i) => {
        if (y >= (s as HTMLElement).offsetTop) {
          id = s.id
          activeIndex = i
        }
      })
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id))

      const trackPct = (pct * 100).toFixed(0)
      if (leftTrack) leftTrack.style.height = `${trackPct}%`
      if (rightTrack) rightTrack.style.height = `${trackPct}%`
      if (scrollPctEl) scrollPctEl.textContent = String(trackPct).padStart(2, '0')

      const leftIdx = Math.min(activeIndex, leftDots.length - 1)
      const rightIdx = Math.min(activeIndex, rightDots.length - 1)
      leftDots.forEach((d, i) => d.classList.toggle('active', i === leftIdx))
      rightDots.forEach((d, i) => d.classList.toggle('active', i === rightIdx))
    }

    window.addEventListener('scroll', updateNavAndPanels, { passive: true })
    updateNavAndPanels()

    // ── Mobile Menu ──
    const toggle = document.getElementById('navToggle')
    const menu = document.getElementById('mobileMenu')
    const menuLinks = menu?.querySelectorAll('.luminary-mobile-menu-link')
    let menuOpen = false

    const openMenu = () => {
      menuOpen = true
      toggle?.classList.add('active')
      toggle?.setAttribute('aria-expanded', 'true')
      menu?.classList.add('open')
      document.body.classList.add('luminary-menu-open')
    }
    const closeMenu = () => {
      if (!menuOpen) return
      menuOpen = false
      toggle?.classList.remove('active')
      toggle?.setAttribute('aria-expanded', 'false')
      menu?.classList.remove('open')
      document.body.classList.remove('luminary-menu-open')
    }

    const toggleMenu = () => (menuOpen ? closeMenu() : openMenu())
    toggle?.addEventListener('click', toggleMenu)
    menuLinks?.forEach((l) => l.addEventListener('click', closeMenu))

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    document.addEventListener('keydown', handleKeydown)

    const handleResize = () => {
      if (window.innerWidth > 1024) closeMenu()
    }
    window.addEventListener('resize', handleResize)

    // ── Pricing Toggle ──
    const pToggle = document.getElementById('pricingToggle')
    const mLabel = document.getElementById('monthlyLabel')
    const aLabel = document.getElementById('annualLabel')
    const saveBadge = document.getElementById('saveBadge')
    const monthlyOpts = document.querySelectorAll('.luminary-price-option.monthly')
    const annualOpts = document.querySelectorAll('.luminary-price-option.annual')

    const updatePricingUI = (isAnnual: boolean) => {
      pToggle?.classList.toggle('annual', isAnnual)
      pToggle?.setAttribute('aria-checked', String(isAnnual))
      mLabel?.classList.toggle('active', !isAnnual)
      aLabel?.classList.toggle('active', isAnnual)
      saveBadge?.classList.toggle('show', isAnnual)
      monthlyOpts.forEach((el) => el.classList.toggle('active', !isAnnual))
      annualOpts.forEach((el) => el.classList.toggle('active', isAnnual))
    }

    const handlePricingToggle = () => {
      const isAnnual = !pToggle?.classList.contains('annual')
      updatePricingUI(isAnnual)
    }

    pToggle?.addEventListener('click', handlePricingToggle)
    const handlePricingKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handlePricingToggle()
      }
    }
    pToggle?.addEventListener('keydown', handlePricingKeydown)

    // Initialize pricing UI
    updatePricingUI(false)

    // ── FAQ Accordion ──
    const faqItems = document.querySelectorAll('.luminary-faq-item')
    const faqToggleAll = document.getElementById('faqToggleAll')
    let allExpanded = false

    const updateFaqToggleLabel = () => {
      const openCount = document.querySelectorAll('.luminary-faq-item.open').length
      allExpanded = openCount === faqItems.length
      if (faqToggleAll) faqToggleAll.textContent = allExpanded ? 'Collapse All' : 'Expand All'
    }

    const faqQuestionHandler = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement
      btn.parentElement?.classList.toggle('open')
      updateFaqToggleLabel()
    }
    document.querySelectorAll('.luminary-faq-question').forEach((btn) => {
      btn.addEventListener('click', faqQuestionHandler)
    })

    const handleFaqToggleAll = () => {
      allExpanded = !allExpanded
      if (allExpanded) {
        faqItems.forEach((item, i) => {
          setTimeout(() => item.classList.add('open'), i * 220)
        })
      } else {
        const total = faqItems.length
        faqItems.forEach((item, i) => {
          setTimeout(() => item.classList.remove('open'), (total - 1 - i) * 60)
        })
      }
      setTimeout(updateFaqToggleLabel, faqItems.length * 220 + 100)
    }
    faqToggleAll?.addEventListener('click', handleFaqToggleAll)

    // Cleanup
    return () => {
      links.forEach((link) => link.removeEventListener('click', smoothScrollHandler))
      revealObserver.disconnect()
      counterObservers.forEach((obs) => obs.disconnect())
      window.removeEventListener('scroll', handleNavScroll)
      window.removeEventListener('scroll', updateNavAndPanels)
      if (heroGrid && heroEl) {
        window.removeEventListener('mousemove', handleMouseMove)
        cancelAnimationFrame(rafId)
      }
      window.removeEventListener('scroll', updateNavAndPanels)
      toggle?.removeEventListener('click', toggleMenu)
      menuLinks?.forEach((l) => l.removeEventListener('click', closeMenu))
      document.removeEventListener('keydown', handleKeydown)
      window.removeEventListener('resize', handleResize)
      pToggle?.removeEventListener('click', handlePricingToggle)
      pToggle?.removeEventListener('keydown', handlePricingKeydown)
      document.querySelectorAll('.luminary-faq-question').forEach((btn) => {
        btn.removeEventListener('click', faqQuestionHandler)
      })
      faqToggleAll?.removeEventListener('click', handleFaqToggleAll)
    }
  }, [])

  return null
}
