import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Helper function to generate reference ID
function generateReference(): string {
  const timestamp = Date.now()
  const random = Math.floor(Math.random() * 1000)
  return `SL-${timestamp}-${random.toString().padStart(3, '0')}`
}

// GET /api/sales
export async function GET() {
  try {
    const sales = await prisma.sale.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    return NextResponse.json({
      success: true,
      sales
    })
  } catch (error) {
    console.error('Error fetching sales:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/sales
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Start transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Create sale
      const sale = await prisma.sale.create({
        data: {
          reference: generateReference(),
          customerId: body.customerId || null,
          customerName: body.customerName || "Walk-in Customer",
          saleDate: new Date(),
          totalAmount: body.totalAmount || 0,
          taxPercentage: body.taxPercentage || 0,
          taxAmount: body.taxAmount || 0,
          discountType: body.discountType || null,
          discountValue: body.discountValue || 0,
          discountAmount: body.discountAmount || 0,
          shippingAmount: body.shippingAmount || 0,
          paidAmount: body.totalAmount || 0,
          paymentStatus: body.paymentStatus || "Paid",
          paymentMethod: body.paymentMethod || "Cash",
          status: body.status || "Completed",
          notes: body.notes || null,
        },
      })

      // Create sale details and update product quantities
      if (body.items && Array.isArray(body.items)) {
        for (const item of body.items) {
          // Check product availability
          const product = await prisma.product.findUnique({
            where: { id: item.productId }
          })

          if (!product) {
            throw new Error(`Product with ID ${item.productId} not found`)
          }

          if (product.productQuantity < item.quantity) {
            throw new Error(`Insufficient stock for ${product.productName}`)
          }

          // Create sale detail
          await prisma.saleDetail.create({
            data: {
              saleId: sale.id,
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice || 0,
              totalPrice: (item.unitPrice || 0) * item.quantity,
            },
          })

          // Update product quantity
          await prisma.product.update({
            where: { id: item.productId },
            data: {
              productQuantity: {
                decrement: item.quantity
              }
            }
          })
        }
      }

      // Create payment record
      await prisma.salePayment.create({
        data: {
          saleId: sale.id,
          amount: body.totalAmount || 0,
          paymentDate: new Date(),
          paymentMethod: body.paymentMethod || "Cash",
          notes: "POS Payment",
        },
      })

      return sale
    })

    return NextResponse.json({
      success: true,
      sale: result,
      message: 'Sale completed successfully',
    })
  } catch (error) {
    console.error('Error creating sale:', error)

    if (error instanceof Error) {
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