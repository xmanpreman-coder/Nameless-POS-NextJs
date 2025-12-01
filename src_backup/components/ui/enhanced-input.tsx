"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Eye, EyeOff, Search, X } from "lucide-react"

export interface EnhancedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  description?: string
  error?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  clearable?: boolean
  loading?: boolean
  variant?: "default" | "filled" | "outline"
  inputSize?: "sm" | "md" | "lg"
}

const inputVariants = {
  default: "input-professional",
  filled: "bg-muted border-transparent focus:bg-background focus:border-primary",
  outline: "bg-transparent border-2 border-border focus:border-primary"
}

const inputSizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm", 
  lg: "h-12 px-4 text-base"
}

const EnhancedInput = React.forwardRef<HTMLInputElement, EnhancedInputProps>(
  ({
    className,
    type,
    label,
    description,
    error,
    leftIcon,
    rightIcon,
    clearable = false,
    loading = false,
    variant = "default",
    inputSize = "md",
    value,
    onChange,
    ...props
  }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false)
    const [internalValue, setInternalValue] = React.useState(value || "")

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInternalValue(e.target.value)
      onChange?.(e)
    }

    const handleClear = () => {
      const syntheticEvent = {
        target: { value: "" }
      } as React.ChangeEvent<HTMLInputElement>
      setInternalValue("")
      onChange?.(syntheticEvent)
    }

    const inputType = type === "password" && showPassword ? "text" : type
    const hasValue = Boolean(internalValue)

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-foreground block">
            {label}
          </label>
        )}
        
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
              {loading ? (
                <div className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                leftIcon
              )}
            </div>
          )}

          {/* Input */}
          <input
            type={inputType}
            className={cn(
              "w-full rounded-lg transition-all duration-200 focus:ring-2 focus:ring-primary/20",
              inputVariants[variant],
              inputSizes[inputSize],
              leftIcon && "pl-10",
              (rightIcon || clearable || type === "password") && "pr-10",
              error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
              loading && "opacity-75",
              className
            )}
            ref={ref}
            value={internalValue}
            onChange={handleChange}
            {...props}
          />

          {/* Right Icons */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            {/* Clear Button */}
            {clearable && hasValue && !loading && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Password Toggle */}
            {type === "password" && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors rounded"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            )}

            {/* Right Icon */}
            {rightIcon && (
              <div className="text-muted-foreground">
                {rightIcon}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {description && !error && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}

        {/* Error */}
        {error && (
          <p className="text-xs text-red-600">{error}</p>
        )}
      </div>
    )
  }
)
EnhancedInput.displayName = "EnhancedInput"

// Search Input Component
export interface SearchInputProps extends Omit<EnhancedInputProps, "type" | "leftIcon"> {
  onSearch?: (query: string) => void
  placeholder?: string
  debounceMs?: number
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({
    onSearch,
    placeholder = "Cari...",
    debounceMs = 300,
    onChange,
    ...props
  }, ref) => {
    const [query, setQuery] = React.useState("")
    const timeoutRef = React.useRef<NodeJS.Timeout>()

    const handleChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setQuery(value)
      onChange?.(e)

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        onSearch?.(value)
      }, debounceMs)
    }, [onSearch, onChange, debounceMs])

    React.useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
      }
    }, [])

    return (
      <EnhancedInput
        ref={ref}
        type="search"
        placeholder={placeholder}
        leftIcon={<Search className="w-4 h-4" />}
        clearable
        value={query}
        onChange={handleChange}
        {...props}
      />
    )
  }
)
SearchInput.displayName = "SearchInput"

// Textarea component
export interface EnhancedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  description?: string
  error?: string
  resize?: "none" | "vertical" | "horizontal" | "both"
}

export const EnhancedTextarea = React.forwardRef<HTMLTextAreaElement, EnhancedTextareaProps>(
  ({
    className,
    label,
    description,
    error,
    resize = "vertical",
    ...props
  }, ref) => {
    const resizeStyles = {
      none: "resize-none",
      vertical: "resize-y",
      horizontal: "resize-x", 
      both: "resize"
    }

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-foreground block">
            {label}
          </label>
        )}
        
        <textarea
          className={cn(
            "input-professional min-h-[80px]",
            resizeStyles[resize],
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
            className
          )}
          ref={ref}
          {...props}
        />

        {description && !error && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}

        {error && (
          <p className="text-xs text-red-600">{error}</p>
        )}
      </div>
    )
  }
)
EnhancedTextarea.displayName = "EnhancedTextarea"

export { EnhancedInput }