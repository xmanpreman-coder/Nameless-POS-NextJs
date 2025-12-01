"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { X } from "lucide-react";

// Schema validation
const customerFormSchema = z.object({
    customerName: z.string().min(1, "Customer name is required"),
    customerEmail: z.string().email("Invalid email").optional().or(z.literal("")),
    customerPhone: z.string().optional(),
    customerAddress: z.string().optional(),
    customerCity: z.string().optional(),
    customerCountry: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerFormSchema>;

interface CustomerFormProps {
    initialData?: any;
    onClose: () => void;
    onSuccess: () => void;
}

export default function CustomerForm({ initialData, onClose, onSuccess }: CustomerFormProps) {
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CustomerFormValues>({
        resolver: zodResolver(customerFormSchema),
        defaultValues: initialData || {
            customerName: "",
            customerEmail: "",
            customerPhone: "",
            customerAddress: "",
            customerCity: "",
            customerCountry: "",
        },
    });

    const onSubmit = async (data: CustomerFormValues) => {
        setLoading(true);
        try {
            const url = initialData
                ? `/api/customers/${initialData.id}`
                : "/api/customers";

            const method = initialData ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to save customer");

            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to save customer");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 dark:bg-gray-900">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">
                        {initialData ? "Edit Customer" : "Add New Customer"}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Basic Information</h3>

                        <div>
                            <label className="mb-1 block text-sm font-medium">Customer Name *</label>
                            <input
                                {...register("customerName")}
                                className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                placeholder="e.g. John Doe"
                            />
                            {errors.customerName && (
                                <p className="text-sm text-red-500">{errors.customerName.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium">Email</label>
                                <input
                                    type="email"
                                    {...register("customerEmail")}
                                    className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    placeholder="customer@example.com"
                                />
                                {errors.customerEmail && (
                                    <p className="text-sm text-red-500">{errors.customerEmail.message}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Phone</label>
                                <input
                                    {...register("customerPhone")}
                                    className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    placeholder="+62 812 3456 7890"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Address Info */}
                    <div className="space-y-4 border-t border-gray-200 pt-6 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Address Information</h3>

                        <div>
                            <label className="mb-1 block text-sm font-medium">Address</label>
                            <textarea
                                {...register("customerAddress")}
                                rows={3}
                                className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                placeholder="Street address"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-medium">City</label>
                                <input
                                    {...register("customerCity")}
                                    className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    placeholder="e.g. Jakarta"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Country</label>
                                <input
                                    {...register("customerCountry")}
                                    className="w-full rounded-lg border border-gray-300 p-2.5 dark:border-gray-600 dark:bg-gray-700"
                                    placeholder="e.g. Indonesia"
                                />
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
                            {loading ? "Saving..." : "Save Customer"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
