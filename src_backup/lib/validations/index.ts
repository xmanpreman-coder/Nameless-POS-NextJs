import { z } from 'zod'

// Product Validations
export const productSchema = z.object({
  categoryId: z.number().min(1, 'Kategori harus dipilih'),
  productName: z.string().min(1, 'Nama produk harus diisi').max(255, 'Nama produk maksimal 255 karakter'),
  productCode: z.string().optional(),
  productSku: z.string().optional(),
  productGtin: z.string().optional(),
  productBarcodeSymbology: z.string().optional(),
  productQuantity: z.number().min(0, 'Jumlah tidak boleh negatif'),
  productCost: z.number().min(0, 'Harga beli tidak boleh negatif'),
  productPrice: z.number().min(0, 'Harga jual tidak boleh negatif'),
  productUnit: z.string().optional(),
  productStockAlert: z.number().min(0, 'Alert stok tidak boleh negatif'),
  productOrderTax: z.number().optional(),
  productTaxType: z.number().optional(),
  productNote: z.string().optional(),
})

export const categorySchema = z.object({
  categoryName: z.string().min(1, 'Nama kategori harus diisi').max(255, 'Nama kategori maksimal 255 karakter'),
  categoryCode: z.string().optional(),
})

// Customer & Supplier Validations
export const customerSchema = z.object({
  customerName: z.string().min(1, 'Nama customer harus diisi').max(255, 'Nama customer maksimal 255 karakter'),
  customerEmail: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  customerPhone: z.string().min(1, 'Nomor telepon harus diisi').max(20, 'Nomor telepon maksimal 20 karakter'),
  city: z.string().min(1, 'Kota harus diisi').max(100, 'Kota maksimal 100 karakter'),
  country: z.string().min(1, 'Negara harus diisi').max(100, 'Negara maksimal 100 karakter'),
  address: z.string().min(1, 'Alamat harus diisi'),
})

export const supplierSchema = z.object({
  supplierName: z.string().min(1, 'Nama supplier harus diisi').max(255, 'Nama supplier maksimal 255 karakter'),
  supplierEmail: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  supplierPhone: z.string().min(1, 'Nomor telepon harus diisi').max(20, 'Nomor telepon maksimal 20 karakter'),
  city: z.string().min(1, 'Kota harus diisi').max(100, 'Kota maksimal 100 karakter'),
  country: z.string().min(1, 'Negara harus diisi').max(100, 'Negara maksimal 100 karakter'),
  address: z.string().min(1, 'Alamat harus diisi'),
})

// Sale Validations
export const saleDetailSchema = z.object({
  productId: z.number().min(1, 'Produk harus dipilih'),
  quantity: z.number().min(1, 'Jumlah minimal 1'),
  price: z.number().min(0, 'Harga tidak boleh negatif'),
  productDiscountAmount: z.number().min(0, 'Diskon tidak boleh negatif').default(0),
  productDiscountType: z.enum(['fixed', 'percentage']).default('fixed'),
})

export const saleSchema = z.object({
  customerId: z.number().optional(),
  customerName: z.string().min(1, 'Nama customer harus diisi'),
  taxPercentage: z.number().min(0, 'Pajak tidak boleh negatif').max(100, 'Pajak maksimal 100%').default(0),
  discountPercentage: z.number().min(0, 'Diskon tidak boleh negatif').max(100, 'Diskon maksimal 100%').default(0),
  shippingAmount: z.number().min(0, 'Ongkir tidak boleh negatif').default(0),
  paymentMethod: z.string().min(1, 'Metode pembayaran harus dipilih'),
  note: z.string().optional(),
  saleDetails: z.array(saleDetailSchema).min(1, 'Minimal harus ada 1 produk'),
})

// Purchase Validations
export const purchaseDetailSchema = z.object({
  productId: z.number().min(1, 'Produk harus dipilih'),
  quantity: z.number().min(1, 'Jumlah minimal 1'),
  price: z.number().min(0, 'Harga tidak boleh negatif'),
  productDiscountAmount: z.number().min(0, 'Diskon tidak boleh negatif').default(0),
  productDiscountType: z.enum(['fixed', 'percentage']).default('fixed'),
})

export const purchaseSchema = z.object({
  supplierId: z.number().min(1, 'Supplier harus dipilih'),
  supplierName: z.string().min(1, 'Nama supplier harus diisi'),
  taxPercentage: z.number().min(0, 'Pajak tidak boleh negatif').max(100, 'Pajak maksimal 100%').default(0),
  discountPercentage: z.number().min(0, 'Diskon tidak boleh negatif').max(100, 'Diskon maksimal 100%').default(0),
  shippingAmount: z.number().min(0, 'Ongkir tidak boleh negatif').default(0),
  paymentMethod: z.string().min(1, 'Metode pembayaran harus dipilih'),
  note: z.string().optional(),
  purchaseDetails: z.array(purchaseDetailSchema).min(1, 'Minimal harus ada 1 produk'),
})

