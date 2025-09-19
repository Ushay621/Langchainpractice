import type { ReactNode } from 'react'
import './globals.css'

export const metadata = {
  title: 'Demo',
  description: 'Demo app: upload image/summary/title -> Gemini via LangChain',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <main className="max-w-3xl mx-auto p-6">{children}</main>
      </body>
    </html>
  )
}
