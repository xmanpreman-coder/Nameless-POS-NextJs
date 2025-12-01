import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const customerSchema = z.object({
    customerName: z.string().min(1),
    customerEmail: z.string().email().optional().or(z.literal("")),
    customerPhone: z.string().optional(),
    customerAddress: z.string().optional(),
    customerCity: z.string().optional(),
    customerCountry: z.string().optional(),
})

// GET /api/customers/[id] - Get single customer
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idParam } = await params
        const id = parseInt(idParam)

        if (isNaN(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid customer ID' },
                { status: 400 }
            )
        }

        const customer = await prisma.customer.findUnique({
            where: { id },
            include: {
                sales: {
                    take: 10,
                    orderBy: { createdAt: 'desc' }
                }
            }
        })

        if (!customer) {
            return NextResponse.json(
                { success: false, error: 'Customer not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({
            success: true,
            data: customer,
        })
    } catch (error) {
        console.error('Error fetching customer:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// PUT /api/customers/[id] - Update customer
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idParam } = await params
        const id = parseInt(idParam)

        if (isNaN(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid customer ID' },
                { status: 400 }
            )
        }

        const body = await request.json()

        // Validate input
        const validatedData = customerSchema.parse(body)

        // Check if customer exists
        const existingCustomer = await prisma.customer.findUnique({
            where: { id }
        })

        if (!existingCustomer) {
            return NextResponse.json(
                { success: false, error: 'Customer not found' },
                { status: 404 }
            )
        }

        const customer = await prisma.customer.update({
            where: { id },
            data: validatedData,
        })

        return NextResponse.json({
            success: true,
            data: customer,
            message: 'Customer berhasil diupdate',
        })
    } catch (error) {
        console.error('Error updating customer:', error)

        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { success: false, error: 'Validation error', details: error.errors },
                { status: 400 }
            )
        }

        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// DELETE /api/customers/[id] - Delete customer
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idParam } = await params
        const id = parseInt(idParam)

        if (isNaN(id)) {
            return NextResponse.json(
                { success: false, error: 'Invalid customer ID' },
                { status: 400 }
            )
        }

        // Check if customer exists
        const existingCustomer = await prisma.customer.findUnique({
            where: { id }
        })

        if (!existingCustomer) {
            return NextResponse.json(
                { success: false, error: 'Customer not found' },
                { status: 404 }
            )
        }

        // Check if customer has any sales
        const sales = await prisma.sale.findFirst({
            where: { customerId: id }
        })

        if (sales) {
            return NextResponse.json(
                { success: false, error: 'Cannot delete customer with existing sales' },
                { status: 400 }
            )
        }

        // Delete the customer
        await prisma.customer.delete({
            where: { id }
        })

        return NextResponse.json({
            success: true,
            message: 'Customer berhasil dihapus',
        })
    } catch (error) {
        console.error('Error deleting customer:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
