'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import PurchaseReturnForm from '@/components/returns/PurchaseReturnForm'

interface PurchaseReturn {
    id: number
    date: string
    reference: string
    supplierName: string
    totalAmount: number
    status: string
    reason: string
}

export default function PurchaseReturnsPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const page = parseInt(searchParams.get('page') || '1')
    const search = searchParams.get('search') || ''

    const [returns, setReturns] = useState<PurchaseReturn[]>([])
    const [loading, setLoading] = useState(true)
    const [totalPages, setTotalPages] = useState(1)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const fetchReturns = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: page.toString() })
            if (search) params.append('search', search)

            const res = await fetch(`/api/purchase-returns?${params}`)
            const data = await res.json()
            if (data.success) {
                setReturns(data.data)
                setTotalPages(data.pagination.totalPages)
            }
        } catch (error) {
            console.error('Failed to fetch returns:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchReturns()
    }, [page, search])

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get('search')
        router.push(`/purchase-returns?search=${query}`)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure? This will revert stock changes if approved.')) return

        try {
            const res = await fetch(`/api/purchase-returns/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                fetchReturns()
            } else {
                alert('Failed to delete return')
            }
        } catch (error) {
            console.error('Error deleting return:', error)
            alert('Error deleting return')
        }
    }

    const handleSuccess = () => {
        setIsModalOpen(false)
        fetchReturns()
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Purchase Returns</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    New Return
                </button>
            </div>

            <div className="mb-6">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        name="search"
                        defaultValue={search}
                        placeholder="Search by reference or supplier..."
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
                            <th className="p-4 text-left">Supplier</th>
                            <th className="p-4 text-left">Status</th>
                            <th className="p-4 text-right">Amount</th>
                            <th className="p-4 text-left">Reason</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="p-4 text-center">Loading...</td>
                            </tr>
                        ) : returns.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="p-4 text-center text-gray-500">No returns found</td>
                            </tr>
                        ) : (
                            returns.map((ret) => (
                                <tr key={ret.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4" suppressHydrationWarning>{new Date(ret.date).toLocaleDateString()}</td>
                                    <td className="p-4 font-medium">{ret.reference}</td>
                                    <td className="p-4">{ret.supplierName}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${ret.status === 'Approved' ? 'bg-green-100 text-green-800' :
                                                ret.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {ret.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-semibold">{ret.totalAmount.toLocaleString()}</td>
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                                        {ret.reason || '-'}
                                    </td>
                                    <td className="p-4 text-center">
                                        <button
                                            onClick={() => handleDelete(ret.id)}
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

            <div className="mt-4 flex justify-center gap-2">
                <button
                    disabled={page <= 1}
                    onClick={() => router.push(`/purchase-returns?page=${page - 1}&search=${search}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="px-3 py-1">
                    Page {page} of {totalPages}
                </span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => router.push(`/purchase-returns?page=${page + 1}&search=${search}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">New Purchase Return</h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <PurchaseReturnForm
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
