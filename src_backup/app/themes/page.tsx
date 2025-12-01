"use client"

import { useState } from 'react'
import { PageHeader } from '@/components/ui/dashboard-shell'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useTheme } from '@/components/theme/theme-provider'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StatsCard } from '@/components/ui/stats-card'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { 
  Palette, 
  Monitor, 
  Moon, 
  Sparkles, 
  Layers, 
  Zap,
  Package,
  TrendingUp,
  Users,
  DollarSign,
  Check,
  Star,
  Download,
  Eye
} from 'lucide-react'
import { cn } from '@/lib/utils'

const themeIcons = {
  default: Monitor,
  dark: Moon,
  modern: Sparkles,
  minimal: Layers,
  glassmorphism: Layers,
  neon: Zap
}

export default function ThemesPage() {
  const { theme: currentTheme, setTheme, themes } = useTheme()
  const [previewTheme, setPreviewTheme] = useState(currentTheme)

  const sampleStats = [
    {
      title: "Total Penjualan",
      value: "Rp 15,231,000",
      change: { value: 12.5, type: "increase" as const, period: "bulan lalu" },
      icon: DollarSign,
      variant: "success" as const
    },
    {
      title: "Produk Aktif", 
      value: 1247,
      change: { value: 8.2, type: "increase" as const, period: "minggu lalu" },
      icon: Package,
      variant: "info" as const
    },
    {
      title: "Pelanggan",
      value: 892,
      change: { value: 3.1, type: "decrease" as const, period: "bulan lalu" },
      icon: Users,
      variant: "warning" as const
    },
    {
      title: "Growth Rate",
      value: "23.5%",
      change: { value: 15.3, type: "increase" as const, period: "kemarin" },
      icon: TrendingUp,
      variant: "default" as const
    }
  ]

  const handleApplyTheme = (themeId: string) => {
    setTheme(themeId as any)
    setPreviewTheme(themeId as any)
  }

  return (
    <>
      <PageHeader
        title="Dashboard Themes"
        description="Pilih dan kustomisasi tampilan dashboard Anda"
        actions={
          <div className="flex items-center space-x-2">
            <Badge variant="secondary" className="hidden md:flex">
              <Star className="w-3 h-3 mr-1" />
              6 Themes Available
            </Badge>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export Settings
            </Button>
          </div>
        }
      />

      <div className="space-y-8">
        {/* Theme Gallery */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Available Themes</h2>
            <p className="text-muted-foreground">
              Pilih theme yang sesuai dengan preferensi Anda. Semua theme gratis dan dapat digunakan tanpa batasan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes.map((themeOption) => {
              const Icon = themeIcons[themeOption.id] || Monitor
              const isActive = currentTheme === themeOption.id
              const isPopular = themeOption.id === 'modern' || themeOption.id === 'glassmorphism'
              
              return (
                <Card
                  key={themeOption.id}
                  className={cn(
                    "card-professional group cursor-pointer transition-all duration-300 hover:scale-[1.02]",
                    isActive && "ring-2 ring-primary shadow-lg shadow-primary/20"
                  )}
                  onClick={() => handleApplyTheme(themeOption.id)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className={cn(
                        "p-3 rounded-xl",
                        themeOption.preview
                      )}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex flex-col items-end space-y-1">
                        {isActive && (
                          <Badge variant="default" className="bg-primary text-primary-foreground">
                            <Check className="w-3 h-3 mr-1" />
                            Active
                          </Badge>
                        )}
                        {isPopular && !isActive && (
                          <Badge variant="secondary">
                            <Star className="w-3 h-3 mr-1" />
                            Popular
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Theme Preview */}
                    <div className={cn(
                      "h-24 rounded-lg border-2 border-border relative overflow-hidden mb-3",
                      themeOption.preview
                    )}>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="flex space-x-1">
                          <div className="h-2 bg-white/40 rounded flex-1"></div>
                          <div className="h-2 bg-white/60 rounded w-8"></div>
                          <div className="h-2 bg-white/30 rounded w-6"></div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {themeOption.name}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {themeOption.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Eye className="w-4 h-4 mr-1" />
                        Preview
                      </div>
                      {!isActive && (
                        <Button
                          size="sm" 
                          variant="ghost"
                          className="group-hover:text-primary transition-colors"
                        >
                          Apply Theme
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Theme Preview */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Live Preview</h2>
            <p className="text-muted-foreground">
              Preview bagaimana theme yang dipilih akan terlihat di dashboard Anda
            </p>
          </div>

          {/* Sample Dashboard Components */}
          <div className="space-y-6 p-6 rounded-xl border-2 border-dashed border-border bg-muted/20">
            {/* Stats Cards Preview */}
            <div>
              <h3 className="font-medium mb-3">Statistics Cards</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sampleStats.map((stat, index) => (
                  <StatsCard
                    key={index}
                    title={stat.title}
                    value={stat.value}
                    change={stat.change}
                    icon={stat.icon}
                    variant={stat.variant}
                  />
                ))}
              </div>
            </div>

            {/* Cards Preview */}
            <div>
              <h3 className="font-medium mb-3">Cards & Components</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="card-professional">
                  <CardHeader>
                    <CardTitle>Sample Card</CardTitle>
                    <CardDescription>
                      This is how cards will look with the selected theme
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <EnhancedButton className="w-full">
                        Primary Button
                      </EnhancedButton>
                      <Button variant="outline" className="w-full">
                        Secondary Button
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-professional">
                  <CardHeader>
                    <CardTitle>Navigation Preview</CardTitle>
                    <CardDescription>
                      Sample navigation items and badges
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="nav-item nav-item-active">
                        <Package className="w-4 h-4" />
                        <span>Active Menu</span>
                        <Badge variant="secondary" className="ml-auto">23</Badge>
                      </div>
                      <div className="nav-item">
                        <Users className="w-4 h-4" />
                        <span>Regular Menu</span>
                      </div>
                      <div className="nav-item">
                        <TrendingUp className="w-4 h-4" />
                        <span>Another Item</span>
                        <Badge variant="outline" className="ml-auto">New</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Theme Information */}
        <section>
          <Card className="card-professional">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="w-5 h-5 mr-2" />
                Current Theme: {themes.find(t => t.id === currentTheme)?.name}
              </CardTitle>
              <CardDescription>
                Theme preferences are automatically saved and will persist across sessions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>✓ Responsive design</li>
                    <li>✓ Dark/Light mode support</li>
                    <li>✓ Professional color schemes</li>
                    <li>✓ Modern animations</li>
                    <li>✓ Glassmorphism effects</li>
                    <li>✓ Custom gradient backgrounds</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Coming Soon</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>🔄 Custom color picker</li>
                    <li>🔄 Font customization</li>
                    <li>🔄 Layout variations</li>
                    <li>🔄 Theme export/import</li>
                    <li>🔄 Company branding</li>
                    <li>🔄 Advanced animations</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </>
  )
}