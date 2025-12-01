import { format, parseISO, isValid } from 'date-fns'
import { id } from 'date-fns/locale'

// Format date for display
export const formatDate = (date: Date | string, formatStr = 'dd MMM yyyy'): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(dateObj)) return ''
    return format(dateObj, formatStr, { locale: id })
  } catch (error) {
    console.error('Error formatting date:', error)
    return ''
  }
}

// Format date for API
export const formatDateForAPI = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(dateObj)) return ''
    return format(dateObj, 'yyyy-MM-dd')
  } catch (error) {
    console.error('Error formatting date for API:', error)
    return ''
  }
}

// Format datetime
export const formatDateTime = (date: Date | string): string => {
  return formatDate(date, 'dd MMM yyyy HH:mm')
}

// Get today's date
export const getTodayDate = (): string => {
  return formatDateForAPI(new Date())
}

// Get date range for reports
export const getDateRange = (period: 'today' | 'week' | 'month' | 'year'): {
  startDate: string
  endDate: string
} => {
  const today = new Date()
  const endDate = formatDateForAPI(today)
  
  let startDate: string
  
  switch (period) {
    case 'today':
      startDate = endDate
      break
    case 'week':
      const weekStart = new Date(today)
      weekStart.setDate(today.getDate() - 6)
      startDate = formatDateForAPI(weekStart)
      break
    case 'month':
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
      startDate = formatDateForAPI(monthStart)
      break
    case 'year':
      const yearStart = new Date(today.getFullYear(), 0, 1)
      startDate = formatDateForAPI(yearStart)
      break
    default:
      startDate = endDate
  }
  
  return { startDate, endDate }
}