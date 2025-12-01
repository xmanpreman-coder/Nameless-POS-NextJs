import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { purchaseSchema } from '@/lib/validations'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const purchase = await prisma.purchase.findUnique({
            where: { id },
            include: {
                supplier: true,
                purchaseDetails: {
                    include: {
                        product: true,
                    },
                },
            },
        })

        if (!purchase) {
            return NextResponse.json(
                { success: false, error: 'Purchase not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: purchase })
    } catch (error) {
        console.error('Error fetching purchase:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch purchase' },
            { status: 500 }
        )
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const body = await req.json()

        // Parse date string back to Date object
        if (typeof body.date === 'string') {
            body.date = new Date(body.date)
        }

        const validation = purchaseSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        // Calculate totals
        const subtotal = data.purchaseDetails.reduce((acc, item) => acc + (item.quantity * item.unitCost), 0)
        const taxAmount = (subtotal * data.taxPercentage) / 100
        const discountAmount = (subtotal * data.discountPercentage) / 100
        const totalAmount = subtotal + taxAmount + data.shippingAmount - discountAmount

        // Transaction for update
        const updatedPurchase = await prisma.$transaction(async (tx) => {
            // 1. Fetch existing purchase to handle stock reversion
            const existingPurchase = await tx.purchase.findUnique({
                where: { id },
                include: { purchaseDetails: true },
            })

            if (!existingPurchase) {
                throw new Error('Purchase not found')
            }

            // 2. Revert stock from existing purchase if it was Received
            if (existingPurchase.status === 'Received') {
                for (const detail of existingPurchase.purchaseDetails) {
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

            // 3. Delete existing details
            await tx.purchaseDetail.deleteMany({
                where: { purchaseId: id },
            })

            // 4. Update Purchase record
            const purchase = await tx.purchase.update({
                where: { id },
                data: {
                    date: data.date,
                    reference: data.reference,
                    supplierId: data.supplierId,
                    supplierName: data.supplierName,
                    status: data.status,
                    totalAmount: totalAmount,
                    taxPercentage: data.taxPercentage,
                    taxAmount: taxAmount,
                    discountAmount: discountAmount,
                    shippingAmount: data.shippingAmount,
                    notes: data.note,
                    purchaseDetails: {
                        create: data.purchaseDetails.map((detail) => ({
                            productId: detail.productId,
                            quantity: detail.quantity,
                            unitCost: detail.unitCost,
                            totalCost: detail.quantity * detail.unitCost,
                        })),
                    },
                },
            })

            // 5. Apply new stock if status is Received
            if (data.status === 'Received') {
                for (const detail of data.purchaseDetails) {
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

            return purchase
        })

        return NextResponse.json({ success: true, data: updatedPurchase })
    } catch (error) {
        console.error('Error updating purchase:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to update purchase' },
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
            // 1. Fetch purchase to check status and details
            const purchase = await tx.purchase.findUnique({
                where: { id },
                include: { purchaseDetails: true },
            })

            if (!purchase) {
                throw new Error('Purchase not found')
            }

            // 2. Revert stock if status was Received
            if (purchase.status === 'Received') {
                for (const detail of purchase.purchaseDetails) {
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

            // 3. Delete details
            await tx.purchaseDetail.deleteMany({
                where: { purchaseId: id },
            })

            // 4. Delete purchase
            await tx.purchase.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting purchase:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete purchase' },
            { status: 500 }
        )
    }
}
