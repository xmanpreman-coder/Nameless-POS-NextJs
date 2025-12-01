"use client"

import * as React from "react"
import { useTheme } from "./theme-provider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu"
import { Card, CardContent } from "@/components/ui/card"
import { Palette, Check, Monitor, Moon, Sun, Sparkles, Layers, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

const themeIcons = {
  default: Monitor,
  dark: Moon,
  modern: Sparkles,
  minimal: Layers,
  glassmorphism: Layers,
  neon: Zap
}

export function ThemeSwitcher() {
  const { theme, setTheme, themes } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Palette className="h-5 w-5" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="font-semibold">Pilih Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <div className="grid grid-cols-2 gap-2 p-2">
          {themes.map((themeOption) => {
            const Icon = themeIcons[themeOption.id] || Monitor
            const isActive = theme === themeOption.id
            
            return (
              <Card
                key={themeOption.id}
                className={cn(
                  "cursor-pointer transition-all duration-200 hover:shadow-md",
                  isActive && "ring-2 ring-primary"
                )}
                onClick={() => setTheme(themeOption.id)}
              >
                <CardContent className="p-3">
                  <div className="space-y-2">
                    {/* Theme Preview */}
                    <div className={cn(
                      "h-12 rounded-md border-2 border-border relative overflow-hidden",
                      themeOption.preview
                    )}>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
                      {isActive && (
                        <div className="absolute top-1 right-1">
                          <div className="bg-primary text-primary-foreground rounded-full p-1">
                            <Check className="h-3 w-3" />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Theme Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">{themeOption.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {themeOption.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SimpleThemeSwitcher() {
  const { theme, setTheme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Palette className="h-4 w-4 mr-2" />
          Theme
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("default")}>
          <Monitor className="mr-2 h-4 w-4" />
          <span>Default</span>
          {theme === "default" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>
          <Moon className="mr-2 h-4 w-4" />
          <span>Dark</span>
          {theme === "dark" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("modern")}>
          <Sparkles className="mr-2 h-4 w-4" />
          <span>Modern</span>
          {theme === "modern" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("minimal")}>
          <Layers className="mr-2 h-4 w-4" />
          <span>Minimal</span>
          {theme === "minimal" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("glassmorphism")}>
          <Layers className="mr-2 h-4 w-4" />
          <span>Glass</span>
          {theme === "glassmorphism" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("neon")}>
          <Zap className="mr-2 h-4 w-4" />
          <span>Neon</span>
          {theme === "neon" && <Check className="ml-auto h-4 w-4" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}