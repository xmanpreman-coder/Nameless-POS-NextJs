"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// Loading Spinner
export interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl"
  variant?: "default" | "primary" | "secondary"
}

export function LoadingSpinner({ 
  size = "md", 
  variant = "default",
  className,
  ...props 
}: LoadingSpinnerProps) {
  const sizeStyles = {
    sm: "w-4 h-4 border-2",
    md: "w-6 h-6 border-2", 
    lg: "w-8 h-8 border-3",
    xl: "w-12 h-12 border-4"
  }

  const variantStyles = {
    default: "border-muted-foreground border-t-transparent",
    primary: "border-primary/20 border-t-primary",
    secondary: "border-secondary/20 border-t-secondary"
  }

  return (
    <div 
      className={cn(
        "rounded-full animate-spin",
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    />
  )
}

// Loading Skeleton
export interface LoadingSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number
  height?: string | number
  rounded?: boolean
  lines?: number
}

export function LoadingSkeleton({
  width = "100%",
  height = "1rem",
  rounded = false,
  lines = 1,
  className,
  ...props
}: LoadingSkeletonProps) {
  if (lines > 1) {
    return (
      <div className="space-y-2" {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "loading-shimmer",
              rounded ? "rounded-full" : "rounded",
              className
            )}
            style={{
              width: i === lines - 1 ? "75%" : width,
              height
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "loading-shimmer",
        rounded ? "rounded-full" : "rounded",
        className
      )}
      style={{ width, height }}
      {...props}
    />
  )
}

// Loading Card
export function LoadingCard({ className }: { className?: string }) {
  return (
    <div className={cn("card-professional p-6", className)}>
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <LoadingSkeleton width={40} height={40} rounded />
          <div className="space-y-2 flex-1">
            <LoadingSkeleton width="60%" height={16} />
            <LoadingSkeleton width="40%" height={12} />
          </div>
        </div>
        <LoadingSkeleton height={12} lines={3} />
        <div className="flex space-x-2">
          <LoadingSkeleton width={80} height={32} />
          <LoadingSkeleton width={80} height={32} />
        </div>
      </div>
    </div>
  )
}

// Loading Table
export function LoadingTable({ 
  rows = 5, 
  columns = 4,
  className 
}: { 
  rows?: number
  columns?: number
  className?: string 
}) {
  return (
    <div className={cn("table-professional", className)}>
      {/* Header */}
      <div className="table-header p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, i) => (
            <LoadingSkeleton key={i} width="80%" height={16} />
          ))}
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="table-row p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, j) => (
                <LoadingSkeleton key={j} width="90%" height={14} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Loading Page
export function LoadingPage({ title }: { title?: string }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <LoadingSkeleton width="30%" height={32} />
        {title && <LoadingSkeleton width="50%" height={16} />}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card-stat">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <LoadingSkeleton width="60%" height={16} />
                <LoadingSkeleton width={40} height={40} rounded />
              </div>
              <LoadingSkeleton width="40%" height={24} />
              <LoadingSkeleton width="80%" height={12} />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LoadingCard />
        </div>
        <div>
          <LoadingCard />
        </div>
      </div>
    </div>
  )
}

// Loading Dots
export function LoadingDots({ className }: { className?: string }) {
  return (
    <div className={cn("flex space-x-1", className)}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 bg-primary rounded-full animate-bounce"
          style={{ animationDelay: `${i * 0.1}s` }}
        />
      ))}
    </div>
  )
}

// Loading Overlay
export interface LoadingOverlayProps {
  show: boolean
  message?: string
  children?: React.ReactNode
}

export function LoadingOverlay({ show, message = "Loading...", children }: LoadingOverlayProps) {
  if (!show) return <>{children}</>

  return (
    <div className="relative">
      {children}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-40">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" variant="primary" />
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  )
}

// Pulse Loading Animation
export function LoadingPulse({ 
  width = "100%", 
  height = "20px",
  className 
}: { 
  width?: string | number
  height?: string | number
  className?: string 
}) {
  return (
    <div 
      className={cn(
        "bg-gradient-to-r from-slate-200 via-slate-50 to-slate-200 bg-[length:200%_100%] animate-shimmer rounded",
        className
      )}
      style={{ width, height }}
    />
  )
}