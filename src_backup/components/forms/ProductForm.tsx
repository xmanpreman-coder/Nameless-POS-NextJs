"use client"

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { productSchema, ProductFormData } from '@/lib/validations'
import { formatCurrency, formatCurrencyInput, parseCurrency } from '@/lib/utils/currency'
import { Product, Category } from '@/types'

interface ProductFormProps {
  product?: Product
  categories: Category[]
  onSubmit: (data: ProductFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export default function ProductForm({
  product,
  categories,
  onSubmit,
  onCancel,
  isLoading = false
}: ProductFormProps) {
  const [costInput, setCostInput] = useState('')
  const [priceInput, setPriceInput] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? {
      categoryId: product.categoryId ?? undefined,
      productName: product.productName || '',
      productCode: product.productCode || '',
      productSku: product.productSku || '',
      productGtin: (product as any).productGtin || '',
      productBarcodeSymbology: (product as any).productBarcodeSymbology || 'CODE128',
      productQuantity: Number(product.productQuantity) || 0,
      productCost: Number((product as any).productCost) || 0,
      productPrice: Number((product as any).productPrice) || 0,
      productUnit: (product as any).productUnit || '',
      productStockAlert: Number((product as any).productStockAlert) || 0,
      productOrderTax: Number((product as any).productOrderTax) || 0,
      productTaxType: Number((product as any).productTaxType) || 1,
      productNote: (product as any).productNote || '',
    } : {
      categoryId: categories[0]?.id || 1,
      productName: '',
      productCode: '',
      productSku: '',
      productGtin: '',
      productBarcodeSymbology: 'CODE128',
      productQuantity: 0,
      productCost: 0,
      productPrice: 0,
      productUnit: '',
      productStockAlert: 5,
      productOrderTax: 0,
      productTaxType: 1,
      productNote: '',
    }
  })

  // Initialize price inputs
  useEffect(() => {
    if (product) {
      setCostInput((product as any).productCost?.toString() || '0')
      setPriceInput(product.productPrice?.toString() || '0')
    }
  }, [product])

  // Watch for category changes to generate SKU
  const selectedCategoryId = watch('categoryId')
  
  useEffect(() => {
    if (!product && selectedCategoryId) {
      const category = categories.find(cat => cat.id === selectedCategoryId)
      if (category) {
        const categoryCode = category.categoryName.substring(0, 3).toUpperCase()
        const timestamp = Date.now().toString().slice(-4)
        setValue('productSku', `${categoryCode}-${timestamp}`)
      }
    }
  }, [selectedCategoryId, categories, product, setValue])

  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrencyInput(e.target.value)
    setCostInput(formatted)
    setValue('productCost', parseCurrency(formatted))
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCurrencyInput(e.target.value)
    setPriceInput(formatted)
    setValue('productPrice', parseCurrency(formatted))
  }

  const barcodeSymbologies = [
    'CODE128',
    'CODE39',
    'EAN13',
    'EAN8',
    'UPC',
    'ITF14'
  ]

  const units = [
    'pcs',
    'kg',
    'gram',
    'liter',
    'meter',
    'box',
    'pack',
    'botol',
    'kaleng'
  ]

  const onFormSubmit = async (data: ProductFormData) => {
    try {
      await onSubmit(data)
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>
          {product ? 'Edit Produk' : 'Tambah Produk Baru'}
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          {/* Category Selection */}
          <div className="space-y-2">
            <Label htmlFor="categoryId">Kategori *</Label>
            <select
              {...register('categoryId', { valueAsNumber: true })}
              className="w-full p-2 border rounded-md"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.categoryName}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-sm text-red-500">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Product Name */}
          <div className="space-y-2">
            <Label htmlFor="productName">Nama Produk *</Label>
            <Input
              {...register('productName')}
              placeholder="Masukkan nama produk"
            />
            {errors.productName && (
              <p className="text-sm text-red-500">{errors.productName.message}</p>
            )}
          </div>

          {/* Product Codes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productCode">Kode Produk</Label>
              <Input
                {...register('productCode')}
                placeholder="PRD-001"
              />
              {errors.productCode && (
                <p className="text-sm text-red-500">{errors.productCode.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productSku">SKU</Label>
              <Input
                {...register('productSku')}
                placeholder="SKU-001"
              />
              {errors.productSku && (
                <p className="text-sm text-red-500">{errors.productSku.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productGtin">GTIN/Barcode</Label>
              <Input
                {...register('productGtin')}
                placeholder="1234567890123"
              />
              {errors.productGtin && (
                <p className="text-sm text-red-500">{errors.productGtin.message}</p>
              )}
            </div>
          </div>

          {/* Barcode Symbology */}
          <div className="space-y-2">
            <Label htmlFor="productBarcodeSymbology">Symbology Barcode</Label>
            <select
              {...register('productBarcodeSymbology')}
              className="w-full p-2 border rounded-md"
            >
              {barcodeSymbologies.map((symbology) => (
                <option key={symbology} value={symbology}>
                  {symbology}
                </option>
              ))}
            </select>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productCost">Harga Beli *</Label>
              <Input
                type="text"
                value={costInput}
                onChange={handleCostChange}
                placeholder="0"
              />
              {errors.productCost && (
                <p className="text-sm text-red-500">{errors.productCost.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productPrice">Harga Jual *</Label>
              <Input
                type="text"
                value={priceInput}
                onChange={handlePriceChange}
                placeholder="0"
              />
              {errors.productPrice && (
                <p className="text-sm text-red-500">{errors.productPrice.message}</p>
              )}
            </div>
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productQuantity">Stok *</Label>
              <Input
                {...register('productQuantity', { valueAsNumber: true })}
                type="number"
                min="0"
                placeholder="0"
              />
              {errors.productQuantity && (
                <p className="text-sm text-red-500">{errors.productQuantity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productUnit">Satuan</Label>
              <select
                {...register('productUnit')}
                className="w-full p-2 border rounded-md"
              >
                <option value="">Pilih satuan</option>
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stock Alert */}
          <div className="space-y-2">
            <Label htmlFor="productStockAlert">Alert Stok Minimum</Label>
            <Input
              {...register('productStockAlert', { valueAsNumber: true })}
              type="number"
              min="0"
              placeholder="5"
            />
            {errors.productStockAlert && (
              <p className="text-sm text-red-500">{errors.productStockAlert.message}</p>
            )}
          </div>

          {/* Tax */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="productOrderTax">Pajak (%)</Label>
              <Input
                {...register('productOrderTax', { valueAsNumber: true })}
                type="number"
                min="0"
                max="100"
                placeholder="0"
              />
              {errors.productOrderTax && (
                <p className="text-sm text-red-500">{errors.productOrderTax.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="productTaxType">Tipe Pajak</Label>
              <select
                {...register('productTaxType', { valueAsNumber: true })}
                className="w-full p-2 border rounded-md"
              >
                <option value={1}>Inclusive</option>
                <option value={2}>Exclusive</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="productNote">Catatan</Label>
            <textarea
              {...register('productNote')}
              className="w-full p-2 border rounded-md h-20 resize-none"
              placeholder="Catatan tambahan tentang produk..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? 'Menyimpan...' : (product ? 'Update Produk' : 'Tambah Produk')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}