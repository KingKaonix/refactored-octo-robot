import * as cheerio from 'cheerio'

import type { PageData, OnPageAudit, AuditSource } from './types'

function createSource(type: AuditSource['type'], url?: string, field?: string): AuditSource {
  return { type, url, field, timestamp: new Date().toISOString() }
}

function calculateOnPageScore(audit: OnPageAudit): number {
  let score = 100
  score -= audit.titles.missing.length * 10
  score -= audit.titles.tooShort.length * 3
  score -= audit.titles.tooLong.length * 3
  score -= audit.titles.duplicate.length * 5
  score -= audit.titles.keywordMissing.length * 5

  score -= audit.metaDescriptions.missing.length * 8
  score -= audit.metaDescriptions.tooShort.length * 2
  score -= audit.metaDescriptions.tooLong.length * 2
  score -= audit.metaDescriptions.duplicate.length * 3

  score -= audit.headings.missingH1.length * 10
  score -= audit.headings.multipleH1.length * 5
  score -= audit.headings.hierarchyIssues.length * 3

  score -= audit.content.thinContent.length * 5
  score -= audit.content.lowWordCount.length * 3

  score -= audit.images.missingAlt.length * 2
  score -= audit.images.emptyAlt.length * 1

  score -= audit.internalLinks.lowInternalLinks.length * 2
  score -= audit.internalLinks.anchorTextIssues.length * 2

  return Math.max(0, Math.min(100, score))
}

