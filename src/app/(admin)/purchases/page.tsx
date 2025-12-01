"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PurchaseForm from "@/components/purchases/PurchaseForm";
import { PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";

interface Purchase {
    id: number;
    date: string;
    reference: string;
    supplierName: string;
    status: string;
    totalAmount: number;
    paymentStatus: string;
}

export default function PurchasesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search") || "";

    const [purchases, setPurchases] = useState<Purchase[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPurchase, setEditingPurchase] = useState<any>(null);

    const fetchPurchases = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/purchases?page=${page}&search=${search}`);
            const data = await res.json();
            if (data.success) {
                setPurchases(data.data);
                setTotalPages(data.pagination.totalPages);
            }
        } catch (error) {
            console.error("Failed to fetch purchases:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPurchases();
    }, [page, search]);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const query = formData.get("search");
        router.push(`/purchases?search=${query}`);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this purchase? This will revert stock changes if received.")) return;

        try {
            const res = await fetch(`/api/purchases/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                fetchPurchases();
            } else {
                alert("Failed to delete purchase");
            }
        } catch (error) {
            console.error("Error deleting purchase:", error);
            alert("Error deleting purchase");
        }
    };

    const handleEdit = async (id: number) => {
        try {
            const res = await fetch(`/api/purchases/${id}`);
            const data = await res.json();
            if (data.success) {
                setEditingPurchase(data.data);
                setIsModalOpen(true);
            }
        } catch (error) {
            console.error("Error fetching purchase details:", error);
        }
    };

    const handleAdd = () => {
        setEditingPurchase(null);
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        setIsModalOpen(false);
        fetchPurchases();
    };

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Purchases</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    Add Purchase
                </button>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                {/* Table Controls */}
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Show</span>
                        <select className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800">
                            <option>10</option>
                            <option>25</option>
                            <option>50</option>
                            <option>100</option>
                        </select>
                        <span className="text-sm text-gray-600 dark:text-gray-400">entries</span>
                    </div>

                    <div className="relative">
                        <form onSubmit={handleSearch}>
                            <input
                                name="search"
                                defaultValue={search}
                                placeholder="Search purchases..."
                                className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 sm:w-64"
                            />
                        </form>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
                        <thead>
                            <tr className="bg-gray-100 text-left dark:bg-gray-800">
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Date</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Reference</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Supplier</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Status</th>
                                <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Total</th>
                                <th className="border border-gray-200 px-4 py-3 text-center font-semibold dark:border-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center">Loading...</td>
                                </tr>
                            ) : purchases.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">No purchases found</td>
                                </tr>
                            ) : (
                                purchases.map((purchase) => (
                                    <tr key={purchase.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700" suppressHydrationWarning>
                                            {new Date(purchase.date).toLocaleDateString()}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 font-medium dark:border-gray-700">{purchase.reference}</td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{purchase.supplierName}</td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">
                                            <span className={`rounded px-2 py-1 text-xs font-medium ${purchase.status === "Received"
                                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                                : purchase.status === "Pending"
                                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                                    : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                                }`}>
                                                {purchase.status}
                                            </span>
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-right font-semibold text-brand-500 dark:border-gray-700">
                                            Rp {purchase.totalAmount.toLocaleString()}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-center dark:border-gray-700">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(purchase.id)}
                                                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                                                    title="Edit"
                                                >
                                                    <PencilIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(purchase.id)}
                                                    className="rounded bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                                    title="Delete"
                                                >
                                                    <TrashBinIcon />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Showing Page {page} of {totalPages}
                    </div>
                    <div className="flex gap-1">
                        <button
                            disabled={page <= 1}
                            onClick={() => router.push(`/purchases?page=${page - 1}&search=${search}`)}
                            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                        >
                            Previous
                        </button>
                        <button className="rounded border border-brand-500 bg-brand-500 px-3 py-1 text-sm text-white">
                            {page}
                        </button>
                        <button
                            disabled={page >= totalPages}
                            onClick={() => router.push(`/purchases?page=${page + 1}&search=${search}`)}
                            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white dark:bg-gray-900">
                        <div className="p-6">
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-xl font-bold">
                                    {editingPurchase ? "Edit Purchase" : "Add Purchase"}
                                </h2>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            </div>
                            <PurchaseForm
                                initialData={editingPurchase}
                                onSuccess={handleSuccess}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
