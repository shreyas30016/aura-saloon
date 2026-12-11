import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { BookPage } from './pages/BookPage'
import { AdminPage } from './pages/AdminPage'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
    } else {
      const target = document.querySelector(hash)
      if (target) {
        target.scrollIntoView()
      }
    }
  }, [pathname, hash])
  return null
}

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('aura_theme') === 'dark'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      localStorage.setItem('aura_theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('aura_theme', 'light')
    }
  }, [dark])

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
          <Header dark={dark} onToggleTheme={() => setDark((d) => !d)} />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
