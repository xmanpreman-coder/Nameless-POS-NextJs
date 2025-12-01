import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const adjustment = await prisma.adjustment.findUnique({
            where: { id },
            include: {
                product: true,
            },
        })

        if (!adjustment) {
            return NextResponse.json(
                { success: false, error: 'Adjustment not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: adjustment })
    } catch (error) {
        console.error('Error fetching adjustment:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch adjustment' },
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

        await prisma.$transaction(async (tx) => {
            // 1. Fetch adjustment to get details
            const adjustment = await tx.adjustment.findUnique({
                where: { id },
            })

            if (!adjustment) {
                throw new Error('Adjustment not found')
            }

            // 2. Revert stock change
            // If it was an addition (positive quantity), we subtract it
            // If it was a subtraction (negative quantity), we add it (subtracting a negative)
            await tx.product.update({
                where: { id: adjustment.productId },
                data: {
                    productQuantity: {
                        decrement: adjustment.quantity,
                    },
                },
            })

            // 3. Delete adjustment
            await tx.adjustment.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting adjustment:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete adjustment' },
            { status: 500 }
        )
    }
}
