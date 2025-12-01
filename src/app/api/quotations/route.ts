import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const quotationDetailSchema = z.object({
    productId: z.number(),
    quantity: z.number(),
    unitPrice: z.number(),
})

const quotationSchema = z.object({
    date: z.string(),
    customerId: z.number().optional(),
    customerName: z.string(),
    status: z.enum(['Sent', 'Accepted', 'Rejected']),
    taxPercentage: z.number(),
    discountPercentage: z.number(),
    shippingAmount: z.number(),
    note: z.string().optional(),
    quotationDetails: z.array(quotationDetailSchema),
})

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search') || ''
        const status = searchParams.get('status') || ''
        const skip = (page - 1) * limit

        const where: any = {}

        if (search) {
            where.OR = [
                { reference: { contains: search } },
                { customerName: { contains: search } },
            ]
        }

        if (status) {
            where.status = status
        }

        const [quotations, total] = await Promise.all([
            prisma.quotation.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    customer: true,
                },
            }),
            prisma.quotation.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: quotations,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Error fetching quotations:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch quotations' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const validation = quotationSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        // Generate reference
        const dateStr = new Date(data.date).toISOString().slice(0, 10).replace(/-/g, '')
        const count = await prisma.quotation.count()
        const reference = `QUO-${dateStr}-${(count + 1).toString().padStart(4, '0')}`

        // Calculate amounts
        const subtotal = data.quotationDetails.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0
        )
        const taxAmount = Math.round((subtotal * data.taxPercentage) / 100)
        const discountAmount = Math.round((subtotal * data.discountPercentage) / 100)
        const totalAmount = subtotal + taxAmount - discountAmount + data.shippingAmount

        const quotation = await prisma.quotation.create({
            data: {
                date: new Date(data.date),
                reference,
                customerId: data.customerId || null,
                customerName: data.customerName,
                status: data.status,
                taxPercentage: data.taxPercentage,
                taxAmount,
                discountAmount,
                shippingAmount: data.shippingAmount,
                totalAmount,
                notes: data.note,
                quotationDetails: {
                    create: data.quotationDetails.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        subTotal: item.quantity * item.unitPrice,
                    })),
                },
            },
            include: {
                quotationDetails: true,
            },
        })

        return NextResponse.json({ success: true, data: quotation })
    } catch (error) {
        console.error('Error creating quotation:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create quotation' },
            { status: 500 }
        )
    }
}
