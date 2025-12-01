import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const sale = await prisma.sale.findUnique({
            where: { id },
            include: {
                saleDetails: {
                    include: {
                        product: true,
                    },
                },
                customer: true,
            },
        })

        if (!sale) {
            return NextResponse.json(
                { success: false, error: 'Sale not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: sale })
    } catch (error) {
        console.error('Error fetching sale:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch sale' },
            { status: 500 }
        )
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)

        const sale = await prisma.sale.findUnique({
            where: { id },
            include: { saleDetails: true },
        })

        if (!sale) {
            return NextResponse.json(
                { success: false, error: 'Sale not found' },
                { status: 404 }
            )
        }

        // Delete with stock reversion
        await prisma.$transaction(async (tx) => {
            // Revert stock
            for (const detail of sale.saleDetails) {
                await tx.product.update({
                    where: { id: detail.productId },
                    data: {
                        productQuantity: {
                            increment: detail.quantity,
                        },
                    },
                })
            }

            // Delete payments
            await tx.salePayment.deleteMany({
                where: { saleId: id },
            })

            // Delete details
            await tx.saleDetail.deleteMany({
                where: { saleId: id },
            })

            // Delete sale
            await tx.sale.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting sale:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete sale' },
            { status: 500 }
        )
    }
}
