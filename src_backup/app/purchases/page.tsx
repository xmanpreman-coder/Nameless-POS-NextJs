'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Eye, Edit, Trash2, FileText, Truck } from 'lucide-react'

interface Purchase {
  id: string
  reference: string
  supplier: string
  date: string
  totalAmount: number
  paidAmount: number
  dueAmount: number
  status: 'pending' | 'received' | 'partial' | 'completed'
  paymentStatus: 'unpaid' | 'partial' | 'paid'
  items: number
}

const samplePurchases: Purchase[] = [
  {
    id: '1',
    reference: 'PUR-2024-001',
    supplier: 'ABC Suppliers',
    date: '2024-11-20',
    totalAmount: 2500000,
    paidAmount: 2500000,
    dueAmount: 0,
    status: 'completed',
    paymentStatus: 'paid',
    items: 5
  },
  {
    id: '2',
    reference: 'PUR-2024-002',
    supplier: 'XYZ Trading',
    date: '2024-11-22',
    totalAmount: 1800000,
    paidAmount: 900000,
    dueAmount: 900000,
    status: 'received',
    paymentStatus: 'partial',
    items: 3
  },
  {
    id: '3',
    reference: 'PUR-2024-003',
    supplier: 'Fresh Foods Co',
    date: '2024-11-23',
    totalAmount: 3200000,
    paidAmount: 0,
    dueAmount: 3200000,
    status: 'pending',
    paymentStatus: 'unpaid',
    items: 8
  }
]

export default function PurchasesPage() {
  const [purchases] = useState<Purchase[]>(samplePurchases)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredPurchases = purchases.filter(purchase =>
    purchase.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    purchase.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: Purchase['status']) => {
    switch (status) {
      case 'completed': return 'default'
      case 'received': return 'secondary'
      case 'partial': return 'outline'
      case 'pending': return 'destructive'
      default: return 'outline'
    }
  }

  const getPaymentStatusColor = (status: Purchase['paymentStatus']) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800'
      case 'partial': return 'bg-yellow-100 text-yellow-800'
      case 'unpaid': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Purchase Management</h1>
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Purchase Order
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Truck className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Purchases</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">₹</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold">Rp 7.5M</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-yellow-600 font-bold">!</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-red-600">1</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-red-600 font-bold">₹</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Due Amount</p>
                  <p className="text-2xl font-bold text-red-600">Rp 900K</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search purchases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">Reference</th>
                    <th className="text-left py-3 px-4 font-semibold">Supplier</th>
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                    <th className="text-left py-3 px-4 font-semibold">Items</th>
                    <th className="text-left py-3 px-4 font-semibold">Total</th>
                    <th className="text-left py-3 px-4 font-semibold">Paid</th>
                    <th className="text-left py-3 px-4 font-semibold">Due</th>
                    <th className="text-left py-3 px-4 font-semibold">Status</th>
                    <th className="text-left py-3 px-4 font-semibold">Payment</th>
                    <th className="text-left py-3 px-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPurchases.map(purchase => (
                    <tr key={purchase.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <p className="font-medium">{purchase.reference}</p>
                      </td>
                      <td className="py-3 px-4">
                        {purchase.supplier}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(purchase.date).toLocaleDateString('id-ID')}
                      </td>
                      <td className="py-3 px-4">
                        {purchase.items} items
                      </td>
                      <td className="py-3 px-4 font-medium">
                        Rp {purchase.totalAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 font-medium text-green-600">
                        Rp {purchase.paidAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 font-medium text-red-600">
                        Rp {purchase.dueAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getStatusColor(purchase.status) as any}>
                          {purchase.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(purchase.paymentStatus)}`}>
                          {purchase.paymentStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" title="View Details">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" title="Print">
                            <FileText className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="destructive" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredPurchases.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No purchases found matching your search.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}