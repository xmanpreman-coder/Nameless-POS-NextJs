'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { purchaseSchema, type PurchaseFormData } from '@/lib/validations'
import { useRouter } from 'next/navigation'

interface Supplier {
    id: number
    supplierName: string
}

interface Product {
    id: number
    productName: string
    productCode?: string
    productCost: number
}

interface PurchaseFormProps {
    initialData?: any
    onSuccess?: () => void
}

export default function PurchaseForm({ initialData, onSuccess }: PurchaseFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [products, setProducts] = useState<Product[]>([])

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<PurchaseFormData>({
        resolver: zodResolver(purchaseSchema),
        defaultValues: initialData
            ? {
                ...initialData,
                date: new Date(initialData.date),
            }
            : {
                date: new Date(),
                status: 'Received',
                taxPercentage: 0,
                discountPercentage: 0,
                shippingAmount: 0,
                paymentMethod: 'Cash',
                purchaseDetails: [{ productId: 0, quantity: 1, unitCost: 0 }],
            },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'purchaseDetails',
    })

    // Watch values for calculations
    const purchaseDetails = watch('purchaseDetails')
    const taxPercentage = watch('taxPercentage') || 0
    const discountPercentage = watch('discountPercentage') || 0
    const shippingAmount = watch('shippingAmount') || 0

    // Fetch Suppliers and Products
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [suppliersRes, productsRes] = await Promise.all([
                    fetch('/api/suppliers'),
                    fetch('/api/products'),
                ])

                const suppliersData = await suppliersRes.json()
                const productsData = await productsRes.json()

                if (suppliersData.success) setSuppliers(suppliersData.data)
                if (productsData.success) setProducts(productsData.data)
            } catch (error) {
                console.error('Failed to fetch data:', error)
            }
        }
        fetchData()
    }, [])

    // Calculate Totals
    const subtotal = purchaseDetails.reduce((acc, item) => {
        return acc + (item.quantity * item.unitCost)
    }, 0)

    const taxAmount = (subtotal * taxPercentage) / 100
    const discountAmount = (subtotal * discountPercentage) / 100
    const grandTotal = subtotal + taxAmount + shippingAmount - discountAmount

    const onSubmit = async (data: PurchaseFormData) => {
        setLoading(true)
        try {
            // Find supplier name
            const selectedSupplier = suppliers.find(s => s.id === Number(data.supplierId))
            if (selectedSupplier) {
                data.supplierName = selectedSupplier.supplierName
            }

            const url = initialData ? `/api/purchases/${initialData.id}` : '/api/purchases'
            const method = initialData ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (!res.ok) throw new Error('Failed to save purchase')

            if (onSuccess) {
                onSuccess()
            } else {
                router.push('/purchases')
                router.refresh()
            }
        } catch (error) {
            console.error('Error saving purchase:', error)
            alert('Failed to save purchase')
        } finally {
            setLoading(false)
        }
    }

    // Handle product selection change to auto-fill cost
    const handleProductChange = (index: number, productId: string) => {
        const product = products.find(p => p.id === Number(productId))
        if (product) {
            setValue(`purchaseDetails.${index}.unitCost`, product.productCost)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Date */}
                <div>
                    <label className="block text-sm font-medium mb-1">Date</label>
                    <input
                        type="date"
                        {...register('date', { valueAsDate: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
                </div>

                {/* Reference */}
                <div>
                    <label className="block text-sm font-medium mb-1">Reference</label>
                    <input
                        {...register('reference')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        placeholder="Auto-generated if empty"
                    />
                </div>

                {/* Supplier */}
                <div>
                    <label className="block text-sm font-medium mb-1">Supplier</label>
                    <select
                        {...register('supplierId', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="">Select Supplier</option>
                        {suppliers.map((s) => (
                            <option key={s.id} value={s.id}>{s.supplierName}</option>
                        ))}
                    </select>
                    {errors.supplierId && <p className="text-red-500 text-sm">{errors.supplierId.message}</p>}
                </div>

                {/* Status */}
                <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                        {...register('status')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="Received">Received</option>
                        <option value="Pending">Pending</option>
                        <option value="Ordered">Ordered</option>
                    </select>
                </div>
            </div>

            {/* Products List */}
            <div className="border rounded-lg p-4 dark:border-gray-700">
                <h3 className="text-lg font-medium mb-4">Products</h3>
                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex gap-4 items-end bg-gray-50 dark:bg-gray-800 p-3 rounded">
                            <div className="flex-1">
                                <label className="block text-xs mb-1">Product</label>
                                <select
                                    {...register(`purchaseDetails.${index}.productId`, {
                                        valueAsNumber: true,
                                        onChange: (e) => handleProductChange(index, e.target.value)
                                    })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option value="0">Select Product</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>{p.productName} ({p.productCode})</option>
                                    ))}
                                </select>
                                {errors.purchaseDetails?.[index]?.productId && (
                                    <p className="text-red-500 text-xs">{errors.purchaseDetails[index]?.productId?.message}</p>
                                )}
                            </div>

                            <div className="w-24">
                                <label className="block text-xs mb-1">Quantity</label>
                                <input
                                    type="number"
                                    {...register(`purchaseDetails.${index}.quantity`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                />
                            </div>

                            <div className="w-32">
                                <label className="block text-xs mb-1">Unit Cost</label>
                                <input
                                    type="number"
                                    {...register(`purchaseDetails.${index}.unitCost`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                />
                            </div>

                            <div className="w-32">
                                <label className="block text-xs mb-1">Subtotal</label>
                                <div className="p-2 bg-gray-100 dark:bg-gray-900 rounded text-right">
                                    {(purchaseDetails[index]?.quantity * purchaseDetails[index]?.unitCost || 0).toLocaleString()}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => append({ productId: 0, quantity: 1, unitCost: 0 })}
                    className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    + Add Product
                </button>
            </div>

            {/* Calculations & Additional Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Order Tax (%)</label>
                        <input
                            type="number"
                            {...register('taxPercentage', { valueAsNumber: true })}
                            className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Discount (%)</label>
                        <input
                            type="number"
                            {...register('discountPercentage', { valueAsNumber: true })}
                            className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Shipping Cost</label>
                        <input
                            type="number"
                            {...register('shippingAmount', { valueAsNumber: true })}
                            className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        />
                    </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                        <span>Subtotal:</span>
                        <span>{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Tax ({taxPercentage}%):</span>
                        <span>{taxAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Discount ({discountPercentage}%):</span>
                        <span>- {discountAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Shipping:</span>
                        <span>{shippingAmount.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                        <span>Grand Total:</span>
                        <span>{grandTotal.toLocaleString()}</span>
                    </div>
                </div>
            </div>

            {/* Payment & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Payment Method</label>
                    <select
                        {...register('paymentMethod')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="Cash">Cash</option>
                        <option value="Card">Card</option>
                        <option value="Transfer">Transfer</option>
                        <option value="Cheque">Cheque</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Notes</label>
                    <textarea
                        {...register('note')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        rows={3}
                    />
                </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? 'Saving...' : 'Save Purchase'}
                </button>
            </div>
        </form>
    )
}
