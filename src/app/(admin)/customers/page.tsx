"use client";

import { useState, useEffect } from "react";
import { PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";
import CustomerForm from "@/components/customers/CustomerForm";

type Customer = {
    id: number;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    customerAddress?: string;
};

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await fetch("/api/customers");
            const data = await response.json();
            setCustomers(data.data || []);
        } catch (error) {
            console.error("Failed to fetch customers:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this customer?")) return;

        try {
            const response = await fetch(`/api/customers/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setCustomers(customers.filter((c) => c.id !== id));
                alert("Customer deleted successfully");
            } else {
                const data = await response.json();
                alert(data.error || "Failed to delete customer");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred");
        }
    };

    const handleAdd = () => {
        setEditingCustomer(null);
        setIsModalOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        fetchCustomers();
    };

    const filteredCustomers = customers.filter((customer) =>
        customer.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.customerPhone?.includes(searchTerm)
    );

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Customers</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    Add Customer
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
                            placeholder="Search customers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 sm:w-64"
                        />
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="text-center py-8">Loading customers...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
                            <thead>
                                <tr className="bg-gray-100 text-left dark:bg-gray-800">
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Name</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Email</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Phone</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Address</th>
                                    <th className="border border-gray-200 px-4 py-3 text-center font-semibold dark:border-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800"
                                    >
                                        <td className="border border-gray-200 px-4 py-3 font-medium dark:border-gray-700">{customer.customerName}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-gray-600 dark:border-gray-700 dark:text-gray-400">
                                            {customer.customerEmail || "-"}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{customer.customerPhone || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-400">
                                            {customer.customerAddress || "-"}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-center dark:border-gray-700">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(customer)}
                                                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                                                    title="Edit"
                                                >
                                                    <PencilIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(customer.id)}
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

                        {filteredCustomers.length === 0 && (
                            <div className="py-8 text-center text-gray-500">
                                No customers found
                            </div>
                        )}

                        {/* Pagination Placeholder */}
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing 1 to {filteredCustomers.length} of {filteredCustomers.length} entries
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

            {isModalOpen && (
                <CustomerForm
                    initialData={editingCustomer}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    );
}
