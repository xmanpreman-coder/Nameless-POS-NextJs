import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'react-hot-toast'
import { DashboardShell } from '@/components/ui/dashboard-shell'
import { ThemeProvider } from '@/components/theme/theme-provider'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'Nameless POS Professional',
    template: '%s | Nameless POS'
  },
  description: 'Sistem Point of Sale yang modern dan profesional dengan Next.js',
  keywords: ['POS', 'Point of Sale', 'Kasir', 'Retail', 'Inventory', 'Next.js'],
  authors: [{ name: 'Nameless Team' }],
  creator: 'Nameless Development',
  publisher: 'Nameless POS',
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans antialiased">
        <ThemeProvider defaultTheme="default" storageKey="nameless-pos-theme">
          <DashboardShell>
            {children}
          </DashboardShell>
        
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'hsl(var(--background))',
              color: 'hsl(var(--foreground))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 'calc(var(--radius) - 2px)',
              fontSize: '14px',
              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            },
            success: {
              duration: 3000,
              style: {
                background: 'hsl(var(--success) / 0.1)',
                color: 'hsl(var(--success))',
                border: '1px solid hsl(var(--success) / 0.2)',
              },
              iconTheme: {
                primary: 'hsl(var(--success))',
                secondary: 'hsl(var(--success-foreground))',
              },
            },
            error: {
              duration: 5000,
              style: {
                background: 'hsl(var(--destructive) / 0.1)',
                color: 'hsl(var(--destructive))',
                border: '1px solid hsl(var(--destructive) / 0.2)',
              },
              iconTheme: {
                primary: 'hsl(var(--destructive))',
                secondary: 'hsl(var(--destructive-foreground))',
              },
            },
            loading: {
              style: {
                background: 'hsl(var(--info) / 0.1)',
                color: 'hsl(var(--info))',
                border: '1px solid hsl(var(--info) / 0.2)',
              },
            },
          }}
        />
        </ThemeProvider>
      </body>
    </html>
  )
}