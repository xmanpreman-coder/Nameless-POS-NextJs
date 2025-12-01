import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const quotationId = parseInt((await params).id)

        // Fetch quotation with details
        const quotation = await prisma.quotation.findUnique({
            where: { id: quotationId },
            include: {
                quotationDetails: {
                    include: {
                        product: true,
                    },
                },
            },
        })

        if (!quotation) {
            return NextResponse.json(
                { success: false, error: 'Quotation not found' },
                { status: 404 }
            )
        }

        // Generate sale reference
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
        const saleCount = await prisma.sale.count()
        const saleReference = `SAL-${dateStr}-${(saleCount + 1).toString().padStart(4, '0')}`

        // Create sale from quotation
        const sale = await prisma.$transaction(async (tx) => {
            const newSale = await tx.sale.create({
                data: {
                    saleDate: new Date(),
                    reference: saleReference,
                    customerId: quotation.customerId,
                    customerName: quotation.customerName || 'Walk-in Customer',
                    taxPercentage: quotation.taxPercentage,
                    taxAmount: quotation.taxAmount,
                    discountAmount: quotation.discountAmount,
                    shippingAmount: quotation.shippingAmount,
                    totalAmount: quotation.totalAmount,
                    paymentStatus: 'Pending',
                    paymentMethod: 'Cash',
                    notes: `Converted from Quotation: ${quotation.reference}`,
                    saleDetails: {
                        create: quotation.quotationDetails.map((detail) => ({
                            productId: detail.productId,
                            quantity: detail.quantity,
                            unitPrice: detail.unitPrice,
                            totalPrice: detail.subTotal,
                        })),
                    },
                },
                include: {
                    saleDetails: true,
                },
            })

            // Update product stock (decrease)
            for (const detail of quotation.quotationDetails) {
                await tx.product.update({
                    where: { id: detail.productId },
                    data: {
                        productQuantity: {
                            decrement: detail.quantity,
                        },
                    },
                })
            }

            // Update quotation status to Accepted
            await tx.quotation.update({
                where: { id: quotationId },
                data: { status: 'Accepted' },
            })

            return newSale
        })

        return NextResponse.json({
            success: true,
            data: sale,
            message: 'Quotation converted to sale successfully'
        })
    } catch (error) {
        console.error('Error converting quotation to sale:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to convert quotation to sale' },
            { status: 500 }
        )
    }
}
