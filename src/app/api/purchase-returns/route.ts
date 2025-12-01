import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search') || ''
        const skip = (page - 1) * limit

        const where: any = {}

        if (search) {
            where.OR = [
                { reference: { contains: search } },
                { supplierName: { contains: search } },
            ]
        }

        const [returns, total] = await Promise.all([
            prisma.purchaseReturn.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    purchase: true,
                    returnDetails: {
                        include: {
                            product: true,
                        },
                    },
                },
            }),
            prisma.purchaseReturn.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: returns,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Error fetching purchase returns:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch purchase returns' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { purchaseId, reason, status, returnItems } = body

        if (!purchaseId || !returnItems || returnItems.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Invalid return data' },
                { status: 400 }
            )
        }

        const purchase = await prisma.purchase.findUnique({
            where: { id: purchaseId },
            include: { purchaseDetails: true },
        })

        if (!purchase) {
            return NextResponse.json(
                { success: false, error: 'Purchase not found' },
                { status: 404 }
            )
        }

        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
        const count = await prisma.purchaseReturn.count()
        const reference = `PR-${dateStr}-${(count + 1).toString().padStart(4, '0')}`

        const totalAmount = returnItems.reduce(
            (sum: number, item: any) => sum + item.quantity * item.unitCost,
            0
        )

        const purchaseReturn = await prisma.$transaction(async (tx) => {
            const newReturn = await tx.purchaseReturn.create({
                data: {
                    date: new Date(),
                    reference,
                    purchaseId,
                    supplierId: purchase.supplierId,
                    supplierName: purchase.supplierName || '',
                    totalAmount,
                    reason,
                    status,
                    returnDetails: {
                        create: returnItems.map((item: any) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            unitCost: item.unitCost,
                            totalCost: item.quantity * item.unitCost,
                        })),
                    },
                },
                include: {
                    returnDetails: true,
                },
            })

            // Update stock (decrease) if status is Approved
            if (status === 'Approved') {
                for (const item of returnItems) {
                    await tx.product.update({
                        where: { id: item.productId },
                        data: {
                            productQuantity: {
                                decrement: item.quantity,
                            },
                        },
                    })
                }
            }

            return newReturn
        })

        return NextResponse.json({ success: true, data: purchaseReturn })
    } catch (error) {
        console.error('Error creating purchase return:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create purchase return' },
            { status: 500 }
        )
    }
}
