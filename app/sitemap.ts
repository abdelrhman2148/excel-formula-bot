import { MetadataRoute } from 'next'

/**
 * Generate sitemap for SEO
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://excelformulabot.com'

  // Common formula pages for SEO
  const formulaPages = [
    'how-to-calculate-age-from-dob',
    'how-to-vlookup',
    'how-to-sum-if',
    'how-to-remove-duplicates',
    'how-to-concatenate',
    'how-to-count-if',
    'how-to-find-duplicates',
    'how-to-calculate-percentage',
    'how-to-round-numbers',
    'how-to-extract-text',
    'how-to-format-date',
    'how-to-nested-if',
    'how-to-index-match',
    'how-to-sumproduct',
    'how-to-text-to-columns',
    'how-to-pivot-table',
    'how-to-conditional-formatting',
    'how-to-data-validation',
    'how-to-freeze-panes',
    'how-to-filter-data',
    'how-to-sort-data',
    'how-to-remove-spaces',
    'how-to-uppercase-lowercase',
    'how-to-find-replace',
    'how-to-merge-cells',
    'how-to-split-cells',
    'how-to-transpose',
    'how-to-absolute-reference',
    'how-to-relative-reference',
    'how-to-mixed-reference',
    'how-to-named-ranges',
    'how-to-data-tables',
    'how-to-goal-seek',
    'how-to-solver',
    'how-to-macros',
    'how-to-charts',
    'how-to-graphs',
    'how-to-pivot-charts',
    'how-to-sparklines',
    'how-to-conditional-sum',
    'how-to-average-if',
    'how-to-countifs',
    'how-to-sumifs',
    'how-to-averageifs',
    'how-to-iferror',
    'how-to-iserror',
    'how-to-isblank',
    'how-to-isnumber',
    'how-to-istext',
    'how-to-len',
    'how-to-left-right-mid',
  ]

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...formulaPages.map((slug): MetadataRoute.Sitemap[0] => ({
      url: `${baseUrl}/formula/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ]

  return routes
}
