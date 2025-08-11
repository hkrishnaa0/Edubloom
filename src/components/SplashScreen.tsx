import React from 'react'

export default function SplashScreen() {
  const [src, setSrc] = React.useState('/logo.png')

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center">
      <div className="flex flex-col items-center gap-6 p-8">
        <div className="relative">
          <img
            src={src}
            alt="App logo"
            onError={() => setSrc('/logo.jpg')}
            className="h-20 md:h-24 w-auto object-contain rounded-md shadow-sm"
          />
          <span className="absolute -inset-2 rounded-xl bg-primary/20 blur-lg" aria-hidden />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-secondary animate-ping" aria-hidden />
          <p className="text-sm md:text-base text-muted-foreground">Loading your workspace…</p>
        </div>
      </div>
    </div>
  )
}

