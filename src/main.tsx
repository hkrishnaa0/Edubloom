import { createRoot } from 'react-dom/client'
import { AuthProvider } from '@/contexts/AuthContext'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import App from './App.tsx'
import './index.css'
import { ThemeProvider } from 'next-themes'
import { setupStatusBar } from '@/lib/capacitorStatusBar'
import { TutorialProvider } from '@/contexts/TutorialContext'
import TutorialOverlay from '@/components/TutorialOverlay'

// Ensure native status bar does not overlay app content when running on device
setupStatusBar()

// Apply persisted accessibility preferences early
try {
  const root = document.documentElement
  const fs = localStorage.getItem('edubloom_font_scale')
  if (fs) root.style.setProperty('--font-scale', fs)
  const hc = localStorage.getItem('edubloom_high_contrast') === '1'
  root.classList.toggle('high-contrast', hc)
} catch {}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <AuthProvider>
      <LanguageProvider>
        <TooltipProvider>
          <TutorialProvider>
            <App />
            <TutorialOverlay />
          </TutorialProvider>
          <Toaster />
          <Sonner />
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </ThemeProvider>
);
