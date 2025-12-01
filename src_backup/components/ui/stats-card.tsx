"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  change?: {
    value: number
    type: "increase" | "decrease" | "neutral"
    period?: string
  }
  icon?: LucideIcon
  description?: string
  trend?: Array<{ value: number; label?: string }>
  variant?: "default" | "success" | "warning" | "danger" | "info"
  loading?: boolean
}

const variantStyles = {
  default: "from-white to-slate-50 border-border",
  success: "from-green-50 to-emerald-50 border-green-200",
  warning: "from-yellow-50 to-orange-50 border-yellow-200", 
  danger: "from-red-50 to-rose-50 border-red-200",
  info: "from-blue-50 to-indigo-50 border-blue-200"
}

const iconStyles = {
  default: "text-primary bg-primary/10",
  success: "text-green-600 bg-green-100",
  warning: "text-yellow-600 bg-yellow-100",
  danger: "text-red-600 bg-red-100",
  info: "text-blue-600 bg-blue-100"
}

const changeStyles = {
  increase: "text-green-600 bg-green-50",
  decrease: "text-red-600 bg-red-50",
  neutral: "text-gray-600 bg-gray-50"
}

export function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  description,
  trend,
  variant = "default",
  loading = false,
  className,
  ...props
}: StatsCardProps) {
  if (loading) {
    return (
      <div className={cn("card-stat", variantStyles[variant], className)} {...props}>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="w-24 h-4 loading-shimmer rounded"></div>
            <div className="w-10 h-10 loading-shimmer rounded-lg"></div>
          </div>
          <div className="space-y-2">
            <div className="w-32 h-8 loading-shimmer rounded"></div>
            <div className="w-48 h-3 loading-shimmer rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className={cn(
        "card-stat group cursor-pointer",
        variantStyles[variant],
        className
      )} 
      {...props}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-1 flex-1">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            {title}
          </p>
          <div className="flex items-baseline space-x-2">
            <h3 className="text-2xl font-bold text-foreground">
              {typeof value === 'number' ? value.toLocaleString('id-ID') : value}
            </h3>
            {change && (
              <span className={cn(
                "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                changeStyles[change.type]
              )}>
                {change.type === "increase" && "+"}
                {change.value}%
              </span>
            )}
          </div>
        </div>
        
        {Icon && (
          <div className={cn(
            "p-3 rounded-xl transition-colors duration-200 group-hover:scale-110 transform",
            iconStyles[variant]
          )}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {description && (
        <p className="text-sm text-muted-foreground mb-3">
          {description}
        </p>
      )}

      {change?.period && (
        <p className="text-xs text-muted-foreground">
          vs {change.period}
        </p>
      )}

      {/* Mini trend chart */}
      {trend && trend.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border/50">
          <div className="flex items-end justify-between h-8 space-x-1">
            {trend.map((point, index) => {
              const maxValue = Math.max(...trend.map(p => p.value))
              const height = (point.value / maxValue) * 100
              
              return (
                <div
                  key={index}
                  className="flex-1 bg-primary/20 rounded-sm transition-all duration-300 hover:bg-primary/40"
                  style={{ height: `${Math.max(height, 10)}%` }}
                  title={`${point.label || ''}: ${point.value}`}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// Collection of stats cards
interface StatsGridProps extends React.HTMLAttributes<HTMLDivElement> {
  cards: Omit<StatsCardProps, 'className'>[]
  columns?: 1 | 2 | 3 | 4
  loading?: boolean
}

export function StatsGrid({ 
  cards, 
  columns = 4, 
  loading = false, 
  className, 
  ...props 
}: StatsGridProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
  }

  return (
    <div 
      className={cn(
        "grid gap-6",
        gridCols[columns],
        className
      )} 
      {...props}
    >
      {cards.map((card, index) => (
        <StatsCard
          key={index}
          {...card}
          loading={loading}
        />
      ))}
    </div>
  )
}