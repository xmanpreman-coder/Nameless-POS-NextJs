"use client"

import Link from 'next/link'
import { 
  DollarSign,
  Package,
  Users,
  TrendingUp,
  ShoppingCart,
  Receipt,
  FileBarChart,
  Settings,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  TruckIcon as Truck
} from 'lucide-react'
import { PageHeader } from '@/components/ui/dashboard-shell'
import { StatsCard, StatsGrid } from '@/components/ui/stats-card'
import { EnhancedButton, FloatingActionButton, ButtonGroup } from '@/components/ui/enhanced-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

// Sample data - In real app, this would come from API
const statsData = [
  {
    title: "Total Penjualan",
    value: "Rp 15,231,000",
    change: { value: 12.5, type: "increase" as const, period: "bulan lalu" },
    icon: DollarSign,
    variant: "success" as const,
    trend: [
      { value: 400 }, { value: 300 }, { value: 500 }, { value: 280 }, 
      { value: 590 }, { value: 320 }, { value: 600 }
    ]
  },
  {
    title: "Produk Aktif", 
    value: 1247,
    change: { value: 8.2, type: "increase" as const, period: "minggu lalu" },
    icon: Package,
    variant: "info" as const,
    description: "45 produk stok rendah"
  },
  {
    title: "Pelanggan",
    value: 892,
    change: { value: 3.1, type: "decrease" as const, period: "bulan lalu" },
    icon: Users,
    variant: "warning" as const
  },
  {
    title: "Transaksi Hari Ini",
    value: 127,
    change: { value: 15.3, type: "increase" as const, period: "kemarin" },
    icon: TrendingUp,
    variant: "default" as const
  }
]

const quickActions = [
  {
    title: "Buka POS",
    description: "Mulai transaksi penjualan",
    icon: ShoppingCart,
    href: "/pos",
    color: "gradient-primary",
    featured: true
  },
  {
    title: "Kelola Produk",
    description: "Tambah & edit produk",
    icon: Package,
    href: "/products",
    color: "gradient-success"
  },
  {
    title: "Data Pelanggan",
    description: "Manajemen pelanggan",
    icon: Users,
    href: "/customers", 
    color: "bg-purple-500"
  },
  {
    title: "Supplier",
    description: "Kelola supplier",
    icon: Truck,
    href: "/suppliers",
    color: "bg-yellow-500"
  },
  {
    title: "Penjualan",
    description: "Riwayat transaksi",
    icon: Receipt,
    href: "/sales",
    color: "bg-red-500"
  },
  {
    title: "Laporan",
    description: "Analisis bisnis",
    icon: FileBarChart,
    href: "/reports",
    color: "bg-indigo-500"
  }
]

const recentActivities = [
  {
    type: "sale",
    title: "Penjualan #POS-2024-001",
    description: "3 item • Rp 145,000",
    time: "2 menit yang lalu",
    status: "completed"
  },
  {
    type: "product",
    title: "Produk baru ditambahkan",
    description: "Kopi Arabica Premium",
    time: "15 menit yang lalu", 
    status: "success"
  },
  {
    type: "stock",
    title: "Stok rendah",
    description: "Gula Pasir (5 tersisa)",
    time: "1 jam yang lalu",
    status: "warning"
  }
]

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Selamat datang di Nameless POS Professional"
        actions={
          <div className="flex items-center space-x-2">
            <EnhancedButton
              variant="outline"
              leftIcon={<Eye className="w-4 h-4" />}
            >
              Lihat Semua
            </EnhancedButton>
            <EnhancedButton
              variant="default"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Quick Sale
            </EnhancedButton>
          </div>
        }
      />
      
      <div className="space-y-8">
        {/* Stats Overview */}
        <section>
          <StatsGrid cards={statsData} />
        </section>

        {/* Quick Actions */}
        <section>
          <PageHeader
            title="Aksi Cepat"
            description="Navigasi cepat ke fitur utama"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <Link key={action.href} href={action.href}>
                  <Card className={`card-professional group cursor-pointer h-full ${
                    action.featured ? 'ring-2 ring-primary ring-opacity-20' : ''
                  }`}>
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className={`p-3 rounded-xl ${action.color}`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        {action.featured && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            Populer
                          </span>
                        )}
                      </div>
                      <div className="space-y-2">
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                          {action.title}
                        </CardTitle>
                        <CardDescription>
                          {action.description}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-muted-foreground group-hover:text-primary transition-colors">
                        Buka modul
                        <ArrowUpRight className="w-4 h-4 ml-1" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Recent Activities & Quick Stats */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activities */}
          <div className="lg:col-span-2">
            <Card className="card-professional h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Aktivitas Terbaru</CardTitle>
                    <CardDescription>
                      Pantau aktivitas sistem real-time
                    </CardDescription>
                  </div>
                  <EnhancedButton variant="ghost" size="sm">
                    Lihat Semua
                  </EnhancedButton>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      activity.status === 'completed' ? 'bg-green-500' :
                      activity.status === 'success' ? 'bg-blue-500' :
                      activity.status === 'warning' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {activity.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Quick Access */}
          <div>
            <Card className="card-professional h-full">
              <CardHeader>
                <CardTitle>Akses Cepat</CardTitle>
                <CardDescription>
                  Shortcut untuk tugas harian
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Link href="/pos">
                    <EnhancedButton
                      variant="outline"
                      className="justify-start w-full"
                      leftIcon={<ShoppingCart className="w-4 h-4" />}
                    >
                      Mulai Transaksi
                    </EnhancedButton>
                  </Link>
                  <Link href="/products">
                    <EnhancedButton
                      variant="outline"
                      className="justify-start w-full"
                      leftIcon={<Plus className="w-4 h-4" />}
                    >
                      Tambah Produk
                    </EnhancedButton>
                  </Link>
                  <Link href="/reports">
                    <EnhancedButton
                      variant="outline"
                      className="justify-start w-full"
                      leftIcon={<FileBarChart className="w-4 h-4" />}
                    >
                      Lihat Laporan
                    </EnhancedButton>
                  </Link>
                  <Link href="/settings">
                    <EnhancedButton
                      variant="outline"
                      className="justify-start w-full"
                      leftIcon={<Settings className="w-4 h-4" />}
                    >
                      Pengaturan
                    </EnhancedButton>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* System Status */}
        <section>
          <Card className="card-professional">
            <CardHeader>
              <CardTitle>Status Sistem</CardTitle>
              <CardDescription>
                Informasi kesehatan sistem dan performa
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center space-y-2">
                  <div className="text-2xl font-bold text-green-600">99.9%</div>
                  <div className="text-sm text-muted-foreground">Uptime</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-2xl font-bold text-blue-600">1,247</div>
                  <div className="text-sm text-muted-foreground">Total Produk</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-2xl font-bold text-purple-600">45</div>
                  <div className="text-sm text-muted-foreground">Stok Rendah</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton
        position="bottom-right"
        variant="default"
        tooltip="Quick Sale"
        onClick={() => window.location.href = '/pos'}
      >
        <ShoppingCart className="w-6 h-6" />
      </FloatingActionButton>
    </>
  )
}