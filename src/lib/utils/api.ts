// API utility functions
export async function fetchApi<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error || `HTTP error! status: ${response.status}`)
  }

  if (!result.success) {
    throw new Error(result.error || 'API request failed')
  }

  return result.data
}

export async function postApi<T = any>(
  url: string,
  data?: any,
  options: RequestInit = {}
): Promise<T> {
  return fetchApi<T>(url, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
    ...options,
  })
}

export async function putApi<T = any>(
  url: string,
  data?: any,
  options: RequestInit = {}
): Promise<T> {
  return fetchApi<T>(url, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
    ...options,
  })
}

export async function deleteApi<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  return fetchApi<T>(url, {
    method: 'DELETE',
    ...options,
  })
}

// Query string builder
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value))
    }
  })
  
  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

// Error handling
export function handleApiError(error: any): string {
  if (error.message) {
    return error.message
  }
  
  if (typeof error === 'string') {
    return error
  }
  
  return 'An unexpected error occurred'
}