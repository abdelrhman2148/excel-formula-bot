/**
 * Structured data (JSON-LD) for SEO
 */

export interface OrganizationSchema {
  '@context': string
  '@type': string
  name: string
  url: string
  logo?: string
  description?: string
}

export interface WebSiteSchema {
  '@context': string
  '@type': string
  name: string
  url: string
  description: string
  potentialAction: {
    '@type': string
    target: string
    'query-input': string
  }
}

export interface WebPageSchema {
  '@context': string
  '@type': string
  name: string
  description: string
  url: string
  inLanguage: string
  isPartOf: {
    '@type': string
    name: string
    url: string
  }
}

/**
 * Generate organization schema
 */
export function generateOrganizationSchema(): OrganizationSchema {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://excelformulabot.com'

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Excel Formula Bot',
    url: baseUrl,
    description: 'AI-powered Excel and Google Sheets formula generator',
  }
}

/**
 * Generate website schema
 */
export function generateWebSiteSchema(): WebSiteSchema {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://excelformulabot.com'

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Excel Formula Bot',
    url: baseUrl,
    description: 'Get instant Excel and Google Sheets formulas powered by AI',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * Generate webpage schema
 */
export function generateWebPageSchema(
  name: string,
  description: string,
  url: string
): WebPageSchema {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://excelformulabot.com'

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url,
    inLanguage: 'en-US',
    isPartOf: {
      '@type': 'WebSite',
      name: 'Excel Formula Bot',
      url: baseUrl,
    },
  }
}

/**
 * Generate FAQ schema
 */
export function generateFAQSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}


