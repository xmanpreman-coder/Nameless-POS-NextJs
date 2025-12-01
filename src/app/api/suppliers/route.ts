import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { supplierSchema } from '@/lib/validations'
import { z } from 'zod'

// GET /api/suppliers - Get all suppliers
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || undefined

    const where: any = {}

    if (search) {
      where.OR = [
        { supplierName: { contains: search, mode: 'insensitive' } },
        { supplierEmail: { contains: search, mode: 'insensitive' } },
        { supplierPhone: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ]
    }

    const skip = (page - 1) * limit

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        include: {
          _count: {
            select: { 
              purchases: true,
            }
          },
          purchases: {
            select: {
              totalAmount: true,
            },
            where: {
              status: 'Completed'
            }
          }
        },
        skip,
        take: limit,
        orderBy: { supplierName: 'asc' },
      }),
      prisma.supplier.count({ where }),
    ])

    // Calculate total purchases for each supplier
    const formattedSuppliers = suppliers.map(supplier => ({
      ...supplier,
      totalPurchases: supplier.purchases.reduce((sum, purchase) => sum + (purchase.totalAmount / 100), 0),
      purchases: undefined, // Remove purchases data from response
    }))

    return NextResponse.json({
      success: true,
      data: formattedSuppliers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching suppliers:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/suppliers - Create new supplier
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = supplierSchema.parse(body)

    // Check if supplier with same email already exists
    const existingSupplier = await prisma.supplier.findFirst({
      where: { supplierEmail: validatedData.supplierEmail }
    })

    if (existingSupplier) {
      return NextResponse.json(
        { success: false, error: 'Supplier dengan email ini sudah ada' },
        { status: 400 }
      )
    }

    const supplier = await prisma.supplier.create({
      data: validatedData,
      include: {
        _count: {
          select: { 
            purchases: true,
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: { ...supplier, totalPurchases: 0 },
      message: 'Supplier berhasil dibuat',
    })
  } catch (error) {
    console.error('Error creating supplier:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}