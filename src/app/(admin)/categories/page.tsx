"use client";

import { useState, useEffect } from "react";
import { PencilIcon, TrashBinIcon, PlusIcon } from "@/icons";

type Category = {
    id: number;
    categoryName: string;
    categoryCode?: string;
    description?: string;
    _count?: { products: number };
};

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({
        categoryName: "",
        categoryCode: "",
        description: "",
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/categories");
            const data = await response.json();
            setCategories(data.categories || []);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = editingCategory
                ? `/api/categories/${editingCategory.id}`
                : "/api/categories";
            const method = editingCategory ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                alert(editingCategory ? "Category updated!" : "Category created!");
                setShowModal(false);
                setFormData({ categoryName: "", categoryCode: "", description: "" });
                setEditingCategory(null);
                fetchCategories();
            } else {
                alert("Failed to save category");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An error occurred");
        }
    };

    const handleEdit = (category: Category) => {
        setEditingCategory(category);
        setFormData({
            categoryName: category.categoryName,
            categoryCode: category.categoryCode || "",
            description: category.description || "",
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this category?")) return;

        try {
            const response = await fetch(`/api/categories/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setCategories(categories.filter((c) => c.id !== id));
                alert("Category deleted successfully");
            } else {
                alert("Failed to delete category");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("An error occurred");
        }
    };

    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-3xl font-bold">Categories</h1>
                <button
                    onClick={() => {
                        setEditingCategory(null);
                        setFormData({ categoryName: "", categoryCode: "", description: "" });
                        setShowModal(true);
                    }}
                    className="flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                >
                    <PlusIcon />
                    Add Category
                </button>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                {loading ? (
                    <div className="py-8 text-center">Loading categories...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700">
                                    <th className="px-4 py-3 text-left">Code</th>
                                    <th className="px-4 py-3 text-left">Name</th>
                                    <th className="px-4 py-3 text-left">Description</th>
                                    <th className="px-4 py-3 text-center">Products</th>
                                    <th className="px-4 py-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((category) => (
                                    <tr
                                        key={category.id}
                                        className="border-b border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                    >
                                        <td className="px-4 py-3">{category.categoryCode || "-"}</td>
                                        <td className="px-4 py-3 font-semibold">{category.categoryName}</td>
                                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                                            {category.description || "-"}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {category._count?.products || 0}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(category)}
                                                    className="rounded p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900"
                                                    title="Edit"
                                                >
                                                    <PencilIcon />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(category.id)}
                                                    className="rounded p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900"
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

                        {categories.length === 0 && (
                            <div className="py-8 text-center text-gray-500">No categories found</div>
                        )}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="w-full max-w-md rounded-lg bg-white p-6 dark:bg-gray-900">
                        <h2 className="mb-4 text-2xl font-bold">
                            {editingCategory ? "Edit Category" : "Add Category"}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="mb-2 block font-semibold">Category Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.categoryName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, categoryName: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="mb-2 block font-semibold">Category Code</label>
                                <input
                                    type="text"
                                    value={formData.categoryCode}
                                    onChange={(e) =>
                                        setFormData({ ...formData, categoryCode: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div className="mb-4">
                                <label className="mb-2 block font-semibold">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    rows={3}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    className="flex-1 rounded-lg bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"
                                >
                                    {editingCategory ? "Update" : "Create"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        setEditingCategory(null);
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
