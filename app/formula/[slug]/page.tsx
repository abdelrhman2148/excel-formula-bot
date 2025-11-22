import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { generateWebPageSchema } from '@/lib/seo/structured-data'

// This would typically come from a database or CMS
// For now, we'll use a static list of common formulas
const formulaPages: Record<string, { title: string; description: string; formula: string; explanation: string }> = {
  'how-to-calculate-age-from-dob': {
    title: 'How to Calculate Age from Date of Birth in Excel',
    description: 'Learn how to calculate age from date of birth using Excel formulas',
    formula: '=DATEDIF(A2,TODAY(),"Y")',
    explanation: 'This formula calculates the number of complete years between the date of birth in cell A2 and today\'s date.',
  },
  'how-to-sum-if': {
    title: 'How to Use SUMIF Function in Excel',
    description: 'Learn how to sum cells based on a condition using the SUMIF function',
    formula: '=SUMIF(A2:A10,">100",B2:B10)',
    explanation: 'This formula sums values in column B where corresponding values in column A are greater than 100.',
  },
  'how-to-vlookup': {
    title: 'How to Use VLOOKUP in Excel',
    description: 'Learn how to use VLOOKUP to find data in Excel spreadsheets',
    formula: '=VLOOKUP(E2,A2:B10,2,FALSE)',
    explanation: 'This formula looks up the value in E2 within the range A2:B10 and returns the corresponding value from the second column.',
  },
  'how-to-remove-duplicates': {
    title: 'How to Remove Duplicates in Excel',
    description: 'Learn how to remove duplicate values from your Excel data',
    formula: '=UNIQUE(A2:A100)',
    explanation: 'This formula returns unique values from the range A2:A100, removing all duplicates.',
  },
  'how-to-concatenate': {
    title: 'How to Concatenate Cells in Excel',
    description: 'Learn how to combine text from multiple cells in Excel',
    formula: '=CONCAT(A2," ",B2)',
    explanation: 'This formula combines the text from cells A2 and B2 with a space in between.',
  },
}

// Revalidate every 24 hours (ISR)
export const revalidate = 86400

export async function generateStaticParams() {
  return Object.keys(formulaPages).map((slug) => ({
    slug,
  }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const page = formulaPages[params.slug]
  
  if (!page) {
    return {
      title: 'Formula Not Found',
    }
  }

  return {
    title: `${page.title} - Excel Formula Bot`,
    description: page.description,
    openGraph: {
      title: page.title,
      description: page.description,
      type: 'article',
    },
  }
}

export default function FormulaPage({ params }: { params: { slug: string } }) {
  const page = formulaPages[params.slug]

  if (!page) {
    notFound()
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://excelformulabot.com'
  const pageUrl = `${baseUrl}/formula/${params.slug}`
  const webpageSchema = generateWebPageSchema(page.title, page.description, pageUrl)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
      />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Link href="/">
              <Button variant="ghost">← Back to Home</Button>
            </Link>
          </div>

          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="text-3xl">{page.title}</CardTitle>
              <CardDescription>{page.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">Formula</h3>
                <div className="bg-slate-900 text-slate-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  <code>{page.formula}</code>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Explanation</h3>
                <p className="text-slate-700 dark:text-slate-300">{page.explanation}</p>
              </div>

              <div className="pt-6 border-t">
                <h3 className="font-semibold text-lg mb-4">Need a Custom Formula?</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Our AI-powered formula generator can help you create custom formulas for your specific needs.
                </p>
                <Link href="/">
                  <Button>Try Our AI Formula Generator</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

