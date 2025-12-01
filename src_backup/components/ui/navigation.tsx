"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  Home, 
  ShoppingCart, 
  Package, 
  Users, 
  TruckIcon as Truck, 
  Receipt, 
  FileBarChart, 
  Settings,
  ChevronRight,
  Menu,
  X,
  Palette
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavigationItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  description?: string
  badge?: string | number
}

const navigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
    description: "Overview dan statistik"
  },
  {
    title: "Point of Sale",
    href: "/pos",
    icon: ShoppingCart,
    description: "Kasir dan transaksi"
  },
  {
    title: "Produk",
    href: "/products",
    icon: Package,
    description: "Kelola inventori"
  },
  {
    title: "Pelanggan",
    href: "/customers",
    icon: Users,
    description: "Database pelanggan"
  },
  {
    title: "Supplier",
    href: "/suppliers",
    icon: Truck,
    description: "Manajemen supplier"
  },
  {
    title: "Penjualan",
    href: "/sales",
    icon: Receipt,
    description: "Riwayat penjualan"
  },
  {
    title: "Pembelian",
    href: "/purchases",
    icon: Package,
    description: "Riwayat pembelian"
  },
  {
    title: "Laporan",
    href: "/reports",
    icon: FileBarChart,
    description: "Analisis dan laporan"
  },
  {
    title: "Themes",
    href: "/themes",
    icon: Palette,
    description: "Customize tampilan"
  },
  {
    title: "Materio Demo",
    href: "/materio",
    icon: Settings,
    description: "Material-UI showcase"
  },
  {
    title: "Pengaturan",
    href: "/settings",
    icon: Settings,
    description: "Konfigurasi sistem"
  }
]

interface NavigationProps extends React.HTMLAttributes<HTMLElement> {
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

export function Navigation({ 
  collapsed = false, 
  onCollapsedChange,
  className,
  ...props 
}: NavigationProps) {
  const pathname = usePathname()

  return (
    <nav className={cn("flex flex-col h-full", className)} {...props}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className={cn(
          "flex items-center gap-3 transition-all duration-300",
          collapsed && "justify-center"
        )}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="space-y-0.5">
              <h2 className="text-lg font-semibold tracking-tight">
                Nameless POS
              </h2>
              <p className="text-xs text-muted-foreground">
                Professional Edition
              </p>
            </div>
          )}
        </div>
        
        {onCollapsedChange && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onCollapsedChange(!collapsed)}
            className={cn(
              "h-8 w-8 transition-all duration-300",
              collapsed && "rotate-180"
            )}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation Items */}
      <div className="flex-1 px-3 py-4 space-y-2 overflow-y-auto scrollbar-hide">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "nav-item group relative",
                  isActive && "nav-item-active",
                  collapsed ? "justify-center px-3" : "px-4"
                )}
              >
                <Icon className={cn(
                  "h-5 w-5 flex-shrink-0 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary"
                )} />
                
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate">
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {item.description}
                      </p>
                    )}
                  </div>
                )}

                {/* Tooltip for collapsed state */}
                {collapsed && (
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-popover text-popover-foreground rounded-lg shadow-lg border border-border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap">
                    <div className="font-medium">{item.title}</div>
                    {item.description && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {item.description}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Link>
          )
        })}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        {!collapsed ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-medium text-primary">A</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">Admin User</div>
                <div className="text-xs text-muted-foreground">Super Admin</div>
              </div>
            </div>
            
            <div className="text-xs text-center text-muted-foreground">
              Version 2.0.0 Professional
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium text-primary">A</span>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

// Mobile Navigation Component
export function MobileNavigation() {
  const [isOpen, setIsOpen] = React.useState(false)
  const pathname = usePathname()

  React.useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(true)}
        className="md:hidden"
      >
        <Menu className="h-6 w-6" />
      </Button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          
          <div className="fixed inset-y-0 left-0 w-72 bg-white border-r border-border shadow-xl slide-in-left">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Nameless POS</h2>
                  <p className="text-xs text-muted-foreground">Mobile</p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <Navigation className="flex-1" />
          </div>
        </div>
      )}
    </>
  )
}