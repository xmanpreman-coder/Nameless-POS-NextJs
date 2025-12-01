'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, Edit, Trash2, Phone, Mail } from 'lucide-react'
import { PageHeader } from '@/components/ui/dashboard-shell'

interface Customer {
  id: string
  name: string
  email: string
  phone: string
  address: string
  totalOrders: number
  totalSpent: number
  status: 'active' | 'inactive'
  createdAt: string
}

const sampleCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@email.com',
    phone: '+62 812-3456-7890',
    address: 'Jl. Sudirman No. 123, Jakarta',
    totalOrders: 15,
    totalSpent: 750000,
    status: 'active',
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@email.com',
    phone: '+62 813-9876-5432',
    address: 'Jl. Thamrin No. 456, Jakarta',
    totalOrders: 8,
    totalSpent: 420000,
    status: 'active',
    createdAt: '2024-02-10'
  },
  {
    id: '3',
    name: 'Bob Wilson',
    email: 'bob.wilson@email.com',
    phone: '+62 814-1111-2222',
    address: 'Jl. Gatot Subroto No. 789, Jakarta',
    totalOrders: 3,
    totalSpent: 150000,
    status: 'inactive',
    createdAt: '2024-03-05'
  }
]

export default function CustomersPage() {
  const [customers] = useState<Customer[]>(sampleCustomers)
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  )

  return (
    <>
      <PageHeader
        title="Customer Management"
        description="Manage customer information and relationships"
        actions={
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Customer
          </Button>
        }
      />

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCustomers.map(customer => (
                <Card key={customer.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{customer.name}</CardTitle>
                      <Badge variant={customer.status === 'active' ? 'default' : 'secondary'}>
                        {customer.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" />
                      {customer.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      {customer.phone}
                    </div>
                    <div className="text-sm text-gray-600">
                      {customer.address}
                    </div>
                    
                    <div className="pt-3 border-t">
                      <div className="flex justify-between text-sm">
                        <span>Total Orders:</span>
                        <span className="font-semibold">{customer.totalOrders}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Total Spent:</span>
                        <span className="font-semibold">
                          Rp {customer.totalSpent.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-500">
                        <span>Member Since:</span>
                        <span>{new Date(customer.createdAt).toLocaleDateString('id-ID')}</span>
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
            
            {filteredCustomers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No customers found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
    </>
  )
}