"use client"

import * as React from "react"
import { createContext, useContext, useEffect, useState } from "react"

type Theme = "default" | "dark" | "modern" | "minimal" | "glassmorphism" | "neon"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  themes: {
    id: Theme
    name: string
    description: string
    preview: string
  }[]
}

const initialState: ThemeProviderState = {
  theme: "default",
  setTheme: () => null,
  themes: [
    {
      id: "default",
      name: "Default",
      description: "Clean and professional",
      preview: "bg-gradient-to-br from-blue-50 to-indigo-100"
    },
    {
      id: "dark", 
      name: "Dark Mode",
      description: "Easy on the eyes",
      preview: "bg-gradient-to-br from-slate-900 to-slate-800"
    },
    {
      id: "modern",
      name: "Modern Glass",
      description: "Contemporary glassmorphism",
      preview: "bg-gradient-to-br from-purple-50 to-pink-100"
    },
    {
      id: "minimal",
      name: "Minimal White",
      description: "Ultra-clean minimal design",
      preview: "bg-gradient-to-br from-gray-50 to-white"
    },
    {
      id: "glassmorphism",
      name: "Glass Blur",
      description: "Modern frosted glass effect",
      preview: "bg-gradient-to-br from-cyan-50 to-blue-100"
    },
    {
      id: "neon",
      name: "Neon Dark",
      description: "Vibrant neon accents",
      preview: "bg-gradient-to-br from-slate-900 to-purple-900"
    }
  ]
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "default",
  storageKey = "nameless-pos-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(defaultTheme)

  useEffect(() => {
    const storedTheme = localStorage.getItem(storageKey) as Theme
    if (storedTheme) {
      setTheme(storedTheme)
    }
  }, [storageKey])

  useEffect(() => {
    const root = window.document.documentElement
    
    // Remove all theme classes
    root.classList.remove("theme-default", "theme-dark", "theme-modern", "theme-minimal", "theme-glassmorphism", "theme-neon")
    
    // Add current theme class
    root.classList.add(`theme-${theme}`)
    
    // For dark theme, also add the 'dark' class
    if (theme === "dark" || theme === "neon") {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
  }, [theme])

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme)
      setTheme(theme)
    },
    themes: initialState.themes
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}