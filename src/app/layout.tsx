import './globals.css'
import { Providers } from '@/components/providers'

export const metadata = {
  title: 'Correteria ERP',
  description: 'ERP Imobiliário',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
