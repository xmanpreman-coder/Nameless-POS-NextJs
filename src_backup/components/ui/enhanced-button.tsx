"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

const enhancedButtonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "btn-primary-enhanced",
        destructive: "gradient-danger text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5",
        outline: "border-2 border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground shadow-sm hover:shadow-md",
        secondary: "btn-secondary-enhanced",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        success: "gradient-success text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5",
        warning: "gradient-warning text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5",
        info: "bg-gradient-to-r from-info to-blue-600 text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-md px-4 text-xs",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
        "icon-lg": "h-12 w-12",
      },
      loading: {
        true: "cursor-not-allowed",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      loading: false,
    },
  }
)

export interface EnhancedButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof enhancedButtonVariants> {
  asChild?: boolean
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  tooltip?: string
}

const EnhancedButton = React.forwardRef<HTMLButtonElement, EnhancedButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    asChild = false, 
    loading = false,
    leftIcon,
    rightIcon,
    children,
    disabled,
    tooltip,
    ...props 
  }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const buttonContent = (
      <Comp
        className={cn(enhancedButtonVariants({ variant, size, loading, className }))}
        ref={ref}
        disabled={disabled || loading}
        title={tooltip}
        {...props}
      >
        {loading && (
          <Loader2 className={cn(
            "animate-spin",
            size === "icon" || size === "icon-sm" || size === "icon-lg" ? "w-4 h-4" : "w-4 h-4 mr-2"
          )} />
        )}
        
        {!loading && leftIcon && (
          <span className="mr-2 flex items-center">
            {leftIcon}
          </span>
        )}
        
        {!loading && children}
        
        {!loading && rightIcon && (
          <span className="ml-2 flex items-center">
            {rightIcon}
          </span>
        )}
      </Comp>
    )

    return buttonContent
  }
)
EnhancedButton.displayName = "EnhancedButton"

// Floating Action Button
export interface FABProps extends EnhancedButtonProps {
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
}

export const FloatingActionButton = React.forwardRef<HTMLButtonElement, FABProps>(
  ({ position = "bottom-right", className, ...props }, ref) => {
    const positionStyles = {
      "bottom-right": "fixed bottom-6 right-6",
      "bottom-left": "fixed bottom-6 left-6", 
      "top-right": "fixed top-6 right-6",
      "top-left": "fixed top-6 left-6"
    }

    return (
      <EnhancedButton
        ref={ref}
        size="icon-lg"
        className={cn(
          "rounded-full shadow-xl hover:shadow-2xl z-50 animate-bounce-soft",
          positionStyles[position],
          className
        )}
        {...props}
      />
    )
  }
)
FloatingActionButton.displayName = "FloatingActionButton"

// Button Group
export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical"
  variant?: VariantProps<typeof enhancedButtonVariants>["variant"]
  size?: VariantProps<typeof enhancedButtonVariants>["size"]
  children: React.ReactNode
}

export function ButtonGroup({ 
  orientation = "horizontal", 
  variant,
  size,
  className,
  children,
  ...props 
}: ButtonGroupProps) {
  const orientationStyles = {
    horizontal: "flex-row rounded-lg [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>*:not(:last-child)]:border-r-0",
    vertical: "flex-col rounded-lg [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:not(:last-child)]:border-b-0"
  }

  return (
    <div 
      className={cn(
        "flex shadow-sm",
        orientationStyles[orientation],
        className
      )} 
      {...props}
    >
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === EnhancedButton) {
          return React.cloneElement(child as React.ReactElement<EnhancedButtonProps>, {
            variant: variant || child.props.variant,
            size: size || child.props.size,
          })
        }
        return child
      })}
    </div>
  )
}

export { EnhancedButton, enhancedButtonVariants }