"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, TrashBinIcon, PlusIcon } from "@/icons";

interface Sale {
    id: number;
    reference: string;
    customerName: string;
    saleDate: string;
    totalAmount: number;
    paymentStatus: string;
    paymentMethod: string;
}

export default function SalesPage() {
    const router = useRouter();
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/sales");
            const data = await res.json();
            if (data.success) {
                setSales(data.sales || []);
            }
        } catch (error) {
            console.error("Failed to fetch sales:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this sale? Stock will be reverted.")) return;

        try {
            const res = await fetch(`/api/sales/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                alert("Sale deleted successfully!");
                fetchSales();
            } else {
                alert("Failed to delete sale");
            }
        } catch (error) {
            console.error("Error deleting sale:", error);
            alert("Error deleting sale");
        }
    };

    const handleViewDetails = async (id: number) => {
        try {
            const res = await fetch(`/api/sales/${id}`);
            const data = await res.json();
            if (data.success) {
                const sale = data.data;
                const details = sale.saleDetails
                    .map((d: any) => `${d.product.productName} x${d.quantity} @ ${d.unitPrice}`)
                    .join("\n");
                alert(
                    `Sale Details:\n\nReference: ${sale.reference}\nCustomer: ${sale.customerName}\nTotal: ${sale.totalAmount}\n\nItems:\n${details}`
                );
            }
        } catch (error) {
            console.error("Error fetching sale details:", error);
        }
    };

    const filteredSales = sales.filter((sale) =>
        sale.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Sales History</h1>
                <button
                    onClick={() => router.push("/pos")}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    New Sale (POS)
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
                        <input
                            type="text"
                            placeholder="Search sales..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 sm:w-64"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
                        <thead>
                            <tr className="bg-gray-100 text-left dark:bg-gray-800">
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Date</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Reference</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Customer</th>
                                <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Total</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Payment</th>
                                <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Status</th>
                                <th className="border border-gray-200 px-4 py-3 text-center font-semibold dark:border-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center">
                                        Loading sales...
                                    </td>
                                </tr>
                            ) : filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-gray-500">
                                        No sales found
                                    </td>
                                </tr>
                            ) : (
                                filteredSales.map((sale) => (
                                    <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700" suppressHydrationWarning>
                                            {new Date(sale.saleDate).toLocaleDateString()}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 font-medium dark:border-gray-700">{sale.reference}</td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{sale.customerName}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-right font-semibold text-brand-500 dark:border-gray-700">
                                            Rp {sale.totalAmount.toLocaleString()}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{sale.paymentMethod}</td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">
                                            <span
                                                className={`rounded px-2 py-1 text-xs font-medium ${sale.paymentStatus === "Paid"
                                                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                                    : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                                    }`}
                                            >
                                                {sale.paymentStatus}
                                            </span>
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-center dark:border-gray-700">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleViewDetails(sale.id)}
                                                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                                                    title="View Details"
                                                >
                                                    <EyeIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(sale.id)}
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

                {/* Pagination Placeholder */}
                <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Showing 1 to {filteredSales.length} of {filteredSales.length} entries
                    </div>
                    <div className="flex gap-1">
                        <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800">Previous</button>
                        <button className="rounded border border-brand-500 bg-brand-500 px-3 py-1 text-sm text-white">1</button>
                        <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
