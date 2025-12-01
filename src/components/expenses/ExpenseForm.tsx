'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { expenseSchema, type ExpenseFormData } from '@/lib/validations'
import { useRouter } from 'next/navigation'

interface ExpenseFormProps {
    initialData?: any
    onSuccess?: () => void
    onCancel?: () => void
}

const EXPENSE_CATEGORIES = [
    'Rent',
    'Utilities',
    'Salaries',
    'Marketing',
    'Office Supplies',
    'Maintenance',
    'Transportation',
    'Insurance',
    'Taxes',
    'Other'
]

export default function ExpenseForm({ initialData, onSuccess, onCancel }: ExpenseFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ExpenseFormData>({
        resolver: zodResolver(expenseSchema),
        defaultValues: initialData
            ? {
                ...initialData,
                date: initialData.date.split('T')[0], // Convert to YYYY-MM-DD
            }
            : {
                date: new Date().toISOString().split('T')[0],
                expenseCategoryId: 0,
                amount: 0,
                details: '',
            },
    })

    const onSubmit = async (data: ExpenseFormData) => {
        setLoading(true)
        try {
            const url = initialData ? `/api/expenses/${initialData.id}` : '/api/expenses'
            const method = initialData ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to save expense')
            }

            if (onSuccess) {
                onSuccess()
            } else {
                router.push('/expenses')
                router.refresh()
            }
        } catch (error) {
            console.error('Error saving expense:', error)
            alert(error instanceof Error ? error.message : 'Failed to save expense')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <input
                        type="date"
                        {...register('date')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <select
                        {...register('expenseCategoryId', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="0">Select Category</option>
                        {EXPENSE_CATEGORIES.map((cat, idx) => (
                            <option key={idx} value={idx + 1}>{cat}</option>
                        ))}
                    </select>
                    {errors.expenseCategoryId && (
                        <p className="text-red-500 text-sm mt-1">{errors.expenseCategoryId.message}</p>
                    )}
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Amount *</label>
                    <input
                        type="number"
                        {...register('amount', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        placeholder="0"
                        min="0"
                        step="0.01"
                    />
                    {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount.message}</p>}
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Details *</label>
                    <textarea
                        {...register('details')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        rows={4}
                        placeholder="Describe the expense..."
                    />
                    {errors.details && <p className="text-red-500 text-sm mt-1">{errors.details.message}</p>}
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
                    {loading ? 'Saving...' : initialData ? 'Update Expense' : 'Create Expense'}
                </button>
            </div>
        </form>
    )
}
