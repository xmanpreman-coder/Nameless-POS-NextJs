'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Edit, Trash2, Phone, Mail, Building } from 'lucide-react'
import { PageHeader } from '@/components/ui/dashboard-shell'

interface Supplier {
  id: string
  name: string
  company: string
  email: string
  phone: string
  address: string
  totalPurchases: number
  totalAmount: number
  status: 'active' | 'inactive'
  createdAt: string
}

const sampleSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'John Supplier',
    company: 'ABC Trading Co.',
    email: 'john@abctrading.com',
    phone: '+62 821-1234-5678',
    address: 'Jl. Industri No. 123, Jakarta',
    totalPurchases: 12,
    totalAmount: 15000000,
    status: 'active',
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Sarah Wilson',
    company: 'Fresh Foods Wholesale',
    email: 'sarah@freshfoods.com',
    phone: '+62 812-9876-5432',
    address: 'Jl. Pasar Induk No. 456, Jakarta',
    totalPurchases: 8,
    totalAmount: 8500000,
    status: 'active',
    createdAt: '2024-02-20'
  },
  {
    id: '3',
    name: 'Michael Brown',
    company: 'Tech Equipment Supply',
    email: 'mike@techequip.com',
    phone: '+62 813-1111-2222',
    address: 'Jl. Teknologi No. 789, Jakarta',
    totalPurchases: 3,
    totalAmount: 2100000,
    status: 'inactive',
    createdAt: '2024-03-10'
  }
]

export default function SuppliersPage() {
  const [suppliers] = useState<Supplier[]>(sampleSuppliers)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <>
      <PageHeader
        title="Supplier Management"
        description="Manage supplier information and relationships"
        actions={
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Supplier
          </Button>
        }
      />

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Suppliers</p>
                  <p className="text-2xl font-bold">{suppliers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-green-600">
                    {suppliers.filter(s => s.status === 'active').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 font-bold">₹</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Purchases</p>
                  <p className="text-2xl font-bold">
                    {suppliers.reduce((total, supplier) => total + supplier.totalPurchases, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-bold">₹</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold">
                    Rp {suppliers.reduce((total, supplier) => total + supplier.totalAmount, 0).toLocaleString('id-ID')}
                  </p>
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
                  placeholder="Search suppliers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSuppliers.map(supplier => (
                <Card key={supplier.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{supplier.name}</CardTitle>
                        <p className="text-sm text-gray-600">{supplier.company}</p>
                      </div>
                      <Badge variant={supplier.status === 'active' ? 'default' : 'secondary'}>
                        {supplier.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      {supplier.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      {supplier.phone}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Building className="w-4 h-4" />
                      {supplier.address}
                    </div>
                    
                    <div className="pt-3 border-t">
                      <div className="flex justify-between text-sm">
                        <span>Total Purchases:</span>
                        <span className="font-semibold">{supplier.totalPurchases}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Total Amount:</span>
                        <span className="font-semibold">
                          Rp {supplier.totalAmount.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Since:</span>
                        <span>{new Date(supplier.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-3">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {filteredSuppliers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No suppliers found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
    </>
  )
}