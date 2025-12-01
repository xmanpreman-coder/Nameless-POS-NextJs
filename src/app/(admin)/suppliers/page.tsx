"use client";

import { useState, useEffect } from "react";
import { PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";

type Supplier = {
    id: number;
    supplierName: string;
    supplierCode?: string;
    supplierEmail?: string;
    supplierPhone?: string;
    supplierAddress?: string;
    supplierCity?: string;
    supplierCountry?: string;
};

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [formData, setFormData] = useState({
        supplierName: "",
        supplierCode: "",
        supplierEmail: "",
        supplierPhone: "",
        supplierAddress: "",
        supplierCity: "",
        supplierCountry: "",
    });

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const response = await fetch("/api/suppliers");
            const data = await response.json();
            setSuppliers(data.suppliers || []);
        } catch (error) {
            console.error("Failed to fetch suppliers:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = editingSupplier
                ? `/api/suppliers/${editingSupplier.id}`
                : "/api/suppliers";
            const method = editingSupplier ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert(editingSupplier ? "Supplier updated!" : "Supplier created!");
                setShowModal(false);
                setFormData({
                    supplierName: "",
                    supplierCode: "",
                    supplierEmail: "",
                    supplierPhone: "",
                    supplierAddress: "",
                    supplierCity: "",
                    supplierCountry: "",
                });
                setEditingSupplier(null);
                fetchSuppliers();
            } else {
                alert("Failed to save supplier");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An error occurred");
        }
    };

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        setFormData({
            supplierName: supplier.supplierName,
            supplierCode: supplier.supplierCode || "",
            supplierEmail: supplier.supplierEmail || "",
            supplierPhone: supplier.supplierPhone || "",
            supplierAddress: supplier.supplierAddress || "",
            supplierCity: supplier.supplierCity || "",
            supplierCountry: supplier.supplierCountry || "",
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this supplier?")) return;

        try {
            const response = await fetch(`/api/suppliers/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setSuppliers(suppliers.filter((s) => s.id !== id));
                alert("Supplier deleted successfully");
            } else {
                alert("Failed to delete supplier");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred");
        }
    };

    const filteredSuppliers = suppliers.filter((supplier) =>
        supplier.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.supplierCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.supplierEmail?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Suppliers</h1>
                <button
                    onClick={() => {
                        setEditingSupplier(null);
                        setFormData({
                            supplierName: "",
                            supplierCode: "",
                            supplierEmail: "",
                            supplierPhone: "",
                            supplierAddress: "",
                            supplierCity: "",
                            supplierCountry: "",
                        });
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    Add Supplier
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
                            placeholder="Search suppliers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 sm:w-64"
                        />
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="py-8 text-center">Loading suppliers...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
                            <thead>
                                <tr className="bg-gray-100 text-left dark:bg-gray-800">
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Code</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Name</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Email</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Phone</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">City</th>
                                    <th className="border border-gray-200 px-4 py-3 text-center font-semibold dark:border-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSuppliers.map((supplier) => (
                                    <tr
                                        key={supplier.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800"
                                    >
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{supplier.supplierCode || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-3 font-medium dark:border-gray-700">{supplier.supplierName}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-gray-600 dark:border-gray-700 dark:text-gray-400">
                                            {supplier.supplierEmail || "-"}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{supplier.supplierPhone || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{supplier.supplierCity || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-center dark:border-gray-700">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(supplier)}
                                                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                                                    title="Edit"
                                                >
                                                    <PencilIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(supplier.id)}
                                                    className="rounded bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                                    title="Delete"
                                                >
                                                    <TrashBinIcon />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredSuppliers.length === 0 && (
                            <div className="py-8 text-center text-gray-500">No suppliers found</div>
                        )}

                        {/* Pagination Placeholder */}
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing 1 to {filteredSuppliers.length} of {filteredSuppliers.length} entries
                            </div>
                            <div className="flex gap-1">
                                <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800">Previous</button>
                                <button className="rounded border border-brand-500 bg-brand-500 px-3 py-1 text-sm text-white">1</button>
                                <button className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800">Next</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 dark:bg-gray-900">
                        <h2 className="mb-4 text-2xl font-bold">
                            {editingSupplier ? "Edit Supplier" : "Add Supplier"}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="mb-2 block font-semibold">Supplier Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.supplierName}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierName: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block font-semibold">Supplier Code</label>
                                    <input
                                        type="text"
                                        value={formData.supplierCode}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierCode: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block font-semibold">Email</label>
                                    <input
                                        type="email"
                                        value={formData.supplierEmail}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierEmail: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block font-semibold">Phone</label>
                                    <input
                                        type="tel"
                                        value={formData.supplierPhone}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierPhone: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block font-semibold">City</label>
                                    <input
                                        type="text"
                                        value={formData.supplierCity}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierCity: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block font-semibold">Country</label>
                                    <input
                                        type="text"
                                        value={formData.supplierCountry}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierCountry: e.target.value })
                                        }
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="mb-2 block font-semibold">Address</label>
                                    <textarea
                                        value={formData.supplierAddress}
                                        onChange={(e) =>
                                            setFormData({ ...formData, supplierAddress: e.target.value })
                                        }
                                        rows={2}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                                >
                                    {editingSupplier ? "Update" : "Create"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditingSupplier(null);
                                    }}
                                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
