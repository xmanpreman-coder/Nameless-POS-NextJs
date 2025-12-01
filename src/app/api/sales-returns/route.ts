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
                { customerName: { contains: search } },
            ]
        }

        const [returns, total] = await Promise.all([
            prisma.saleReturn.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    sale: true,
                    returnDetails: {
                        include: {
                            product: true,
                        },
                    },
                },
            }),
            prisma.saleReturn.count({ where }),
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
        console.error('Error fetching sale returns:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch sale returns' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { saleId, reason, status, returnItems } = body

        if (!saleId || !returnItems || returnItems.length === 0) {
            return NextResponse.json(
                { success: false, error: 'Invalid return data' },
                { status: 400 }
            )
        }

        // Fetch sale details
        const sale = await prisma.sale.findUnique({
            where: { id: saleId },
            include: { saleDetails: true },
        })

        if (!sale) {
            return NextResponse.json(
                { success: false, error: 'Sale not found' },
                { status: 404 }
            )
        }

        // Generate reference
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
        const count = await prisma.saleReturn.count()
        const reference = `SR-${dateStr}-${(count + 1).toString().padStart(4, '0')}`

        // Calculate total
        const totalAmount = returnItems.reduce(
            (sum: number, item: any) => sum + item.quantity * item.unitPrice,
            0
        )

        // Create return with transaction
        const saleReturn = await prisma.$transaction(async (tx) => {
            const newReturn = await tx.saleReturn.create({
                data: {
                    date: new Date(),
                    reference,
                    saleId,
                    customerId: sale.customerId,
                    customerName: sale.customerName,
                    totalAmount,
                    reason,
                    status,
                    returnDetails: {
                        create: returnItems.map((item: any) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            unitPrice: item.unitPrice,
                            totalPrice: item.quantity * item.unitPrice,
                        })),
                    },
                },
                include: {
                    returnDetails: true,
                },
            })

            // Update stock (increase) if status is Approved
            if (status === 'Approved') {
                for (const item of returnItems) {
                    await tx.product.update({
                        where: { id: item.productId },
                        data: {
                            productQuantity: {
                                increment: item.quantity,
                            },
                        },
                    })
                }
            }

            return newReturn
        })

        return NextResponse.json({ success: true, data: saleReturn })
    } catch (error) {
        console.error('Error creating sale return:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create sale return' },
            { status: 500 }
        )
    }
}
