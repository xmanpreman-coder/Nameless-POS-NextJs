import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { saleSchema } from '@/lib/validations'
import { z } from 'zod'

// Helper function to generate reference ID
function generateReference(): string {
  const timestamp = Date.now()
  const random = Math.floor(Math.random() * 1000)
  return `SL-${timestamp}-${random.toString().padStart(3, '0')}`
}

// Helper function to calculate sale totals
function calculateSaleTotals(saleDetails: any[], taxPercentage: number, discountPercentage: number, shippingAmount: number) {
  const subtotal = saleDetails.reduce((sum, detail) => {
    const itemSubtotal = detail.quantity * detail.price
    const itemDiscount = detail.productDiscountType === 'percentage' 
      ? (itemSubtotal * detail.productDiscountAmount / 100)
      : detail.productDiscountAmount
    return sum + (itemSubtotal - itemDiscount)
  }, 0)

  const discountAmount = discountPercentage > 0 ? (subtotal * discountPercentage / 100) : 0
  const taxableAmount = subtotal - discountAmount
  const taxAmount = taxPercentage > 0 ? (taxableAmount * taxPercentage / 100) : 0
  const totalAmount = taxableAmount + taxAmount + shippingAmount

  return {
    subtotal: Math.round(subtotal * 100), // Convert to cents
    discountAmount: Math.round(discountAmount * 100),
    taxAmount: Math.round(taxAmount * 100),
    shippingAmount: Math.round(shippingAmount * 100),
    totalAmount: Math.round(totalAmount * 100),
  }
}

// GET /api/sales - Get all sales with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || undefined
    const dateFrom = searchParams.get('dateFrom') || undefined
    const dateTo = searchParams.get('dateTo') || undefined
    const customerId = searchParams.get('customerId') ? parseInt(searchParams.get('customerId')!) : undefined
    const status = searchParams.get('status') || undefined
    const paymentStatus = searchParams.get('paymentStatus') || undefined

    const where: any = {}

    if (search) {
      where.OR = [
        { reference: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (dateFrom || dateTo) {
      where.date = {}
      if (dateFrom) where.date.gte = new Date(dateFrom)
      if (dateTo) where.date.lte = new Date(dateTo)
    }

    if (customerId) where.customerId = customerId
    if (status) where.status = status
    if (paymentStatus) where.paymentStatus = paymentStatus

    const skip = (page - 1) * limit

    const [sales, total] = await Promise.all([
      prisma.sale.findMany({
        where,
        include: {
          customer: true,
          saleDetails: {
            include: {
              product: true,
            }
          },
          salePayments: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.sale.count({ where }),
    ])

    // Convert prices from cents to rupiah
    const formattedSales = sales.map(sale => ({
      ...sale,
      taxAmount: sale.taxAmount / 100,
      discountAmount: sale.discountAmount / 100,
      shippingAmount: sale.shippingAmount / 100,
      totalAmount: sale.totalAmount / 100,
      paidAmount: sale.paidAmount / 100,
      dueAmount: sale.dueAmount / 100,
      saleDetails: sale.saleDetails.map(detail => ({
        ...detail,
        price: detail.price / 100,
        unitPrice: detail.unitPrice / 100,
        subTotal: detail.subTotal / 100,
        productDiscountAmount: detail.productDiscountAmount / 100,
        productTaxAmount: detail.productTaxAmount / 100,
      })),
      salePayments: sale.salePayments.map(payment => ({
        ...payment,
        amount: payment.amount / 100,
      })),
    }))

    return NextResponse.json({
      success: true,
      data: formattedSales,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching sales:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/sales - Create new sale (POS)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = saleSchema.parse(body)

    // Start transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Calculate totals
      const totals = calculateSaleTotals(
        validatedData.saleDetails,
        validatedData.taxPercentage,
        validatedData.discountPercentage,
        validatedData.shippingAmount
      )

      // Create sale
      const sale = await prisma.sale.create({
        data: {
          date: new Date(),
          reference: generateReference(),
          customerId: validatedData.customerId,
          customerName: validatedData.customerName,
          taxPercentage: validatedData.taxPercentage,
          taxAmount: totals.taxAmount,
          discountPercentage: validatedData.discountPercentage,
          discountAmount: totals.discountAmount,
          shippingAmount: totals.shippingAmount,
          totalAmount: totals.totalAmount,
          paidAmount: totals.totalAmount, // Assume fully paid for POS
          dueAmount: 0,
          status: 'Completed',
          paymentStatus: 'Paid',
          paymentMethod: validatedData.paymentMethod,
          note: validatedData.note,
        },
      })

      // Create sale details and update product quantities
      for (const detail of validatedData.saleDetails) {
        // Check product availability
        const product = await prisma.product.findUnique({
          where: { id: detail.productId }
        })

        if (!product) {
          throw new Error(`Product with ID ${detail.productId} not found`)
        }

        if (product.productQuantity < detail.quantity) {
          throw new Error(`Insufficient stock for ${product.productName}. Available: ${product.productQuantity}, Required: ${detail.quantity}`)
        }

        // Calculate detail totals
        const itemSubtotal = detail.quantity * detail.price
        const itemDiscount = detail.productDiscountType === 'percentage' 
          ? (itemSubtotal * detail.productDiscountAmount / 100)
          : detail.productDiscountAmount
        const finalSubtotal = itemSubtotal - itemDiscount

        // Create sale detail
        await prisma.saleDetail.create({
          data: {
            saleId: sale.id,
            productId: detail.productId,
            productSku: product.productSku,
            quantity: detail.quantity,
            price: Math.round(detail.price * 100),
            unitPrice: Math.round(detail.price * 100),
            subTotal: Math.round(finalSubtotal * 100),
            productDiscountAmount: Math.round(detail.productDiscountAmount * 100),
            productDiscountType: detail.productDiscountType,
            productTaxAmount: 0, // Will be calculated if needed
          },
        })

        // Update product quantity
        await prisma.product.update({
          where: { id: detail.productId },
          data: {
            productQuantity: {
              decrement: detail.quantity
            }
          }
        })
      }

      // Create payment record for POS (full payment)
      await prisma.salePayment.create({
        data: {
          saleId: sale.id,
          amount: totals.totalAmount,
          date: new Date(),
          reference: `PAY-${sale.reference}`,
          paymentMethod: validatedData.paymentMethod,
          note: 'POS Payment',
        },
      })

      return sale
    })

    return NextResponse.json({
      success: true,
      data: result,
      message: 'Transaksi berhasil disimpan',
    })
  } catch (error) {
    console.error('Error creating sale:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof Error && error.message.includes('Insufficient stock')) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}