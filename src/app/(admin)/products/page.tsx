"use client";

import { useState, useEffect } from "react";
import { PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";
import ProductForm from "@/components/products/ProductForm";

type Product = {
    id: number;
    productName: string;
    productPrice: number;
    productCost: number;
    productQuantity: number;
    productStockAlert: number;
    productCode?: string;
    categoryId: number;
    productImages?: string; // JSON string
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch("/api/products");
            const data = await response.json();
            setProducts(data.data || []);
        } catch (error) {
            console.error("Failed to fetch products:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this product?")) return;

        try {
            const response = await fetch(`/api/products/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setProducts(products.filter((p) => p.id !== id));
                alert("Product deleted successfully");
            } else {
                alert("Failed to delete product");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred");
        }
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleSuccess = () => {
        fetchProducts();
    };

    const filteredProducts = products.filter((product) =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.productCode?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Products</h1>
                <button
                    onClick={handleAdd}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    Add Product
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
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded border border-gray-300 px-4 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 sm:w-64"
                        />
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="text-center py-8">Loading products...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-200 dark:border-gray-700">
                            <thead>
                                <tr className="bg-gray-100 text-left dark:bg-gray-800">
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Code</th>
                                    <th className="border border-gray-200 px-4 py-3 font-semibold dark:border-gray-700">Name</th>
                                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Cost</th>
                                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Price</th>
                                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Stock</th>
                                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold dark:border-gray-700">Alert</th>
                                    <th className="border border-gray-200 px-4 py-3 text-center font-semibold dark:border-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800"
                                    >
                                        <td className="border border-gray-200 px-4 py-3 dark:border-gray-700">{product.productCode || "-"}</td>
                                        <td className="border border-gray-200 px-4 py-3 font-medium dark:border-gray-700">{product.productName}</td>
                                        <td className="border border-gray-200 px-4 py-3 text-right dark:border-gray-700">
                                            Rp {product.productCost.toLocaleString()}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-right font-medium text-brand-500 dark:border-gray-700">
                                            Rp {product.productPrice.toLocaleString()}
                                        </td>
                                        <td className={`border border-gray-200 px-4 py-3 text-right dark:border-gray-700 ${product.productQuantity <= product.productStockAlert
                                            ? "text-red-500 font-bold"
                                            : ""
                                            }`}>
                                            {product.productQuantity}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-right text-gray-500 dark:border-gray-700">
                                            {product.productStockAlert}
                                        </td>
                                        <td className="border border-gray-200 px-4 py-3 text-center dark:border-gray-700">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="rounded bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                                                    title="Edit"
                                                >
                                                    <PencilIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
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

                        {filteredProducts.length === 0 && (
                            <div className="py-8 text-center text-gray-500">
                                No products found
                            </div>
                        )}

                        {/* Pagination Placeholder */}
                        <div className="mt-4 flex items-center justify-between">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing 1 to {filteredProducts.length} of {filteredProducts.length} entries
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
                <ProductForm
                    initialData={editingProduct}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    );
}
