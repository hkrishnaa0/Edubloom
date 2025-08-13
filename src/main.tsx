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

// Ensure native status bar does not overlay app content when running on device
setupStatusBar()

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <AuthProvider>
      <LanguageProvider>
        <TooltipProvider>
          <App />
          <Toaster />
          <Sonner />
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </ThemeProvider>
);
