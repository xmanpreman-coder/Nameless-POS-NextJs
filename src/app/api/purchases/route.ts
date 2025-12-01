import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { purchaseSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search') || ''
        const skip = (page - 1) * limit

        const where = search
            ? {
                OR: [
                    { reference: { contains: search } },
                    { supplierName: { contains: search } },
                ],
            }
            : {}

        const [purchases, total] = await Promise.all([
            prisma.purchase.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    supplier: true,
                },
            }),
            prisma.purchase.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: purchases,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Error fetching purchases:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch purchases' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()

        // Parse date string back to Date object if needed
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

        // Generate reference if not provided
        if (!data.reference) {
            const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
            const count = await prisma.purchase.count()
            data.reference = `PUR-${dateStr}-${(count + 1).toString().padStart(4, '0')}`
        }

        // Calculate totals
        const subtotal = data.purchaseDetails.reduce((acc, item) => acc + (item.quantity * item.unitCost), 0)
        const taxAmount = (subtotal * data.taxPercentage) / 100
        const discountAmount = (subtotal * data.discountPercentage) / 100
        const totalAmount = subtotal + taxAmount + data.shippingAmount - discountAmount

        // Use transaction to ensure data integrity
        const purchase = await prisma.$transaction(async (tx) => {
            // 1. Create Purchase
            const newPurchase = await tx.purchase.create({
                data: {
                    date: data.date,
                    reference: data.reference!,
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

            // 2. Update Product Stock (if status is Received)
            if (data.status === 'Received') {
                for (const detail of data.purchaseDetails) {
                    await tx.product.update({
                        where: { id: detail.productId },
                        data: {
                            productQuantity: {
                                increment: detail.quantity,
                            },
                            // Optionally update cost price if needed, but let's keep it simple for now
                            // productCost: detail.unitCost 
                        },
                    })
                }
            }

            return newPurchase
        })

        return NextResponse.json({ success: true, data: purchase })
    } catch (error) {
        console.error('Error creating purchase:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create purchase' },
            { status: 500 }
        )
    }
}
