import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'

export interface ApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

export interface UseApiOptions {
  immediate?: boolean
  onSuccess?: (data: any) => void
  onError?: (error: string) => void
}

export function useApi<T = any>(
  url: string,
  options: UseApiOptions = {}
) {
  const { immediate = true, onSuccess, onError } = options
  
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const execute = async (requestOptions?: RequestInit) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
        ...requestOptions,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`)
      }

      if (!result.success) {
        throw new Error(result.error || 'API request failed')
      }

      setState({
        data: result.data,
        loading: false,
        error: null,
      })

      onSuccess?.(result.data)
      return result.data
    } catch (error: any) {
      const errorMessage = error.message || 'An error occurred'
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }))

      onError?.(errorMessage)
      throw error
    }
  }

  const refresh = () => execute()

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [url, immediate])

  return {
    ...state,
    execute,
    refresh,
  }
}

export function useApiMutation<T = any>(
  url: string,
  options: UseApiOptions = {}
) {
  const { onSuccess, onError } = options
  
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const mutate = async (data?: any, requestOptions?: RequestInit) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
        ...requestOptions,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`)
      }

      if (!result.success) {
        throw new Error(result.error || 'API request failed')
      }

      setState({
        data: result.data,
        loading: false,
        error: null,
      })

      onSuccess?.(result.data)
      toast.success(result.message || 'Operation successful')
      return result.data
    } catch (error: any) {
      const errorMessage = error.message || 'An error occurred'
      
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }))

      onError?.(errorMessage)
      toast.error(errorMessage)
      throw error
    }
  }

  return {
    ...state,
    mutate,
  }
}