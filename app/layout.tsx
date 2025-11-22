import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/error-boundary";
import { AnalyticsProvider } from "@/components/analytics-provider";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo/structured-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Excel Formula Bot - AI-Powered Excel & Google Sheets Formulas",
  description: "Get instant Excel and Google Sheets formulas powered by AI. Solve your spreadsheet problems in seconds.",
  keywords: ["Excel formulas", "Google Sheets formulas", "spreadsheet help", "Excel tips", "formula generator", "AI Excel"],
  authors: [{ name: "Excel Formula Bot" }],
  creator: "Excel Formula Bot",
  publisher: "Excel Formula Bot",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://excelformulabot.com",
    title: "Excel Formula Bot - AI-Powered Excel & Google Sheets Formulas",
    description: "Get instant Excel and Google Sheets formulas powered by AI. Solve your spreadsheet problems in seconds.",
    siteName: "Excel Formula Bot",
  },
  twitter: {
    card: "summary_large_image",
    title: "Excel Formula Bot - AI-Powered Excel & Google Sheets Formulas",
    description: "Get instant Excel and Google Sheets formulas powered by AI. Solve your spreadsheet problems in seconds.",
    creator: "@excelformulabot",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Structured data for SEO
  const organizationSchema = generateOrganizationSchema()
  const websiteSchema = generateWebSiteSchema()

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AnalyticsProvider>
              {children}
            </AnalyticsProvider>
            <Toaster />
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
