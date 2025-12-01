'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useRouter } from 'next/navigation'

interface Sale {
    id: number
    reference: string
    customerName: string
    saleDetails: {
        id: number
        productId: number
        quantity: number
        unitPrice: number
        product: {
            productName: string
        }
    }[]
}

interface SaleReturnFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

export default function SaleReturnForm({ onSuccess, onCancel }: SaleReturnFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [sales, setSales] = useState<Sale[]>([])
    const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

    const { register, handleSubmit, setValue, watch } = useForm({
        defaultValues: {
            saleId: 0,
            reason: '',
            status: 'Pending',
            returnItems: [] as { productId: number; quantity: number; unitPrice: number }[],
        },
    })

    const watchSaleId = watch('saleId')

    useEffect(() => {
        fetchSales()
    }, [])

    useEffect(() => {
        if (watchSaleId) {
            const sale = sales.find(s => s.id === parseInt(watchSaleId.toString()))
            if (sale) {
                setSelectedSale(sale)
                setValue('returnItems', sale.saleDetails.map(d => ({
                    productId: d.productId,
                    quantity: 0,
                    unitPrice: d.unitPrice,
                    maxQuantity: d.quantity,
                })))
            }
        }
    }, [watchSaleId, sales])

    const fetchSales = async () => {
        try {
            const res = await fetch('/api/sales')
            const data = await res.json()
            if (data.success) {
                setSales(data.data)
            }
        } catch (error) {
            console.error('Failed to fetch sales:', error)
        }
    }

    const onSubmit = async (data: any) => {
        setLoading(true)
        try {
            // Filter only items with quantity > 0
            const returnItems = data.returnItems.filter((item: any) => item.quantity > 0)

            if (returnItems.length === 0) {
                alert('Please select at least one item to return')
                setLoading(false)
                return
            }

            const res = await fetch('/api/sales-returns', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    saleId: data.saleId,
                    reason: data.reason,
                    status: data.status,
                    returnItems,
                }),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to create return')
            }

            if (onSuccess) {
                onSuccess()
            } else {
                router.push('/sales-returns')
                router.refresh()
            }
        } catch (error) {
            console.error('Error creating return:', error)
            alert(error instanceof Error ? error.message : 'Failed to create return')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Select Sale *</label>
                    <select
                        {...register('saleId', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="0">Select a sale...</option>
                        {sales.map(sale => (
                            <option key={sale.id} value={sale.id}>
                                {sale.reference} - {sale.customerName}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                        {...register('status')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                </div>
            </div>

            {selectedSale && (
                <div className="border rounded-lg p-4 dark:border-gray-700">
                    <h3 className="text-lg font-medium mb-4">Return Items</h3>
                    <div className="space-y-3">
                        {selectedSale.saleDetails.map((detail, index) => (
                            <div key={detail.id} className="flex gap-4 items-center bg-gray-50 dark:bg-gray-800 p-3 rounded">
                                <div className="flex-1">
                                    <p className="font-medium">{detail.product.productName}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        Sold: {detail.quantity} @ {detail.unitPrice.toLocaleString()}
                                    </p>
                                </div>
                                <div className="w-32">
                                    <label className="block text-xs mb-1">Return Qty</label>
                                    <input
                                        type="number"
                                        {...register(`returnItems.${index}.quantity`, { valueAsNumber: true })}
                                        className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                        min="0"
                                        max={detail.quantity}
                                    />
                                    <input type="hidden" {...register(`returnItems.${index}.productId`)} value={detail.productId} />
                                    <input type="hidden" {...register(`returnItems.${index}.unitPrice`)} value={detail.unitPrice} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium mb-1">Reason for Return</label>
                <textarea
                    {...register('reason')}
                    className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    rows={3}
                    placeholder="Describe the reason for this return..."
                />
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
                    disabled={loading || !selectedSale}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Creating...' : 'Create Return'}
                </button>
            </div>
        </form>
    )
}
