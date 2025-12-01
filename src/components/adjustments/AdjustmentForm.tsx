'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { adjustmentSchema, type AdjustmentFormData } from '@/lib/validations'
import { useRouter } from 'next/navigation'

interface Product {
    id: number
    productName: string
    productCode?: string
    productQuantity: number
}

interface AdjustmentFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

export default function AdjustmentForm({ onSuccess, onCancel }: AdjustmentFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [products, setProducts] = useState<Product[]>([])

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<AdjustmentFormData>({
        resolver: zodResolver(adjustmentSchema),
        defaultValues: {
            date: new Date().toISOString().split('T')[0],
            adjustedProducts: [{ productId: 0, quantity: 1, type: 'add' }],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'adjustedProducts',
    })

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch('/api/products')
                const data = await res.json()
                if (data.success) {
                    setProducts(data.data)
                }
            } catch (error) {
                console.error('Failed to fetch products:', error)
            }
        }
        fetchProducts()
    }, [])

    const onSubmit = async (data: AdjustmentFormData) => {
        setLoading(true)
        try {
            const res = await fetch('/api/adjustments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to save adjustment')
            }

            if (onSuccess) {
                onSuccess()
            } else {
                router.refresh()
            }
        } catch (error) {
            console.error('Error saving adjustment:', error)
            alert(error instanceof Error ? error.message : 'Failed to save adjustment')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Date</label>
                    <input
                        type="date"
                        {...register('date')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Note (Optional)</label>
                    <input
                        {...register('note')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        placeholder="Reason for adjustment..."
                    />
                </div>
            </div>

            <div className="border rounded-lg p-4 dark:border-gray-700">
                <h3 className="text-lg font-medium mb-4">Products to Adjust</h3>
                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex gap-4 items-end bg-gray-50 dark:bg-gray-800 p-3 rounded">
                            <div className="flex-1">
                                <label className="block text-xs mb-1">Product</label>
                                <select
                                    {...register(`adjustedProducts.${index}.productId`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option value="0">Select Product</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.productName} (Cur: {p.productQuantity})
                                        </option>
                                    ))}
                                </select>
                                {errors.adjustedProducts?.[index]?.productId && (
                                    <p className="text-red-500 text-xs">{errors.adjustedProducts[index]?.productId?.message}</p>
                                )}
                            </div>

                            <div className="w-32">
                                <label className="block text-xs mb-1">Type</label>
                                <select
                                    {...register(`adjustedProducts.${index}.type`)}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option value="add">Add (+)</option>
                                    <option value="sub">Subtract (-)</option>
                                </select>
                            </div>

                            <div className="w-24">
                                <label className="block text-xs mb-1">Quantity</label>
                                <input
                                    type="number"
                                    {...register(`adjustedProducts.${index}.quantity`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                    min="1"
                                />
                                {errors.adjustedProducts?.[index]?.quantity && (
                                    <p className="text-red-500 text-xs">{errors.adjustedProducts[index]?.quantity?.message}</p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded"
                                disabled={fields.length === 1}
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => append({ productId: 0, quantity: 1, type: 'add' })}
                    className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    + Add Product
                </button>
                {errors.adjustedProducts && (
                    <p className="text-red-500 text-sm mt-2">{errors.adjustedProducts.message}</p>
                )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Saving...' : 'Save Adjustment'}
                </button>
            </div>
        </form>
    )
}
