"use client"

import { useState } from 'react'
import { Minus, Plus, X, ShoppingCart, CreditCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useCartStore } from '@/store/useCartStore'
import { formatCurrency } from '@/lib/utils/currency'
import { Customer } from '@/types'

interface CartProps {
  customers: Customer[]
  onCheckout: () => void
  isProcessing?: boolean
}

export default function Cart({ customers, onCheckout, isProcessing = false }: CartProps) {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    updateItemDiscount,
    setCustomer,
    setTaxPercentage,
    setDiscountPercentage,
    setShippingAmount,
    setPaymentMethod,
    setNote,
    clearCart,
    getSubtotal,
    getTaxAmount,
    getDiscountAmount,
    getTotalAmount,
  } = useCartStore()

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const subtotal = getSubtotal()
  const taxAmount = getTaxAmount()
  const discountAmount = getDiscountAmount()
  const totalAmount = getTotalAmount()

  const paymentMethods = [
    'Cash',
    'Credit Card',
    'Debit Card',
    'Transfer Bank',
    'E-Wallet',
    'QRIS'
  ]

  const handleCustomerSelect = (customer: Customer | null) => {
    setSelectedCustomer(customer)
    setCustomer(customer?.id, customer?.customerName)
  }

  const handleItemDiscountChange = (productId: number, value: string, type: 'fixed' | 'percentage') => {
    const numValue = parseFloat(value) || 0
    updateItemDiscount(productId, numValue, type)
  }

  const canCheckout = cart.items.length > 0 && totalAmount > 0

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center space-x-2">
          <ShoppingCart className="h-5 w-5" />
          <span>Keranjang ({cart.items.length})</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto space-y-4">
        {/* Cart Items */}
        <div className="space-y-3">
          {cart.items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>Keranjang kosong</p>
              <p className="text-sm">Mulai tambahkan produk</p>
            </div>
          ) : (
            cart.items.map((item) => (
              <div key={item.id} className="border rounded-lg p-3 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{item.productName}</h4>
                    {item.productCode && (
                      <p className="text-xs text-gray-500">Kode: {item.productCode}</p>
                    )}
                    <p className="text-xs text-blue-600 font-medium">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFromCart(item.productId)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="h-8 w-8 p-0"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    
                    <Input
                      type="number"
                      min="1"
                      max={item.maxQuantity}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                      className="w-16 h-8 text-center"
                    />
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.maxQuantity}
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-sm">
                      {formatCurrency(item.subTotal)}
                    </div>
                    {item.productDiscountAmount > 0 && (
                      <div className="text-xs text-green-600">
                        Diskon: -{formatCurrency(
                          item.productDiscountType === 'percentage'
                            ? (item.quantity * item.unitPrice * item.productDiscountAmount / 100)
                            : item.productDiscountAmount
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Item Discount */}
                <div className="flex items-center space-x-2 text-xs">
                  <Label className="text-xs">Diskon:</Label>
                  <Input
                    type="number"
                    min="0"
                    value={item.productDiscountAmount}
                    onChange={(e) => handleItemDiscountChange(item.productId, e.target.value, item.productDiscountType)}
                    className="h-7 w-16 text-xs"
                  />
                  <select
                    value={item.productDiscountType}
                    onChange={(e) => handleItemDiscountChange(item.productId, item.productDiscountAmount.toString(), e.target.value as 'fixed' | 'percentage')}
                    className="h-7 text-xs border rounded px-1"
                  >
                    <option value="fixed">Rp</option>
                    <option value="percentage">%</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <>
            {/* Customer Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Customer</Label>
              <select
                value={selectedCustomer?.id || ''}
                onChange={(e) => {
                  const customer = customers.find(c => c.id === parseInt(e.target.value)) || null
                  handleCustomerSelect(customer)
                }}
                className="w-full p-2 border rounded-md text-sm"
              >
                <option value="">Walk-in Customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.customerName} - {customer.customerPhone}
                  </option>
                ))}
              </select>
            </div>

            {/* Tax and Discount */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm">Pajak (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={cart.taxPercentage}
                  onChange={(e) => setTaxPercentage(parseFloat(e.target.value) || 0)}
                  className="h-8"
                />
              </div>
              <div>
                <Label className="text-sm">Diskon (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={cart.discountPercentage}
                  onChange={(e) => setDiscountPercentage(parseFloat(e.target.value) || 0)}
                  className="h-8"
                />
              </div>
            </div>

            {/* Shipping */}
            <div>
              <Label className="text-sm">Ongkos Kirim</Label>
              <Input
                type="number"
                min="0"
                value={cart.shippingAmount}
                onChange={(e) => setShippingAmount(parseFloat(e.target.value) || 0)}
                className="h-8"
              />
            </div>

            {/* Payment Method */}
            <div>
              <Label className="text-sm font-medium">Metode Pembayaran</Label>
              <select
                value={cart.paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full p-2 border rounded-md text-sm"
              >
                {paymentMethods.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            {/* Note */}
            <div>
              <Label className="text-sm">Catatan</Label>
              <Input
                type="text"
                value={cart.note || ''}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Catatan tambahan..."
                className="h-8"
              />
            </div>

            {/* Order Summary */}
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Diskon ({cart.discountPercentage}%):</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}

              {taxAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Pajak ({cart.taxPercentage}%):</span>
                  <span>{formatCurrency(taxAmount)}</span>
                </div>
              )}

              {cart.shippingAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Ongkir:</span>
                  <span>{formatCurrency(cart.shippingAmount)}</span>
                </div>
              )}

              <div className="flex justify-between font-semibold text-base border-t pt-2">
                <span>Total:</span>
                <span className="text-blue-600">{formatCurrency(totalAmount)}</span>
              </div>
            </div>
          </>
        )}
      </CardContent>

      {/* Action Buttons */}
      {cart.items.length > 0 && (
        <div className="p-4 border-t space-y-2">
          <Button
            onClick={onCheckout}
            disabled={!canCheckout || isProcessing}
            className="w-full"
            size="lg"
          >
            <CreditCard className="h-4 w-4 mr-2" />
            {isProcessing ? 'Memproses...' : `Bayar ${formatCurrency(totalAmount)}`}
          </Button>
          
          <Button
            variant="outline"
            onClick={clearCart}
            className="w-full"
            size="sm"
          >
            Clear Cart
          </Button>
        </div>
      )}
    </Card>
  )
}