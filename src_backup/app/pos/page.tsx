"use client"

import { useState, useEffect } from "react"
import { toast } from "react-hot-toast"
import ProductSearch from "@/components/pos/ProductSearch"
import Cart from "@/components/pos/Cart"
import { useCartStore } from "@/store/useCartStore"
import { Product, Category, Customer } from "@/types"
import { PageHeader } from "@/components/ui/dashboard-shell"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isProcessing, setIsProcessing] = useState(false)
  
  const { cart, clearCart, addToCart } = useCartStore()

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      
      const [productsRes, categoriesRes, customersRes] = await Promise.all([
        fetch('/api/products?limit=100'),
        fetch('/api/categories?limit=50'),
        fetch('/api/customers?limit=50')
      ])

      if (productsRes.ok) {
        const productsData = await productsRes.json()
        setProducts(productsData.data || [])
      }

      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json()
        setCategories(categoriesData.data || [])
      }

      if (customersRes.ok) {
        const customersData = await customersRes.json()
        setCustomers(customersData.data || [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Gagal memuat data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleProductSelect = (product: Product) => {
    if (product.productQuantity <= 0) {
      toast.error('Produk tidak tersedia')
      return
    }

    addToCart({
      id: product.id,
      productName: product.productName,
      productCode: product.productCode || undefined,
      productSku: product.productSku || undefined,
      productPrice: product.productPrice || 0,
      productQuantity: product.productQuantity
    })
    toast.success(`${product.productName} ditambahkan ke keranjang`)
  }

  const handleCheckout = async () => {
    if (cart.items.length === 0) {
      toast.error('Keranjang kosong')
      return
    }

    try {
      setIsProcessing(true)

      // Prepare sale data
      const saleData = {
        customerId: cart.customerId,
        customerName: cart.customerName,
        taxPercentage: cart.taxPercentage,
        discountPercentage: cart.discountPercentage,
        notes: cart.note,
        items: cart.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.unitPrice,
          subtotal: item.subTotal
        }))
      }

      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(saleData),
      })

      const result = await response.json()

      if (response.ok) {
        toast.success('Transaksi berhasil!')
        clearCart()
        loadData() // Refresh data
      } else {
        throw new Error(result.error || 'Transaksi gagal')
      }
    } catch (error: any) {
      console.error('Checkout error:', error)
      toast.error(error.message || 'Transaksi gagal')
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Point of Sale"
        description="Process sales transactions quickly and efficiently"
        actions={
          <Button 
            className="flex items-center gap-2"
            onClick={() => clearCart()}
            variant="outline"
          >
            <ShoppingCart className="w-4 h-4" />
            Clear Cart
          </Button>
        }
      />
      
      <div className="flex h-[calc(100vh-200px)]">
        {/* Product Search & Grid */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          <div className="mb-6">
            <ProductSearch
              products={products}
              categories={categories}
              onProductSelect={handleProductSelect}
            />
          </div>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map((product) => {
                const isOutOfStock = product.productQuantity <= 0
                const isLowStock = product.productQuantity <= (product.productStockAlert || 0)
                
                return (
                  <div
                    key={product.id}
                    onClick={() => !isOutOfStock && handleProductSelect(product)}
                    className={`bg-white p-4 rounded-lg shadow hover:shadow-md transition-all cursor-pointer ${
                      isOutOfStock ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                    }`}
                  >
                    <div className="aspect-square bg-gray-200 rounded-lg mb-3 flex items-center justify-center">
                      <span className="text-gray-400 text-xs">No Image</span>
                    </div>
                    
                    <div className="space-y-1">
                      <h3 className="font-medium text-sm line-clamp-2">
                        {product.productName}
                      </h3>
                      
                      {product.productCode && (
                        <p className="text-xs text-gray-500">
                          {product.productCode}
                        </p>
                      )}
                      
                      <p className="text-blue-600 font-semibold">
                        Rp {(product.productPrice || 0).toLocaleString()}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <p className={`text-xs ${
                          isOutOfStock ? 'text-red-500' : 
                          isLowStock ? 'text-orange-500' : 'text-gray-500'
                        }`}>
                          Stok: {product.productQuantity}
                        </p>
                        
                        {isOutOfStock && (
                          <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                            Habis
                          </span>
                        )}
                        
                        {!isOutOfStock && isLowStock && (
                          <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                            Sedikit
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {products.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p>Tidak ada produk tersedia</p>
              </div>
            )}
          </div>
        </div>

        {/* Shopping Cart */}
        <div className="w-96 bg-white border-l">
          <Cart
            customers={customers}
            onCheckout={handleCheckout}
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </>
  )
}