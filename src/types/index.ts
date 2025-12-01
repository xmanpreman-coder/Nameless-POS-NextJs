// Database Types - Local definitions since Prisma client might have issues
export interface User {
    id: number
    name: string
    email: string
    password: string
    role: string
    avatar?: string
    createdAt: Date
    updatedAt: Date
}

export interface Role {
    id: number
    name: string
    guardName: string
    createdAt: Date
    updatedAt: Date
}

export interface Permission {
    id: number
    name: string
    guardName: string
    createdAt: Date
    updatedAt: Date
}

export interface Product {
    id: number
    productName: string
    productCode: string | null
    productSku: string | null
    productPrice: number
    productQuantity: number
    productUnit: string
    productBarcode?: string | null
    productDescription?: string | null
    productImage?: string | null
    productBuyPrice?: number
    productTax?: number
    productTaxType?: string
    productStockAlert?: number
    categoryId?: number | null
    createdAt: Date
    updatedAt: Date
}

export interface Category {
    id: number
    categoryName: string
    categoryDescription?: string | null
    createdAt: Date
    updatedAt: Date
}

export interface Customer {
    id: number
    customerName: string
    customerEmail?: string | null
    customerPhone?: string | null
    customerAddress?: string | null
    customerCity?: string | null
    createdAt: Date
    updatedAt: Date
}

export interface Supplier {
    id: number
    supplierName: string
    supplierEmail?: string | null
    supplierPhone?: string | null
    supplierAddress?: string | null
    supplierCity?: string | null
    createdAt: Date
    updatedAt: Date
}

export interface Sale {
    id: number
    customerId?: number | null
    customerName: string
    saleDate: Date
    taxPercentage: number
    discountPercentage: number
    shippingAmount: number
    totalAmount: number
    paymentMethod: string
    note?: string | null
    createdAt: Date
    updatedAt: Date
}

export interface SaleDetail {
    id: number
    saleId: number
    productId: number
    quantity: number
    price: number
    productDiscountAmount: number
    productDiscountType: 'fixed' | 'percentage'
    createdAt: Date
    updatedAt: Date
}

export interface Setting {
    id: number
    key: string
    value: string
    createdAt: Date
    updatedAt: Date
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean
    data?: T
    error?: string
    message?: string
}

export interface PaginatedResponse<T> {
    data: T[]
    pagination: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

// Form Types
export interface ProductFormData {
    categoryId: number
    productName: string
    productCode?: string
    productSku?: string
    productGtin?: string
    productBarcodeSymbology?: string
    productQuantity: number
    productCost: number
    productPrice: number
    productUnit?: string
    productStockAlert: number
    productOrderTax?: number
    productTaxType?: number
    productNote?: string
}

export interface CustomerFormData {
    customerName: string
    customerEmail: string
    customerPhone: string
    city: string
    country: string
    address: string
}

export interface SupplierFormData {
    supplierName: string
    supplierEmail: string
    supplierPhone: string
    city: string
    country: string
    address: string
}

export interface SaleFormData {
    customerId?: number
    customerName: string
    taxPercentage: number
    discountPercentage: number
    shippingAmount: number
    paymentMethod: string
    note?: string
    saleDetails: SaleDetailFormData[]
}

export interface SaleDetailFormData {
    productId: number
    quantity: number
    price: number
    productDiscountAmount: number
    productDiscountType: 'fixed' | 'percentage'
}

// Cart Types
export interface CartItem {
    id: number
    productId: number
    productName: string
    productCode?: string
    productSku?: string
    quantity: number
    price: number
    unitPrice: number
    subTotal: number
    productDiscountAmount: number
    productDiscountType: 'fixed' | 'percentage'
    maxQuantity: number
}

export interface Cart {
    items: CartItem[]
    customerId?: number
    customerName: string
    taxPercentage: number
    taxAmount: number
    discountPercentage: number
    discountAmount: number
    shippingAmount: number
    totalAmount: number
    paymentMethod: string
    note?: string
}

// UI Component Types
export interface TableColumn<T> {
    key: keyof T | string
    title: string
    sortable?: boolean
    render?: (value: any, record: T) => React.ReactNode
}

export interface FormField {
    name: string
    label: string
    type: 'text' | 'email' | 'number' | 'password' | 'textarea' | 'select' | 'checkbox'
    placeholder?: string
    required?: boolean
    options?: { value: string | number; label: string }[]
    validation?: any
}

// Filter and Search Types
export interface ProductFilter {
    categoryId?: number
    search?: string
    inStock?: boolean
    lowStock?: boolean
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

export interface SaleFilter {
    dateFrom?: string
    dateTo?: string
    customerId?: number
    status?: string
    paymentStatus?: string
    search?: string
    page?: number
    limit?: number
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

// Currency and Formatting
export interface CurrencyFormat {
    symbol: string
    position: 'before' | 'after'
    code: string
}

// Printer Types
export interface PrinterSettings {
    printerName: string
    paperSize: 'A4' | 'A7' | '80mm'
    copies: number
    autocut: boolean
}

export interface ReceiptData {
    sale: Sale & {
        saleDetails: (SaleDetail & { product: Product })[]
        customer?: Customer
    }
    settings: Setting
    currency: CurrencyFormat
}

// User and Auth Types
export interface UserSession {
    id: number
    name: string
    email: string
    roles: string[]
    permissions: string[]
}

export interface LoginFormData {
    email: string
    password: string
}

export interface RegisterFormData {
    name: string
    email: string
    password: string
    confirmPassword: string
}

// Report Types
export interface DashboardStats {
    totalSales: number
    totalPurchases: number
    totalCustomers: number
    totalProducts: number
    lowStockProducts: number
    todaysSales: number
    monthlyRevenue: number
    yearlyRevenue: number
}

export interface SalesReportData {
    date: string
    totalSales: number
    totalAmount: number
    averageAmount: number
}

export interface ProductReportData {
    productName: string
    productCode: string
    totalSold: number
    totalRevenue: number
    currentStock: number
}

// Notification Types
export interface NotificationData {
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message: string
    duration?: number
}

// File Upload Types
export interface FileUploadData {
    file: File
    folder: string
    filename?: string
}

export interface UploadedFile {
    id: number
    filename: string
    folder: string
    url: string
    size: number
    mimeType: string
}
