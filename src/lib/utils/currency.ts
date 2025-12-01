// Currency formatting utilities
export const formatCurrency = (amount: number, options?: {
  currency?: string
  position?: 'before' | 'after'
  symbol?: string
}): string => {
  const { currency = 'IDR', position = 'before', symbol = 'Rp' } = options || {}
  
  const formattedNumber = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
  
  return position === 'before' 
    ? `${symbol} ${formattedNumber}`
    : `${formattedNumber} ${symbol}`
}

export const formatCurrencyInput = (value: string): string => {
  // Remove all non-numeric characters except decimal point
  const cleanValue = value.replace(/[^\d.]/g, '')
  
  // Handle decimal point
  const parts = cleanValue.split('.')
  if (parts.length > 2) {
    return parts[0] + '.' + parts.slice(1).join('')
  }
  
  // Limit decimal places to 2
  if (parts[1] && parts[1].length > 2) {
    parts[1] = parts[1].substring(0, 2)
  }
  
  return parts.join('.')
}

export const parseCurrency = (value: string): number => {
  const cleanValue = value.replace(/[^\d.]/g, '')
  const parsed = parseFloat(cleanValue)
  return isNaN(parsed) ? 0 : parsed
}

// Convert currency to cents for database storage
export const toCents = (amount: number): number => {
  return Math.round(amount * 100)
}

// Convert cents from database to currency
export const fromCents = (cents: number): number => {
  return cents / 100
}