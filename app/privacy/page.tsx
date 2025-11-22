import { Metadata } from 'next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = {
  title: 'Privacy Policy - Excel Formula Bot',
  description: 'Privacy Policy for Excel Formula Bot. Learn how we collect, use, and protect your data.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Privacy Policy</CardTitle>
              <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none space-y-6">
              <section>
                <h2>1. Information We Collect</h2>
                <p>
                  We collect information that you provide directly to us, including:
                </p>
                <ul>
                  <li>Email address (when you sign up)</li>
                  <li>Formula generation requests</li>
                  <li>Usage statistics</li>
                  <li>Payment information (processed securely through Stripe)</li>
                </ul>
              </section>

              <section>
                <h2>2. How We Use Your Information</h2>
                <p>We use the information we collect to:</p>
                <ul>
                  <li>Provide and improve our services</li>
                  <li>Process payments</li>
                  <li>Send you service-related communications</li>
                  <li>Monitor usage and prevent abuse</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </section>

              <section>
                <h2>3. Data Storage and Security</h2>
                <p>
                  Your data is stored securely using industry-standard encryption. We use:
                </p>
                <ul>
                  <li>Supabase for database storage (encrypted at rest)</li>
                  <li>Stripe for payment processing (PCI DSS compliant)</li>
                  <li>Upstash Redis for caching (encrypted in transit)</li>
                </ul>
              </section>

              <section>
                <h2>4. Third-Party Services</h2>
                <p>We use the following third-party services:</p>
                <ul>
                  <li><strong>OpenAI:</strong> For AI-powered formula generation</li>
                  <li><strong>Supabase:</strong> For authentication and database</li>
                  <li><strong>Stripe:</strong> For payment processing</li>
                  <li><strong>Vercel:</strong> For hosting and deployment</li>
                  <li><strong>Sentry:</strong> For error tracking (anonymized)</li>
                </ul>
              </section>

              <section>
                <h2>5. Your Rights</h2>
                <p>You have the right to:</p>
                <ul>
                  <li>Access your personal data</li>
                  <li>Request deletion of your data</li>
                  <li>Opt out of data collection (where applicable)</li>
                  <li>Request a copy of your data</li>
                </ul>
                <p>To exercise these rights, contact us at: privacy@excelformulabot.com</p>
              </section>

              <section>
                <h2>6. Cookies</h2>
                <p>
                  We use cookies and similar technologies to maintain your session and improve
                  your experience. You can disable cookies in your browser settings.
                </p>
              </section>

              <section>
                <h2>7. Children&apos;s Privacy</h2>
                <p>
                  Our service is not intended for children under 13. We do not knowingly
                  collect personal information from children under 13.
                </p>
              </section>

              <section>
                <h2>8. Changes to This Policy</h2>
                <p>
                  We may update this Privacy Policy from time to time. We will notify you
                  of any changes by posting the new Privacy Policy on this page.
                </p>
              </section>

              <section>
                <h2>9. Contact Us</h2>
                <p>
                  If you have questions about this Privacy Policy, please contact us at:
                </p>
                <p>
                  Email: privacy@excelformulabot.com<br />
                  Address: [Your Business Address]
                </p>
              </section>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

