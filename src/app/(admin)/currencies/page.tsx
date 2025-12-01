'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import CurrencyForm from '@/components/currencies/CurrencyForm'

interface Currency {
    id: number
    name: string
    code: string
    symbol: string
    position: string
}

export default function CurrenciesPage() {
    const router = useRouter()
    const [currencies, setCurrencies] = useState<Currency[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingCurrency, setEditingCurrency] = useState<any>(null)

    const fetchCurrencies = async () => {
        setLoading(true)
        try {
            const res = await fetch('/api/currencies')
            const data = await res.json()
            if (data.success) {
                setCurrencies(data.data)
            }
        } catch (error) {
            console.error('Failed to fetch currencies:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCurrencies()
    }, [])

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this currency?')) return

        try {
            const res = await fetch(`/api/currencies/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                fetchCurrencies()
            } else {
                alert('Failed to delete currency')
            }
        } catch (error) {
            console.error('Error deleting currency:', error)
            alert('Error deleting currency')
        }
    }

    const handleEdit = async (id: number) => {
        try {
            const res = await fetch(`/api/currencies/${id}`)
            const data = await res.json()
            if (data.success) {
                setEditingCurrency(data.data)
                setIsModalOpen(true)
            }
        } catch (error) {
            console.error('Error fetching currency details:', error)
        }
    }

    const handleAdd = () => {
        setEditingCurrency(null)
        setIsModalOpen(true)
    }

    const handleSuccess = () => {
        setIsModalOpen(false)
        fetchCurrencies()
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Currencies</h1>
                <button
                    onClick={handleAdd}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Add Currency
                </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                        <tr>
                            <th className="p-4 text-left">Name</th>
                            <th className="p-4 text-left">Code</th>
                            <th className="p-4 text-left">Symbol</th>
                            <th className="p-4 text-left">Position</th>
                            <th className="p-4 text-left">Example</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center">Loading...</td>
                            </tr>
                        ) : currencies.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center text-gray-500">No currencies found</td>
                            </tr>
                        ) : (
                            currencies.map((currency) => (
                                <tr key={currency.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4 font-medium">{currency.name}</td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs font-mono">
                                            {currency.code}
                                        </span>
                                    </td>
                                    <td className="p-4 font-semibold">{currency.symbol}</td>
                                    <td className="p-4 capitalize">{currency.position}</td>
                                    <td className="p-4 text-gray-600 dark:text-gray-400">
                                        {currency.position === 'before'
                                            ? `${currency.symbol}100`
                                            : `100${currency.symbol}`}
                                    </td>
                                    <td className="p-4 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(currency.id)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(currency.id)}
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

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-2xl">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">
                                    {editingCurrency ? 'Edit Currency' : 'Add Currency'}
                                </h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <CurrencyForm
                                initialData={editingCurrency}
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
