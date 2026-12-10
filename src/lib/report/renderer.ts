import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import puppeteer from 'puppeteer'

const templatesDir = join(process.cwd(), 'src', 'lib', 'report', 'templates')

function loadTemplate(name: string): string {
  return readFileSync(join(templatesDir, name), 'utf-8')
}

function renderTemplate(template: string, data: Record<string, any>): string {
  let html = template

  html = html.replace(/{{#each\s+(\w+)}}([\s\S]*?){{\/each}}/g, (match, key, content) => {
    const items = data[key]
    if (!Array.isArray(items)) return ''
    return items
      .map((item) => {
        let itemHtml = content
        itemHtml = itemHtml.replace(/{{this}}/g, String(item))
        if (typeof item === 'object' && item !== null) {
          for (const [k, v] of Object.entries(item)) {
            const val = v ?? ''
            itemHtml = itemHtml.replace(new RegExp('{{' + k + '}}', 'g'), String(val))
          }
        }
        itemHtml = itemHtml.replace(/{{@key}}/g, '')
        itemHtml = itemHtml.replace(/{{@index}}/g, '')
        return itemHtml
      })
      .join('')
  })

  html = html.replace(/{{#if\s+([\w.]+)}}([\s\S]*?){{\/if}}/g, (match, key, content) => {
    const keys = key.split('.')
    let value = data
    for (const k of keys) {
      value = value?.[k]
    }
    return value ? content : ''
  })

  html = html.replace(
    /{{#if\s+([\w.]+)}}([\s\S]*?){{else}}([\s\S]*?){{\/if}}/g,
    (match, key, ifContent, elseContent) => {
      const keys = key.split('.')
      let value = data
      for (const k of keys) {
        value = value?.[k]
      }
      return value ? ifContent : elseContent
    },
  )

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      html = html.replace(new RegExp('{{' + key + '}}', 'g'), String(value))
    }
  }

  html = html.replace(/{{[^}]+}}/g, '')
  return html
}
