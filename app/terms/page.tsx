import { Metadata } from 'next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = {
  title: 'Terms of Service - Excel Formula Bot',
  description: 'Terms of Service for Excel Formula Bot. Read our terms and conditions.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Terms of Service</CardTitle>
              <CardDescription>Last updated: {new Date().toLocaleDateString()}</CardDescription>
            </CardHeader>
            <CardContent className="prose dark:prose-invert max-w-none space-y-6">
              <section>
                <h2>1. Acceptance of Terms</h2>
                <p>
                  By accessing and using Excel Formula Bot, you accept and agree to be bound
                  by the terms and provision of this agreement.
                </p>
              </section>

              <section>
                <h2>2. Description of Service</h2>
                <p>
                  Excel Formula Bot provides AI-powered formula generation for Excel and
                  Google Sheets. We offer both free and premium subscription plans.
                </p>
              </section>

              <section>
                <h2>3. User Accounts</h2>
                <p>To use certain features, you must:</p>
                <ul>
                  <li>Create an account with accurate information</li>
                  <li>Maintain the security of your account</li>
                  <li>Notify us immediately of any unauthorized access</li>
                  <li>Be responsible for all activities under your account</li>
                </ul>
              </section>

              <section>
                <h2>4. Usage Limits</h2>
                <p>
                  Free users are limited to 5 formulas per day. Premium users have unlimited
                  access. We reserve the right to modify these limits.
                </p>
              </section>

              <section>
                <h2>5. Payment Terms</h2>
                <p>
                  Premium subscriptions are one-time payments. All payments are processed
                  securely through Stripe. Refunds are available within 30 days of purchase
                  if you are not satisfied with the service.
                </p>
              </section>

              <section>
                <h2>6. Prohibited Uses</h2>
                <p>You agree not to:</p>
                <ul>
                  <li>Use the service for any illegal purpose</li>
                  <li>Attempt to reverse engineer or hack the service</li>
                  <li>Abuse or overload our systems</li>
                  <li>Share your account with others</li>
                  <li>Use automated tools to generate excessive requests</li>
                </ul>
              </section>

              <section>
                <h2>7. Intellectual Property</h2>
                <p>
                  The service and its original content are owned by Excel Formula Bot and
                  are protected by international copyright, trademark, and other intellectual
                  property laws.
                </p>
              </section>

              <section>
                <h2>8. Disclaimer of Warranties</h2>
                <p>
                  The service is provided &quot;as is&quot; without warranties of any kind. We do not
                  guarantee that the service will be uninterrupted, secure, or error-free.
                </p>
              </section>

              <section>
                <h2>9. Limitation of Liability</h2>
                <p>
                  Excel Formula Bot shall not be liable for any indirect, incidental,
                  special, or consequential damages resulting from your use of the service.
                </p>
              </section>

              <section>
                <h2>10. Termination</h2>
                <p>
                  We reserve the right to terminate or suspend your account and access to the
                  service immediately, without prior notice, for any breach of these Terms.
                </p>
              </section>

              <section>
                <h2>11. Changes to Terms</h2>
                <p>
                  We reserve the right to modify these terms at any time. Your continued
                  use of the service constitutes acceptance of any changes.
                </p>
              </section>

              <section>
                <h2>12. Contact Information</h2>
                <p>
                  If you have questions about these Terms, please contact us at:
                </p>
                <p>
                  Email: legal@excelformulabot.com<br />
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

