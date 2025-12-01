import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CartItem, Cart } from '@/types'

interface CartStore {
  cart: Cart
  
  // Actions
  addToCart: (product: {
    id: number
    productName: string
    productCode?: string
    productSku?: string
    productPrice: number
    productQuantity: number
  }) => void
  
  removeFromCart: (productId: number) => void
  
  updateQuantity: (productId: number, quantity: number) => void
  
  updateItemDiscount: (productId: number, discountAmount: number, discountType: 'fixed' | 'percentage') => void
  
  setCustomer: (customerId?: number, customerName?: string) => void
  
  setTaxPercentage: (taxPercentage: number) => void
  
  setDiscountPercentage: (discountPercentage: number) => void
  
  setShippingAmount: (shippingAmount: number) => void
  
  setPaymentMethod: (paymentMethod: string) => void
  
  setNote: (note: string) => void
  
  clearCart: () => void
  
  // Computed values
  getSubtotal: () => number
  getTaxAmount: () => number
  getDiscountAmount: () => number
  getTotalAmount: () => number
}

const initialCart: Cart = {
  items: [],
  customerId: undefined,
  customerName: 'Walk-in Customer',
  taxPercentage: 0,
  taxAmount: 0,
  discountPercentage: 0,
  discountAmount: 0,
  shippingAmount: 0,
  totalAmount: 0,
  paymentMethod: 'Cash',
  note: '',
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: initialCart,

      addToCart: (product) => {
        set((state) => {
          const existingItem = state.cart.items.find(item => item.productId === product.id)
          
          if (existingItem) {
            // Update quantity if item exists
            const newQuantity = Math.min(existingItem.quantity + 1, product.productQuantity)
            const updatedItems = state.cart.items.map(item =>
              item.productId === product.id
                ? {
                    ...item,
                    quantity: newQuantity,
                    subTotal: newQuantity * item.unitPrice - item.productDiscountAmount
                  }
                : item
            )
            
            const newCart = { ...state.cart, items: updatedItems }
            return { cart: { ...newCart, ...calculateTotals(newCart) } }
          } else {
            // Add new item
            const newItem: CartItem = {
              id: Date.now(),
              productId: product.id,
              productName: product.productName,
              productCode: product.productCode,
              productSku: product.productSku,
              quantity: 1,
              price: product.productPrice,
              unitPrice: product.productPrice,
              subTotal: product.productPrice,
              productDiscountAmount: 0,
              productDiscountType: 'fixed',
              maxQuantity: product.productQuantity,
            }
            
            const newCart = { ...state.cart, items: [...state.cart.items, newItem] }
            return { cart: { ...newCart, ...calculateTotals(newCart) } }
          }
        })
      },

      removeFromCart: (productId) => {
        set((state) => {
          const updatedItems = state.cart.items.filter(item => item.productId !== productId)
          const newCart = { ...state.cart, items: updatedItems }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      updateQuantity: (productId, quantity) => {
        set((state) => {
          const updatedItems = state.cart.items.map(item => {
            if (item.productId === productId) {
              const newQuantity = Math.min(Math.max(quantity, 1), item.maxQuantity)
              const itemSubtotal = newQuantity * item.unitPrice
              const itemDiscount = item.productDiscountType === 'percentage'
                ? (itemSubtotal * item.productDiscountAmount / 100)
                : item.productDiscountAmount
              
              return {
                ...item,
                quantity: newQuantity,
                subTotal: itemSubtotal - itemDiscount
              }
            }
            return item
          })
          
          const newCart = { ...state.cart, items: updatedItems }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      updateItemDiscount: (productId, discountAmount, discountType) => {
        set((state) => {
          const updatedItems = state.cart.items.map(item => {
            if (item.productId === productId) {
              const itemSubtotal = item.quantity * item.unitPrice
              const itemDiscount = discountType === 'percentage'
                ? (itemSubtotal * discountAmount / 100)
                : discountAmount
              
              return {
                ...item,
                productDiscountAmount: discountAmount,
                productDiscountType: discountType,
                subTotal: itemSubtotal - itemDiscount
              }
            }
            return item
          })
          
          const newCart = { ...state.cart, items: updatedItems }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      setCustomer: (customerId, customerName) => {
        set((state) => ({
          cart: {
            ...state.cart,
            customerId,
            customerName: customerName || 'Walk-in Customer'
          }
        }))
      },

      setTaxPercentage: (taxPercentage) => {
        set((state) => {
          const newCart = { ...state.cart, taxPercentage }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      setDiscountPercentage: (discountPercentage) => {
        set((state) => {
          const newCart = { ...state.cart, discountPercentage }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      setShippingAmount: (shippingAmount) => {
        set((state) => {
          const newCart = { ...state.cart, shippingAmount }
          return { cart: { ...newCart, ...calculateTotals(newCart) } }
        })
      },

      setPaymentMethod: (paymentMethod) => {
        set((state) => ({
          cart: { ...state.cart, paymentMethod }
        }))
      },

      setNote: (note) => {
        set((state) => ({
          cart: { ...state.cart, note }
        }))
      },

      clearCart: () => {
        set({ cart: initialCart })
      },

      getSubtotal: () => {
        const { cart } = get()
        return cart.items.reduce((sum, item) => sum + item.subTotal, 0)
      },

      getTaxAmount: () => {
        const { cart } = get()
        const subtotal = cart.items.reduce((sum, item) => sum + item.subTotal, 0)
        const afterDiscount = subtotal - cart.discountAmount
        return cart.taxPercentage > 0 ? (afterDiscount * cart.taxPercentage / 100) : 0
      },

      getDiscountAmount: () => {
        const { cart } = get()
        const subtotal = cart.items.reduce((sum, item) => sum + item.subTotal, 0)
        return cart.discountPercentage > 0 ? (subtotal * cart.discountPercentage / 100) : 0
      },

      getTotalAmount: () => {
        const { cart } = get()
        const subtotal = cart.items.reduce((sum, item) => sum + item.subTotal, 0)
        const discountAmount = cart.discountPercentage > 0 ? (subtotal * cart.discountPercentage / 100) : 0
        const afterDiscount = subtotal - discountAmount
        const taxAmount = cart.taxPercentage > 0 ? (afterDiscount * cart.taxPercentage / 100) : 0
        return afterDiscount + taxAmount + cart.shippingAmount
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)

// Helper function to calculate cart totals
function calculateTotals(cart: Cart) {
  const subtotal = cart.items.reduce((sum, item) => sum + item.subTotal, 0)
  const discountAmount = cart.discountPercentage > 0 ? (subtotal * cart.discountPercentage / 100) : 0
  const afterDiscount = subtotal - discountAmount
  const taxAmount = cart.taxPercentage > 0 ? (afterDiscount * cart.taxPercentage / 100) : 0
  const totalAmount = afterDiscount + taxAmount + cart.shippingAmount

  return {
    discountAmount,
    taxAmount,
    totalAmount,
  }
}
