"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { X } from "lucide-react";

// Schema validation
const productFormSchema = z.object({
    productName: z.string().min(1, "Product name is required"),
    productCode: z.string().optional(),
    productBarcode: z.string().optional(),
    categoryId: z.string().min(1, "Category is required"),
    productPrice: z.number().min(0),
    productCost: z.number().min(0),
    productQuantity: z.number().min(0),
    productStockAlert: z.number().min(0),
    productUnit: z.string(),
    productTaxType: z.string(),
    productTaxAmount: z.number(),
    productNote: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
    initialData?: any;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ProductForm({ initialData, onClose, onSuccess }: ProductFormProps) {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState<string[]>(initialData?.productImages ? JSON.parse(initialData.productImages) : []);
    const [uploading, setUploading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
    } = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: initialData
            ? {
                ...initialData,
                categoryId: initialData.categoryId.toString(),
            }
            : {
                productPrice: 0,
                productCost: 0,
                productQuantity: 0,
                productStockAlert: 5,
                productUnit: "pcs",
                productTaxType: "exclusive",
                productTaxAmount: 0,
            },
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/categories");
            const data = await res.json();
            setCategories(data.data || []);
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("file", e.target.files[0]);

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });
            const data = await res.json();
            if (data.success) {
                setImages([...images, data.url]);
            }
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const generateBarcode = () => {
        // Generate a random 13-digit number (EAN-13 like)
        const timestamp = Date.now().toString().slice(-10);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
        setValue("productBarcode", `${timestamp}${random}`);
    };

    const onSubmit = async (data: ProductFormValues) => {
        setLoading(true);
        try {
            const payload = {
                ...data,
                categoryId: parseInt(data.categoryId),
                productImages: JSON.stringify(images),
                productImage: images[0] || null, // Main image
            };

            const url = initialData
                ? `/api/products/${initialData.id}`
                : "/api/products";

            const method = initialData ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error("Failed to save product");

            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to save product");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white p-6 dark:bg-gray-900">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">
                        {initialData ? "Edit Product" : "Add New Product"}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* General Info */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">General Information</h3>

                            <div>
                                <label className="mb-1 block text-sm font-medium">Product Name *</label>
                                <input
                                    {...register("productName")}
                                    className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    placeholder="e.g. Wireless Mouse"
                                />
                                {errors.productName && (
                                    <p className="text-sm text-red-500">{errors.productName.message}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Category *</label>
                                    <select
                                        {...register("categoryId")}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.categoryName}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.categoryId && (
                                        <p className="text-sm text-red-500">{errors.categoryId.message}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Unit</label>
                                    <select
                                        {...register("productUnit")}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    >
                                        <option value="pcs">Pcs</option>
                                        <option value="kg">Kg</option>
                                        <option value="box">Box</option>
                                        <option value="pack">Pack</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Code (Auto)</label>
                                    <input
                                        {...register("productCode")}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                        placeholder="Leave empty to auto-generate"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Barcode</label>
                                    <div className="flex gap-2">
                                        <input
                                            {...register("productBarcode")}
                                            className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                            placeholder="Scan or type barcode"
                                        />
                                        <button
                                            type="button"
                                            onClick={generateBarcode}
                                            className="rounded-lg bg-gray-200 px-3 py-2 text-sm hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
                                        >
                                            Gen
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pricing & Inventory */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Pricing & Inventory</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Cost Price</label>
                                    <input
                                        type="number"
                                        {...register("productCost", { valueAsNumber: true })}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Selling Price</label>
                                    <input
                                        type="number"
                                        {...register("productPrice", { valueAsNumber: true })}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Quantity</label>
                                    <input
                                        type="number"
                                        {...register("productQuantity", { valueAsNumber: true })}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Alert Quantity</label>
                                    <input
                                        type="number"
                                        {...register("productStockAlert", { valueAsNumber: true })}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Tax Type</label>
                                    <select
                                        {...register("productTaxType")}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    >
                                        <option value="exclusive">Exclusive</option>
                                        <option value="inclusive">Inclusive</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium">Tax Amount (%)</label>
                                    <input
                                        type="number"
                                        {...register("productTaxAmount", { valueAsNumber: true })}
                                        className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Images */}
                    <div className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Product Images</h3>

                        <div className="flex items-center gap-4">
                            <div className="relative h-24 w-24 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-gray-300 hover:border-brand-500 dark:border-gray-600">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={uploading}
                                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                                />
                                <div className="flex h-full w-full items-center justify-center text-gray-500">
                                    {uploading ? "..." : "+"}
                                </div>
                            </div>

                            <div className="flex gap-4 overflow-x-auto">
                                {images.map((img, index) => (
                                    <div key={index} className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                                        <img src={img} alt={`Product ${index}`} className="h-full w-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 border-t border-gray-200 pt-6 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Product"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
