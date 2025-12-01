'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { currencySchema, type CurrencyFormData } from '@/lib/validations'
import { useRouter } from 'next/navigation'

interface CurrencyFormProps {
    initialData?: any
    onSuccess?: () => void
    onCancel?: () => void
}

export default function CurrencyForm({ initialData, onSuccess, onCancel }: CurrencyFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CurrencyFormData>({
        resolver: zodResolver(currencySchema),
        defaultValues: initialData || {
            name: '',
            code: '',
            symbol: '',
            position: 'before',
        },
    })

    const onSubmit = async (data: CurrencyFormData) => {
        setLoading(true)
        try {
            const url = initialData ? `/api/currencies/${initialData.id}` : '/api/currencies'
            const method = initialData ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to save currency')
            }

            if (onSuccess) {
                onSuccess()
            } else {
                router.push('/currencies')
                router.refresh()
            }
        } catch (error) {
            console.error('Error saving currency:', error)
            alert(error instanceof Error ? error.message : 'Failed to save currency')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Currency Name *</label>
                    <input
                        {...register('name')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        placeholder="US Dollar"
                    />
                    {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Code * (3 letters)</label>
                    <input
                        {...register('code')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700 uppercase"
                        placeholder="USD"
                        maxLength={3}
                    />
                    {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Symbol *</label>
                    <input
                        {...register('symbol')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        placeholder="$"
                    />
                    {errors.symbol && <p className="text-red-500 text-sm mt-1">{errors.symbol.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Symbol Position</label>
                    <select
                        {...register('position')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="before">Before ($100)</option>
                        <option value="after">After (100$)</option>
                    </select>
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded dark:text-gray-400 dark:hover:bg-gray-800"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Saving...' : initialData ? 'Update Currency' : 'Create Currency'}
                </button>
            </div>
        </form>
    )
}
