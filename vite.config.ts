import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'react'
            if (id.includes('@radix-ui')) return 'radix'
            if (id.includes('lucide-react')) return 'icons'
            if (id.includes('firebase')) return 'firebase'
            if (id.includes('@supabase')) return 'supabase'
            if (id.includes('remark') || id.includes('react-markdown')) return 'markdown'
            if (id.includes('recharts')) return 'charts'
            if (id.includes('date-fns')) return 'datefns'
            return 'vendor'
          }
        },
      },
    },
  },
}));
