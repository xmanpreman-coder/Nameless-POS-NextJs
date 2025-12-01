import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)

        const purchaseReturn = await prisma.purchaseReturn.findUnique({
            where: { id },
            include: { returnDetails: true },
        })

        if (!purchaseReturn) {
            return NextResponse.json(
                { success: false, error: 'Return not found' },
                { status: 404 }
            )
        }

        await prisma.$transaction(async (tx) => {
            // Revert stock if it was approved (increment back)
            if (purchaseReturn.status === 'Approved') {
                for (const detail of purchaseReturn.returnDetails) {
                    await tx.product.update({
                        where: { id: detail.productId },
                        data: {
                            productQuantity: {
                                increment: detail.quantity,
                            },
                        },
                    })
                }
            }

            await tx.purchaseReturnDetail.deleteMany({
                where: { returnId: id },
            })

            await tx.purchaseReturn.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting purchase return:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete purchase return' },
            { status: 500 }
        )
    }
}
