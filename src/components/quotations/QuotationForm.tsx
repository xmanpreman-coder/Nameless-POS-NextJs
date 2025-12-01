'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'

// Quotation schema
const quotationDetailSchema = z.object({
    productId: z.number().min(1, 'Product required'),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
    unitPrice: z.number().min(0, 'Price cannot be negative'),
})

const quotationSchema = z.object({
    date: z.string().min(1, 'Date required'),
    customerId: z.number().optional(),
    customerName: z.string().min(1, 'Customer name required'),
    status: z.enum(['Sent', 'Accepted', 'Rejected']),
    taxPercentage: z.number().min(0).max(100),
    discountPercentage: z.number().min(0).max(100),
    shippingAmount: z.number().min(0),
    note: z.string().optional(),
    quotationDetails: z.array(quotationDetailSchema).min(1, 'At least one product required'),
})

type QuotationFormData = z.infer<typeof quotationSchema>

interface Customer {
    id: number
    customerName: string
    customerEmail?: string
}

interface Product {
    id: number
    productName: string
    productCode?: string
    productPrice: number
}

interface QuotationFormProps {
    initialData?: any
    onSuccess?: () => void
    onCancel?: () => void
}

export default function QuotationForm({ initialData, onSuccess, onCancel }: QuotationFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [customers, setCustomers] = useState<Customer[]>([])
    const [products, setProducts] = useState<Product[]>([])

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<QuotationFormData>({
        resolver: zodResolver(quotationSchema),
        defaultValues: initialData || {
            date: new Date().toISOString().split('T')[0],
            customerId: 0,
            customerName: '',
            status: 'Sent',
            taxPercentage: 0,
            discountPercentage: 0,
            shippingAmount: 0,
            quotationDetails: [{ productId: 0, quantity: 1, unitPrice: 0 }],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'quotationDetails',
    })

    const watchDetails = watch('quotationDetails')
    const watchTax = watch('taxPercentage')
    const watchDiscount = watch('discountPercentage')
    const watchShipping = watch('shippingAmount')

    // Fetch customers and products
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [customersRes, productsRes] = await Promise.all([
                    fetch('/api/customers'),
                    fetch('/api/products'),
                ])
                const customersData = await customersRes.json()
                const productsData = await productsRes.json()

                if (customersData.success) setCustomers(customersData.data)
                if (productsData.success) setProducts(productsData.data)
            } catch (error) {
                console.error('Failed to fetch data:', error)
            }
        }
        fetchData()
    }, [])

    // Calculate totals
    const subtotal = watchDetails.reduce((sum, item) => {
        return sum + (item.quantity || 0) * (item.unitPrice || 0)
    }, 0)

    const taxAmount = (subtotal * (watchTax || 0)) / 100
    const discountAmount = (subtotal * (watchDiscount || 0)) / 100
    const grandTotal = subtotal + taxAmount - discountAmount + (watchShipping || 0)

    // Handle product selection
    const handleProductChange = (index: number, productId: number) => {
        const product = products.find((p) => p.id === productId)
        if (product) {
            setValue(`quotationDetails.${index}.unitPrice`, product.productPrice)
        }
    }

    const onSubmit = async (data: QuotationFormData) => {
        setLoading(true)
        try {
            const url = initialData ? `/api/quotations/${initialData.id}` : '/api/quotations'
            const method = initialData ? 'PUT' : 'POST'

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to save quotation')
            }

            if (onSuccess) {
                onSuccess()
            } else {
                router.push('/quotations')
                router.refresh()
            }
        } catch (error) {
            console.error('Error saving quotation:', error)
            alert(error instanceof Error ? error.message : 'Failed to save quotation')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Date *</label>
                    <input
                        type="date"
                        {...register('date')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Customer *</label>
                    <select
                        {...register('customerId', { valueAsNumber: true })}
                        onChange={(e) => {
                            const customer = customers.find((c) => c.id === parseInt(e.target.value))
                            if (customer) setValue('customerName', customer.customerName)
                        }}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="0">Select Customer</option>
                        {customers.map((c) => (
                            <option key={c.id} value={c.id}>{c.customerName}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select
                        {...register('status')}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    >
                        <option value="Sent">Sent</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                </div>
            </div>

            {/* Products */}
            <div className="border rounded-lg p-4 dark:border-gray-700">
                <h3 className="text-lg font-medium mb-4">Products</h3>
                <div className="space-y-4">
                    {fields.map((field, index) => (
                        <div key={field.id} className="flex gap-4 items-end bg-gray-50 dark:bg-gray-800 p-3 rounded">
                            <div className="flex-1">
                                <label className="block text-xs mb-1">Product</label>
                                <select
                                    {...register(`quotationDetails.${index}.productId`, { valueAsNumber: true })}
                                    onChange={(e) => handleProductChange(index, parseInt(e.target.value))}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                >
                                    <option value="0">Select Product</option>
                                    {products.map((p) => (
                                        <option key={p.id} value={p.id}>{p.productName}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="w-24">
                                <label className="block text-xs mb-1">Qty</label>
                                <input
                                    type="number"
                                    {...register(`quotationDetails.${index}.quantity`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                    min="1"
                                />
                            </div>

                            <div className="w-32">
                                <label className="block text-xs mb-1">Price</label>
                                <input
                                    type="number"
                                    {...register(`quotationDetails.${index}.unitPrice`, { valueAsNumber: true })}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                    min="0"
                                />
                            </div>

                            <div className="w-32">
                                <label className="block text-xs mb-1">Total</label>
                                <input
                                    type="text"
                                    value={(watchDetails[index]?.quantity || 0) * (watchDetails[index]?.unitPrice || 0)}
                                    disabled
                                    className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-700"
                                />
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
                    onClick={() => append({ productId: 0, quantity: 1, unitPrice: 0 })}
                    className="mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                    + Add Product
                </button>
            </div>

            {/* Calculations */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Tax (%)</label>
                    <input
                        type="number"
                        {...register('taxPercentage', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        min="0"
                        max="100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Discount (%)</label>
                    <input
                        type="number"
                        {...register('discountPercentage', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        min="0"
                        max="100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium mb-1">Shipping</label>
                    <input
                        type="number"
                        {...register('shippingAmount', { valueAsNumber: true })}
                        className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                        min="0"
                    />
                </div>
            </div>

            {/* Summary */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold">{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span>Tax ({watchTax}%):</span>
                    <span>{taxAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span>Discount ({watchDiscount}%):</span>
                    <span>-{discountAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span>Shipping:</span>
                    <span>{(watchShipping || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Grand Total:</span>
                    <span>{grandTotal.toLocaleString()}</span>
                </div>
            </div>

            {/* Note */}
            <div>
                <label className="block text-sm font-medium mb-1">Note</label>
                <textarea
                    {...register('note')}
                    className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    rows={3}
                />
            </div>

            {/* Actions */}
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
                    {loading ? 'Saving...' : initialData ? 'Update Quotation' : 'Create Quotation'}
                </button>
            </div>
        </form>
    )
}