// Payment Validations
export const paymentSchema = z.object({
  amount: z.number().min(1, 'Jumlah pembayaran harus lebih dari 0'),
  paymentMethod: z.string().min(1, 'Metode pembayaran harus dipilih'),
  reference: z.string().min(1, 'Referensi pembayaran harus diisi'),
  note: z.string().optional(),
})

// User & Auth Validations
export const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Password harus diisi'),
})

export const registerSchema = z.object({
  name: z.string().min(1, 'Nama harus diisi').max(255, 'Nama maksimal 255 karakter'),
  email: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Konfirmasi password tidak sesuai',
  path: ['confirmPassword'],
})

export const userSchema = z.object({
  name: z.string().min(1, 'Nama harus diisi').max(255, 'Nama maksimal 255 karakter'),
  email: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  password: z.string().min(6, 'Password minimal 6 karakter').optional(),
  isActive: z.boolean().default(true),
  roles: z.array(z.number()).optional(),
})

// Settings Validations
export const settingSchema = z.object({
  companyName: z.string().min(1, 'Nama perusahaan harus diisi').max(255, 'Nama perusahaan maksimal 255 karakter'),
  companyEmail: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  companyPhone: z.string().min(1, 'Nomor telepon harus diisi').max(20, 'Nomor telepon maksimal 20 karakter'),
  defaultCurrencyId: z.number().min(1, 'Mata uang default harus dipilih'),
  defaultCurrencyPosition: z.enum(['before', 'after']).default('before'),
  notificationEmail: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
  footerText: z.string().min(1, 'Footer text harus diisi'),
  companyAddress: z.string().min(1, 'Alamat perusahaan harus diisi'),
})

export const currencySchema = z.object({
  name: z.string().min(1, 'Nama mata uang harus diisi').max(100, 'Nama mata uang maksimal 100 karakter'),
  code: z.string().min(3, 'Kode mata uang minimal 3 karakter').max(3, 'Kode mata uang maksimal 3 karakter'),
  symbol: z.string().min(1, 'Simbol mata uang harus diisi').max(10, 'Simbol mata uang maksimal 10 karakter'),
  position: z.enum(['before', 'after']).default('before'),
})

// Expense Validations
export const expenseCategorySchema = z.object({
  categoryName: z.string().min(1, 'Nama kategori harus diisi').max(255, 'Nama kategori maksimal 255 karakter'),
  categoryCode: z.string().optional(),
})

export const expenseSchema = z.object({
  expenseCategoryId: z.number().min(1, 'Kategori harus dipilih'),
  date: z.string().min(1, 'Tanggal harus diisi'),
  details: z.string().min(1, 'Detail harus diisi'),
  amount: z.number().min(1, 'Jumlah harus lebih dari 0'),
})

// Adjustment Validations
export const adjustmentSchema = z.object({
  date: z.string().min(1, 'Tanggal harus diisi'),
  note: z.string().optional(),
  adjustedProducts: z.array(z.object({
    productId: z.number().min(1, 'Produk harus dipilih'),
    quantity: z.number().min(1, 'Jumlah minimal 1'),
    type: z.enum(['add', 'sub']),
  })).min(1, 'Minimal harus ada 1 produk'),
})

// File Upload Validations
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  folder: z.string().min(1, 'Folder harus ditentukan'),
  filename: z.string().optional(),
})

// Search and Filter Validations
export const productFilterSchema = z.object({
  categoryId: z.number().optional(),
  search: z.string().optional(),
  inStock: z.boolean().optional(),
  lowStock: z.boolean().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.string().default('productName'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})

export const saleFilterSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  customerId: z.number().optional(),
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.string().default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

// Export all types
export type ProductFormData = z.infer<typeof productSchema>
export type CategoryFormData = z.infer<typeof categorySchema>
export type CustomerFormData = z.infer<typeof customerSchema>
export type SupplierFormData = z.infer<typeof supplierSchema>
export type SaleFormData = z.infer<typeof saleSchema>
export type SaleDetailFormData = z.infer<typeof saleDetailSchema>
export type PurchaseFormData = z.infer<typeof purchaseSchema>
export type PurchaseDetailFormData = z.infer<typeof purchaseDetailSchema>
export type PaymentFormData = z.infer<typeof paymentSchema>
export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type UserFormData = z.infer<typeof userSchema>
export type SettingFormData = z.infer<typeof settingSchema>
export type CurrencyFormData = z.infer<typeof currencySchema>
export type ExpenseCategoryFormData = z.infer<typeof expenseCategorySchema>
export type ExpenseFormData = z.infer<typeof expenseSchema>
export type AdjustmentFormData = z.infer<typeof adjustmentSchema>
export type FileUploadFormData = z.infer<typeof fileUploadSchema>
export type ProductFilterData = z.infer<typeof productFilterSchema>
export type SaleFilterData = z.infer<typeof saleFilterSchema>