import './globals.css'
import type { Metadata } from 'next'
import { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Agentic Trader',
  description: 'AI-driven stock trading advisor, simulator, and backtester'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <header className="border-b border-slate-800/70 sticky top-0 z-40 bg-slate-950/70 backdrop-blur">
            <div className="container flex items-center justify-between h-14">
              <a href="/" className="flex items-center gap-2">
                <span className="h-8 w-8 rounded-lg bg-brand-600 inline-flex items-center justify-center text-white font-bold">AI</span>
                <span className="font-semibold text-lg">Agentic Trader</span>
              </a>
              <nav className="flex items-center gap-2">
                <a className="btn !bg-transparent hover:!bg-slate-800/60 border border-slate-700/60" href="/">Dashboard</a>
                <a className="btn !bg-transparent hover:!bg-slate-800/60 border border-slate-700/60" href="/strategies">Strategies</a>
                <a className="btn !bg-transparent hover:!bg-slate-800/60 border border-slate-700/60" href="/simulator">Simulator</a>
                <a className="btn" href="https://agentic-0336ac0e.vercel.app" target="_blank" rel="noreferrer">Go Live</a>
              </nav>
            </div>
          </header>
          <main className="container py-6">{children}</main>
        </div>
      </body>
    </html>
  )
}
