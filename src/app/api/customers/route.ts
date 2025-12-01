import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/customers - Get all customers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '1000')
    const search = searchParams.get('search') || undefined

    const where: any = {}

    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } },
        { customerPhone: { contains: search } },
      ]
    }

    const skip = (page - 1) * limit

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          _count: {
            select: {
              sales: true,
            }
          },
          sales: {
            select: {
              totalAmount: true,
            },
          }
        },
        skip,
        take: limit,
        orderBy: { customerName: 'asc' },
      }),
      prisma.customer.count({ where }),
    ])

    // Calculate total purchases for each customer
    const formattedCustomers = customers.map(customer => ({
      ...customer,
      totalPurchases: customer.sales.reduce((sum, sale) => sum + (sale.totalAmount / 100), 0),
      sales: undefined, // Remove sales data from response
    }))

    return NextResponse.json({
      success: true,
      data: formattedCustomers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching customers:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/customers - Create new customer
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Check if customer with same email already exists
    if (body.customerEmail) {
      const existingCustomer = await prisma.customer.findFirst({
        where: { customerEmail: body.customerEmail }
      })

      if (existingCustomer) {
        return NextResponse.json(
          { success: false, error: 'Customer dengan email ini sudah ada' },
          { status: 400 }
        )
      }
    }

    const customer = await prisma.customer.create({
      data: {
        customerName: body.customerName,
        customerEmail: body.customerEmail || null,
        customerPhone: body.customerPhone || null,
        customerAddress: body.customerAddress || null,
        customerCity: body.customerCity || null,
        customerCountry: body.customerCountry || null,
      },
      include: {
        _count: {
          select: {
            sales: true,
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: { ...customer, totalPurchases: 0 },
      message: 'Customer berhasil dibuat',
    })
  } catch (error) {
    console.error('Error creating customer:', error)

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}