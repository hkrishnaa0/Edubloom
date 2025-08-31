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
import { requestMicrophonePermission } from '@/lib/capacitorMicrophone'
import { TutorialProvider } from '@/contexts/TutorialContext'
import TutorialOverlay from '@/components/TutorialOverlay'

// Ensure native status bar does not overlay app content when running on device
setupStatusBar()
// Request microphone access on startup
requestMicrophonePermission()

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
