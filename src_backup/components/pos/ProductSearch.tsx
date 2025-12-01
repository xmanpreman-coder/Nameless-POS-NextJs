"use client"

import { useState, useEffect, useRef } from 'react'
import { Search, Barcode } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/store/useCartStore'
import { formatCurrency } from '@/lib/utils/currency'
import { Product, Category } from '@/types'

interface ProductSearchProps {
  products: Product[]
  categories: Category[]
  onProductSelect?: (product: Product) => void
}

export default function ProductSearch({ 
  products, 
  categories, 
  onProductSelect 
}: ProductSearchProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [showResults, setShowResults] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  
  const { addToCart } = useCartStore()

  // Filter products based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredProducts([])
      setShowResults(false)
      return
    }

    const filtered = products.filter(product => {
      const searchLower = searchTerm.toLowerCase()
      return (
        product.productName.toLowerCase().includes(searchLower) ||
        product.productCode?.toLowerCase().includes(searchLower) ||
        product.productSku?.toLowerCase().includes(searchLower) ||
        (product as any).productGtin?.toLowerCase().includes(searchLower)
      )
    }).slice(0, 10) // Limit to 10 results

    setFilteredProducts(filtered)
    setShowResults(filtered.length > 0)
    setSelectedIndex(-1)
  }, [searchTerm, products])

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showResults) return

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault()
          setSelectedIndex(prev => 
            prev < filteredProducts.length - 1 ? prev + 1 : 0
          )
          break
        case 'ArrowUp':
          e.preventDefault()
          setSelectedIndex(prev => 
            prev > 0 ? prev - 1 : filteredProducts.length - 1
          )
          break
        case 'Enter':
          e.preventDefault()
          if (selectedIndex >= 0 && selectedIndex < filteredProducts.length) {
            handleProductSelect(filteredProducts[selectedIndex])
          }
          break
        case 'Escape':
          setShowResults(false)
          setSelectedIndex(-1)
          searchRef.current?.blur()
          break
      }
    }

    if (showResults) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showResults, filteredProducts, selectedIndex])

  // Handle product selection
  const handleProductSelect = (product: Product) => {
    if (product.productQuantity <= 0) return
    
    addToCart({
      id: product.id,
      productName: product.productName,
      productCode: product.productCode || undefined,
      productSku: product.productSku || undefined,
      productPrice: product.productPrice,
      productQuantity: product.productQuantity,
    })
    
    setSearchTerm('')
    setShowResults(false)
    setSelectedIndex(-1)
    
    onProductSelect?.(product)
    
    // Focus back on search input
    searchRef.current?.focus()
  }

  // Handle barcode scan (simulated)
  const handleBarcodeScan = () => {
    // This would integrate with actual barcode scanner
    // For now, we'll just focus on the search input
    searchRef.current?.focus()
  }

  // Get category name for product
  const getCategoryName = (categoryId: number) => {
    const category = categories.find(cat => cat.id === categoryId)
    return category?.categoryName || 'Unknown'
  }

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="flex space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            ref={searchRef}
            type="text"
            placeholder="Cari produk (nama, kode, SKU, barcode)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm && setShowResults(true)}
            onBlur={() => {
              // Delay hiding results to allow clicking
              setTimeout(() => setShowResults(false), 150)
            }}
            className="pl-10 text-base"
            autoComplete="off"
          />
        </div>
        
        <button
          onClick={handleBarcodeScan}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
        >
          <Barcode className="h-4 w-4" />
          <span>Scan</span>
        </button>
      </div>

      {/* Search Results */}
      {showResults && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 max-h-80 overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {filteredProducts.map((product, index) => {
              const isSelected = index === selectedIndex
              const isOutOfStock = product.productQuantity <= 0
              
              return (
                <div
                  key={product.id}
                  onClick={() => !isOutOfStock && handleProductSelect(product)}
                  className={`p-3 border-b last:border-b-0 cursor-pointer transition-colors ${
                    isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                  } ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-medium text-sm text-gray-900 truncate">
                          {product.productName}
                        </h4>
                        {isOutOfStock && (
                          <Badge variant="destructive" className="text-xs">
                            Habis
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mb-1">
                        {product.productCode && (
                          <span>Kode: {product.productCode}</span>
                        )}
                        {product.productSku && (
                          <span>SKU: {product.productSku}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="text-gray-600">
                          Kategori: {getCategoryName(product.categoryId || 0)}
                        </span>
                        <span className="text-gray-600">
                          Stok: {product.productQuantity}
                        </span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-semibold text-sm text-blue-600">
                        {formatCurrency(product.productPrice)}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}
    </div>
  )
}