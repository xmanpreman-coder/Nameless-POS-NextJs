'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import ExpenseForm from '@/components/expenses/ExpenseForm'

interface Expense {
    id: number
    date: string
    reference: string
    categoryName: string
    amount: number
    details: string
}

const EXPENSE_CATEGORIES = [
    'All',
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

export default function ExpensesPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const page = parseInt(searchParams.get('page') || '1')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''

    const [expenses, setExpenses] = useState<Expense[]>([])
    const [loading, setLoading] = useState(true)
    const [totalPages, setTotalPages] = useState(1)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingExpense, setEditingExpense] = useState<any>(null)
    const [selectedCategory, setSelectedCategory] = useState(category || 'All')
    const [totalAmount, setTotalAmount] = useState(0)

    const fetchExpenses = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams({ page: page.toString() })
            if (search) params.append('search', search)
            if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory)

            const res = await fetch(`/api/expenses?${params}`)
            const data = await res.json()
            if (data.success) {
                setExpenses(data.data)
                setTotalPages(data.pagination.totalPages)

                // Calculate total
                const total = data.data.reduce((sum: number, exp: Expense) => sum + exp.amount, 0)
                setTotalAmount(total)
            }
        } catch (error) {
            console.error('Failed to fetch expenses:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchExpenses()
    }, [page, search, selectedCategory])

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const query = formData.get('search')
        router.push(`/expenses?search=${query}&category=${selectedCategory}`)
    }

    const handleCategoryChange = (cat: string) => {
        setSelectedCategory(cat)
        router.push(`/expenses?category=${cat === 'All' ? '' : cat}&search=${search}`)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this expense?')) return

        try {
            const res = await fetch(`/api/expenses/${id}`, {
                method: 'DELETE',
            })
            if (res.ok) {
                fetchExpenses()
            } else {
                alert('Failed to delete expense')
            }
        } catch (error) {
            console.error('Error deleting expense:', error)
            alert('Error deleting expense')
        }
    }

    const handleEdit = async (id: number) => {
        try {
            const res = await fetch(`/api/expenses/${id}`)
            const data = await res.json()
            if (data.success) {
                setEditingExpense(data.data)
                setIsModalOpen(true)
            }
        } catch (error) {
            console.error('Error fetching expense details:', error)
        }
    }

    const handleAdd = () => {
        setEditingExpense(null)
        setIsModalOpen(true)
    }

    const handleSuccess = () => {
        setIsModalOpen(false)
        fetchExpenses()
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Expenses</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                        Total: <span className="font-semibold">{totalAmount.toLocaleString()}</span>
                    </p>
                </div>
                <button
                    onClick={handleAdd}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Add Expense
                </button>
            </div>

            {/* Filters */}
            <div className="mb-6 space-y-4">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        name="search"
                        defaultValue={search}
                        placeholder="Search by reference or details..."
                        className="flex-1 p-2 border rounded dark:bg-gray-800 dark:border-gray-700"
                    />
                    <button
                        type="submit"
                        className="bg-gray-100 px-4 py-2 rounded hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
                    >
                        Search
                    </button>
                </form>

                {/* Category Filter */}
                <div className="flex gap-2 flex-wrap">
                    {EXPENSE_CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => handleCategoryChange(cat)}
                            className={`px-3 py-1 rounded text-sm ${selectedCategory === cat
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                                }`}
                        >
                            {cat}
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
                            <th className="p-4 text-left">Category</th>
                            <th className="p-4 text-right">Amount</th>
                            <th className="p-4 text-left">Details</th>
                            <th className="p-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center">Loading...</td>
                            </tr>
                        ) : expenses.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-4 text-center text-gray-500">No expenses found</td>
                            </tr>
                        ) : (
                            expenses.map((expense) => (
                                <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <td className="p-4" suppressHydrationWarning>{new Date(expense.date).toLocaleDateString()}</td>
                                    <td className="p-4 font-medium">{expense.reference}</td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                                            {expense.categoryName}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right font-semibold">{expense.amount.toLocaleString()}</td>
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">
                                        {expense.details}
                                    </td>
                                    <td className="p-4 text-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(expense.id)}
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(expense.id)}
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
                    onClick={() => router.push(`/expenses?page=${page - 1}&search=${search}&category=${selectedCategory}`)}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                >
                    Previous
                </button>
                <span className="px-3 py-1">
                    Page {page} of {totalPages}
                </span>
                <button
                    disabled={page >= totalPages}
                    onClick={() => router.push(`/expenses?page=${page + 1}&search=${search}&category=${selectedCategory}`)}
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
                                <h2 className="text-xl font-bold">
                                    {editingExpense ? 'Edit Expense' : 'Add Expense'}
                                </h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <ExpenseForm
                                initialData={editingExpense}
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
