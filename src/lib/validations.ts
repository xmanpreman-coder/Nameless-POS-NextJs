import { z } from 'zod';

// Currency Schema
export const currencySchema = z.object({
    name: z.string().min(1, 'Currency name is required'),
    code: z.string().length(3, 'Currency code must be exactly 3 characters'),
    symbol: z.string().min(1, 'Currency symbol is required'),
    position: z.enum(['before', 'after']),
    exchangeRate: z.number().positive().optional(),
});

export type CurrencyFormData = z.infer<typeof currencySchema>;

// Category Schema
export const categorySchema = z.object({
    categoryName: z.string().min(1, 'Category name is required'),
    categoryCode: z.string().optional(),
    description: z.string().optional(),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

// Product Schema
export const productSchema = z.object({
    productName: z.string().min(1, 'Product name is required'),
    productCode: z.string().optional(),
    productBarcode: z.string().optional(),
    productSKU: z.string().optional(),
    productGTIN: z.string().optional(),
    categoryId: z.number().int().positive('Category is required'),
    productQuantity: z.number().int().min(0, 'Quantity must be non-negative'),
    productCost: z.number().int().min(0, 'Cost must be non-negative'),
    productPrice: z.number().int().min(0, 'Price must be non-negative'),
    productStockAlert: z.number().int().min(0, 'Stock alert must be non-negative'),
    productUnit: z.string().default('pcs'),
    productTaxType: z.string().default('exclusive'),
    productTaxAmount: z.number().int().min(0).default(0),
    productImage: z.string().optional(),
    productImages: z.string().optional(),
    productNote: z.string().optional(),
});

export type ProductFormData = z.infer<typeof productSchema>;

// Product Filter Schema
export const productFilterSchema = z.object({
    search: z.string().optional(),
    categoryId: z.number().int().optional(),
    inStock: z.boolean().optional(),
    lowStock: z.boolean().optional(),
    page: z.number().int().positive().default(1),
    limit: z.number().int().positive().default(10),
    sortBy: z.string().default('productName'),
    sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type ProductFilterData = z.infer<typeof productFilterSchema>;

// Customer Schema
export const customerSchema = z.object({
    customerName: z.string().min(1, 'Customer name is required'),
    customerEmail: z.string().email('Invalid email').optional().or(z.literal('')),
    customerPhone: z.string().optional(),
    customerAddress: z.string().optional(),
    customerCity: z.string().optional(),
    customerCountry: z.string().optional(),
});

export type CustomerFormData = z.infer<typeof customerSchema>;

// Supplier Schema
export const supplierSchema = z.object({
    supplierName: z.string().min(1, 'Supplier name is required'),
    supplierCode: z.string().optional(),
    supplierEmail: z.string().email('Invalid email').optional().or(z.literal('')),
    supplierPhone: z.string().optional(),
    supplierAddress: z.string().optional(),
    supplierCity: z.string().optional(),
    supplierCountry: z.string().optional(),
});

export type SupplierFormData = z.infer<typeof supplierSchema>;

// Purchase Schema
export const purchaseSchema = z.object({
    date: z.string().or(z.date()),
    reference: z.string().min(1, 'Reference is required'),
    supplierId: z.number().int().optional(),
    supplierName: z.string().optional(),
    status: z.string(),
    totalAmount: z.number().int().min(0).optional(),
    taxPercentage: z.number().int().min(0),
    taxAmount: z.number().int().min(0).optional(),
    discountPercentage: z.number().int().min(0),
    discountAmount: z.number().int().min(0).optional(),
    shippingAmount: z.number().int().min(0),
    paymentMethod: z.string().optional(),
    note: z.string().optional(),
    purchaseDetails: z.array(z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
        unitCost: z.number().int().min(0),
        totalCost: z.number().int().min(0).optional(),
    })),
});

export type PurchaseFormData = z.infer<typeof purchaseSchema>;

// Expense Schema
export const expenseSchema = z.object({
    date: z.string().or(z.date()),
    reference: z.string().min(1, 'Reference is required'),
    expenseCategoryId: z.number().int().positive('Category is required'),
    amount: z.number().int().min(0, 'Amount must be non-negative'),
    details: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;

// Adjustment Schema
export const adjustmentSchema = z.object({
    date: z.string().or(z.date()),
    note: z.string().optional(),
    adjustedProducts: z.array(z.object({
        productId: z.number().int().positive('Product is required'),
        quantity: z.number().int().positive('Quantity must be positive'),
        type: z.enum(['add', 'sub']),
    })).min(1, 'At least one product is required'),
});

export type AdjustmentFormData = z.infer<typeof adjustmentSchema>;
