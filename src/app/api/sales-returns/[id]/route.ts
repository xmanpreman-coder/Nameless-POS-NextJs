import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)

        // Fetch return details
        const saleReturn = await prisma.saleReturn.findUnique({
            where: { id },
            include: { returnDetails: true },
        })

        if (!saleReturn) {
            return NextResponse.json(
                { success: false, error: 'Return not found' },
                { status: 404 }
            )
        }

        // Delete with stock reversion
        await prisma.$transaction(async (tx) => {
            // Revert stock if it was approved
            if (saleReturn.status === 'Approved') {
                for (const detail of saleReturn.returnDetails) {
                    await tx.product.update({
                        where: { id: detail.productId },
                        data: {
                            productQuantity: {
                                decrement: detail.quantity,
                            },
                        },
                    })
                }
            }

            // Delete details
            await tx.saleReturnDetail.deleteMany({
                where: { returnId: id },
            })

            // Delete return
            await tx.saleReturn.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting sale return:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete sale return' },
            { status: 500 }
        )
    }
}
