import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { adjustmentSchema } from '@/lib/validations'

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
                    { product: { productName: { contains: search } } },
                ],
            }
            : {}

        const [adjustments, total] = await Promise.all([
            prisma.adjustment.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    product: true,
                },
            }),
            prisma.adjustment.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: adjustments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Error fetching adjustments:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch adjustments' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const validation = adjustmentSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data
        const date = new Date(data.date)

        // Generate a base reference for this batch
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
        const baseRef = `ADJ-${dateStr}`

        // Use transaction to ensure data integrity
        const results = await prisma.$transaction(async (tx) => {
            const createdAdjustments = []

            for (let i = 0; i < data.adjustedProducts.length; i++) {
                const item = data.adjustedProducts[i]

                // Generate unique reference for each item
                // We need to be careful with concurrency here, but for now let's use a random suffix or count
                // A better way is to count existing adjustments for today, but let's keep it simple
                const randomSuffix = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
                const reference = `${baseRef}-${randomSuffix}-${i + 1}`

                // 1. Create Adjustment Record
                const adjustment = await tx.adjustment.create({
                    data: {
                        date: date,
                        reference: reference,
                        productId: item.productId,
                        quantity: item.type === 'add' ? item.quantity : -item.quantity,
                        type: item.type === 'add' ? 'Addition' : 'Subtraction',
                        notes: data.note,
                    },
                })

                // 2. Update Product Stock
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        productQuantity: {
                            increment: item.type === 'add' ? item.quantity : -item.quantity,
                        },
                    },
                })

                createdAdjustments.push(adjustment)
            }

            return createdAdjustments
        })

        return NextResponse.json({ success: true, data: results })
    } catch (error) {
        console.error('Error creating adjustment:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create adjustment' },
            { status: 500 }
        )
    }
}
