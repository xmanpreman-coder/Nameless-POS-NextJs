'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import AdjustmentForm from '@/components/adjustments/AdjustmentForm'

interface Adjustment {
    id: number
    date: string
    reference: string
    type: string
    quantity: number
    notes: string
    product: {
        productName: string
        productCode: string
    }
}

export default function AdjustmentsPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const page = parseInt(searchParams.get('page') || '1')
    const search = searchParams.get('search') || ''

    const [adjustments, setAdjustments] = useState<Adjustment[]>([])
    const [loading, setLoading] = useState(true)
    const [totalPages, setTotalPages] = useState(1)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchAdjustments = async () => {
        setLoading(true)
        try {
            const res = await fetch(`/api/adjustments?page=${page}&search=${search}`)
            const data = await res.json()
            if (data.success) {
                setAdjustments(data.data)
                setTotalPages(data.pagination.totalPages)
            }
        } catch (error) {
            console.error('Failed to fetch adjustments:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAdjustments()
    }, [page, search])

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get('search')
        router.push(`/adjustments?search=${query}`)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this adjustment? This will revert the stock change.')) return

        try {
            const res = await fetch(`/api/adjustments/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                fetchAdjustments()
            } else {
                alert('Failed to delete adjustment')
            }
        } catch (error) {
            console.error('Error deleting adjustment:', error)
            alert('Error deleting adjustment')
        }
    }

    const handleSuccess = () => {
        setIsModalOpen(false)
        fetchAdjustments()
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Stock Adjustments</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    New Adjustment
                </button>
            </div>

            <div className="mb-6">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        name="search"
                        defaultValue={search}
                        placeholder="Search by reference or product..."
                        className="flex-1 p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    <button
                        type="submit"
                        className="bg-gray-100 px-4 py-2 rounded hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                    >
                        Search
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                            <th className="p-4 text-left">Date</th>
                            <th className="p-4 text-left">Reference</th>
                            <th className="p-4 text-left">Product</th>
                            <th className="p-4 text-left">Type</th>
                            <th className="p-4 text-right">Quantity</th>
                            <th className="p-4 text-left">Notes</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="p-4 text-center">Loading...</td>
                            </tr>
                        ) : adjustments.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="p-4 text-center text-gray-500">No adjustments found</td>
                            </tr>
                        ) : (
                            adjustments.map((adj) => (
                                <tr key={adj.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4" suppressHydrationWarning>{new Date(adj.date).toLocaleDateString()}</td>
                                    <td className="p-4 font-medium">{adj.reference}</td>
                                    <td className="p-4">
                                        {adj.product.productName}
                                        <span className="text-gray-500 text-xs block">{adj.product.productCode}</span>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${adj.type === 'Addition' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {adj.type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-mono">
                                        {adj.type === 'Addition' ? '+' : '-'}{Math.abs(adj.quantity)}
                                    </td>
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">{adj.notes}</td>
                                    <td className="p-4 text-center">
                                        <button
                                            onClick={() => handleDelete(adj.id)}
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
                    onClick={() => router.push(`/adjustments?page=${page - 1}&search=${search}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="px-3 py-1">
                    Page {page} of {totalPages}
                </span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => router.push(`/adjustments?page=${page + 1}&search=${search}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">New Stock Adjustment</h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <AdjustmentForm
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
