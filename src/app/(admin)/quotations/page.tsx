'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import QuotationForm from '@/components/quotations/QuotationForm'

interface Quotation {
    id: number
    date: string
    reference: string
    customerName: string
    status: string
    totalAmount: number
}

export default function QuotationsPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const page = parseInt(searchParams.get('page') || '1')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''

    const [quotations, setQuotations] = useState<Quotation[]>([])
    const [loading, setLoading] = useState(true)
    const [totalPages, setTotalPages] = useState(1)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingQuotation, setEditingQuotation] = useState<any>(null)

    const fetchQuotations = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: page.toString() })
            if (search) params.append('search', search)
            if (status) params.append('status', status)

            const res = await fetch(`/api/quotations?${params}`)
            const data = await res.json()
            if (data.success) {
                setQuotations(data.data)
                setTotalPages(data.pagination.totalPages)
            }
        } catch (error) {
            console.error('Failed to fetch quotations:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchQuotations()
    }, [page, search, status])

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get('search')
        router.push(`/quotations?search=${query}&status=${status}`)
    }

    const handleStatusFilter = (newStatus: string) => {
        router.push(`/quotations?status=${newStatus}&search=${search}`)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this quotation?')) return

        try {
            const res = await fetch(`/api/quotations/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                fetchQuotations()
            } else {
                alert('Failed to delete quotation')
            }
        } catch (error) {
            console.error('Error deleting quotation:', error)
            alert('Error deleting quotation')
        }
    }

    const handleEdit = async (id: number) => {
        try {
            const res = await fetch(`/api/quotations/${id}`)
            const data = await res.json()
            if (data.success) {
                setEditingQuotation(data.data)
                setIsModalOpen(true)
            }
        } catch (error) {
            console.error('Error fetching quotation details:', error)
        }
    }

    const handleConvertToSale = async (id: number) => {
        if (!confirm('Convert this quotation to a sale? This will update inventory.')) return

        try {
            const res = await fetch(`/api/quotations/${id}/convert-to-sale`, {
                method: 'POST',
            })
            const data = await res.json()

            if (res.ok && data.success) {
                alert('Quotation converted to sale successfully!')
                fetchQuotations()
                router.push('/sales')
            } else {
                alert(data.error || 'Failed to convert quotation')
            }
        } catch (error) {
            console.error('Error converting quotation:', error)
            alert('Error converting quotation to sale')
        }
    }

    const handleAdd = () => {
        setEditingQuotation(null)
        setIsModalOpen(true)
    }

    const handleSuccess = () => {
        setIsModalOpen(false)
        fetchQuotations()
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Quotations</h1>
                <button
                    onClick={handleAdd}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    New Quotation
                </button>
            </div>

            {/* Filters */}
            <div className="mb-6 space-y-4">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        name="search"
                        defaultValue={search}
                        placeholder="Search by reference or customer..."
                        className="flex-1 p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    <button
                        type="submit"
                        className="bg-gray-100 px-4 py-2 rounded hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                    >
                        Search
                    </button>
                </form>

                {/* Status Filter */}
                <div className="flex gap-2">
                    {['All', 'Sent', 'Accepted', 'Rejected'].map((s) => (
                        <button
                            key={s}
                            onClick={() => handleStatusFilter(s === 'All' ? '' : s)}
                            className={`px-3 py-1 rounded text-sm ${(s === 'All' && !status) || status === s
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
                                }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                            <th className="p-4 text-left">Date</th>
                            <th className="p-4 text-left">Reference</th>
                            <th className="p-4 text-left">Customer</th>
                            <th className="p-4 text-left">Status</th>
                            <th className="p-4 text-right">Total</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center">Loading...</td>
                            </tr>
                        ) : quotations.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center text-gray-500">No quotations found</td>
                            </tr>
                        ) : (
                            quotations.map((quot) => (
                                <tr key={quot.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4" suppressHydrationWarning>{new Date(quot.date).toLocaleDateString()}</td>
                                    <td className="p-4 font-medium">{quot.reference}</td>
                                    <td className="p-4">{quot.customerName}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${quot.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                                                quot.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-blue-100 text-blue-800'
                                            }`}>
                                            {quot.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-semibold">{quot.totalAmount.toLocaleString()}</td>
                                    <td className="p-4 text-center space-x-2">
                                        {quot.status === 'Sent' && (
                                            <button
                                                onClick={() => handleConvertToSale(quot.id)}
                                                className="text-green-600 hover:text-green-800 text-sm"
                                            >
                                                Convert
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleEdit(quot.id)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(quot.id)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-center gap-2">
                <button
                    disabled={page <= 1}
                    onClick={() => router.push(`/quotations?page=${page - 1}&search=${search}&status=${status}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="px-3 py-1">
                    Page {page} of {totalPages}
                </span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => router.push(`/quotations?page=${page + 1}&search=${search}&status=${status}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">
                                    {editingQuotation ? 'Edit Quotation' : 'New Quotation'}
                                </h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <QuotationForm
                                initialData={editingQuotation}
                                onSuccess={handleSuccess}
                                onCancel={() => setIsModalOpen(false)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
