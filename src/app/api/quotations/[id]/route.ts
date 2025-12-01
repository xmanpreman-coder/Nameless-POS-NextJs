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

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const quotation = await prisma.quotation.findUnique({
            where: { id },
            include: {
                customer: true,
                quotationDetails: {
                    include: {
                        product: true,
                    },
                },
            },
        })

        if (!quotation) {
            return NextResponse.json(
                { success: false, error: 'Quotation not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: quotation })
    } catch (error) {
        console.error('Error fetching quotation:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch quotation' },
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
        const validation = quotationSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        // Calculate amounts
        const subtotal = data.quotationDetails.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0
        )
        const taxAmount = Math.round((subtotal * data.taxPercentage) / 100)
        const discountAmount = Math.round((subtotal * data.discountPercentage) / 100)
        const totalAmount = subtotal + taxAmount - discountAmount + data.shippingAmount

        await prisma.$transaction(async (tx) => {
            // Delete old details
            await tx.quotationDetail.deleteMany({
                where: { quotationId: id },
            })

            // Update quotation
            await tx.quotation.update({
                where: { id },
                data: {
                    date: new Date(data.date),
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
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating quotation:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to update quotation' },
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
            await tx.quotationDetail.deleteMany({
                where: { quotationId: id },
            })
            await tx.quotation.delete({
                where: { id },
            })
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting quotation:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete quotation' },
            { status: 500 }
        )
    }
}