export function analyzeOnPage(pages: PageData[], targetKeywords: string[] = []): OnPageAudit {
  // Titles
  const missingTitles = pages.filter((p) => !p.title || p.title.length === 0).map((p) => p.url)
  const tooShortTitles = pages.filter((p) => p.title && p.title.length < 30).map((p) => p.url)
  const tooLongTitles = pages.filter((p) => p.title && p.title.length > 60).map((p) => p.url)

  const titleCounts = new Map<string, number>()
  for (const page of pages) {
    if (page.title) {
      titleCounts.set(page.title, (titleCounts.get(page.title) || 0) + 1)
    }
  }
  const duplicateTitles = [...titleCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([title]) => title)

  const keywordMissingTitles = pages
    .filter(
      (p) =>
        p.title &&
        targetKeywords.length > 0 &&
        !targetKeywords.some((kw) => p.title!.toLowerCase().includes(kw.toLowerCase())),
    )
    .map((p) => p.url)

  // Meta Descriptions
  const missingMetaDesc = pages
    .filter((p) => !p.metaDescription || p.metaDescription.length === 0)
    .map((p) => p.url)
  const tooShortMetaDesc = pages
    .filter((p) => p.metaDescription && p.metaDescription.length < 120)
    .map((p) => p.url)
  const tooLongMetaDesc = pages
    .filter((p) => p.metaDescription && p.metaDescription.length > 155)
    .map((p) => p.url)

  const metaDescCounts = new Map<string, number>()
  for (const page of pages) {
    if (page.metaDescription) {
      metaDescCounts.set(page.metaDescription, (metaDescCounts.get(page.metaDescription) || 0) + 1)
    }
  }
  const duplicateMetaDesc = [...metaDescCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([desc]) => desc)

  // Headings
  const missingH1 = pages.filter((p) => !p.h1 || p.h1.length === 0).map((p) => p.url)
  const multipleH1 = pages
    .filter((p) => {
      const h1Count = (p.headings || []).filter((h) => h.level === 1).length
      return h1Count > 1
    })
    .map((p) => p.url)

  const hierarchyIssues = pages
    .filter((p) => {
      const headings = p.headings || []
      for (let i = 1; i < headings.length; i++) {
        if (headings[i].level > headings[i - 1].level + 1) return true
      }
      return false
    })
    .map((p) => p.url)

  // Content
  const thinContent = pages.filter((p) => (p.wordCount ?? 0) < 100).map((p) => p.url)
  const lowWordCount = pages
    .filter((p) => (p.wordCount ?? 0) < 300 && (p.wordCount ?? 0) >= 100)
    .map((p) => p.url)

  const keywordUsage: Record<string, number> = {}
  for (const kw of targetKeywords) {
    let count = 0
    for (const page of pages) {
      const text = page.html.toLowerCase()
      const matches = text.split(kw.toLowerCase()).length - 1
      count += matches
    }
    keywordUsage[kw] = count
  }

  // Images
  const missingAlt = pages
    .flatMap((p) =>
      (p.images || []).filter((img) => !img.alt || img.alt.length === 0).map((img) => img.src),
    )
    .filter((src, i, arr) => arr.indexOf(src) === i)
  const emptyAlt = pages
    .flatMap((p) => (p.images || []).filter((img) => img.alt === '').map((img) => img.src))
    .filter((src, i, arr) => arr.indexOf(src) === i)

  // Internal Links
  const internalLinkCounts = new Map<string, number>()
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      internalLinkCounts.set(link, (internalLinkCounts.get(link) || 0) + 1)
    }
  }
  const lowInternalLinks = pages.filter((p) => (p.internalLinks?.length ?? 0) < 2).map((p) => p.url)

  const anchorTextIssues = pages
    .flatMap((p) => (p.internalLinks || []).map((link) => ({ from: p.url, to: link })))
    .filter((l) => {
      const anchorText = l.to.toLowerCase()
      return anchorText === 'click here' || anchorText === 'read more' || anchorText === 'here'
    })
    .map((l) => l.from)

  const audit = {
    titles: {
      missing: missingTitles,
      tooShort: tooShortTitles,
      tooLong: tooLongTitles,
      duplicate: duplicateTitles,
      keywordMissing: keywordMissingTitles,
      score: 0,
    },
    metaDescriptions: {
      missing: missingMetaDesc,
      tooShort: tooShortMetaDesc,
      tooLong: tooLongMetaDesc,
      duplicate: duplicateMetaDesc,
      score: 0,
    },
    headings: {
      missingH1,
      multipleH1,
      hierarchyIssues,
      score: 0,
    },
    content: {
      thinContent,
      lowWordCount,
      keywordUsage: {},
      score: 0,
    },
    images: {
      missingAlt,
      emptyAlt,
      score: 0,
    },
    internalLinks: {
      lowInternalLinks,
      anchorTextIssues,
      score: 0,
    },
    score: 0,
  }

  const finalScore = (() => {
    let score = 100
    score -= audit.titles.missing.length * 10
    score -= audit.titles.tooShort.length * 3
    score -= audit.titles.tooLong.length * 3
    score -= audit.titles.duplicate.length * 5
    score -= audit.titles.keywordMissing.length * 5

    score -= audit.metaDescriptions.missing.length * 8
    score -= audit.metaDescriptions.tooShort.length * 2
    score -= audit.metaDescriptions.tooLong.length * 2
    score -= audit.metaDescriptions.duplicate.length * 3

    score -= audit.headings.missingH1.length * 10
    score -= audit.headings.multipleH1.length * 5
    score -= audit.headings.hierarchyIssues.length * 3

    score -= audit.content.thinContent.length * 5
    score -= audit.content.lowWordCount.length * 3

    score -= audit.images.missingAlt.length * 2
    score -= audit.images.emptyAlt.length * 1

    score -= audit.internalLinks.lowInternalLinks.length * 2
    score -= audit.internalLinks.anchorTextIssues.length * 2

    return Math.max(0, Math.min(100, score))
  })()

  return {
    titles: { ...audit.titles, score: 0 },
    metaDescriptions: { ...audit.metaDescriptions, score: 0 },
    headings: { ...audit.headings, score: 0 },
    content: { ...audit.content, score: 0 },
    images: { ...audit.images, score: 0 },
    internalLinks: { ...audit.internalLinks, score: 0 },
    score: finalScore,
  }
}
