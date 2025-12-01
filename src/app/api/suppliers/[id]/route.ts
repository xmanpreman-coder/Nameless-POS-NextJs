import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PUT /api/suppliers/[id]
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const body = await request.json()
        const { id: idString } = await params
        const id = parseInt(idString)

        const supplier = await prisma.supplier.update({
            where: { id },
            data: {
                supplierName: body.supplierName,
                supplierCode: body.supplierCode || null,
                supplierEmail: body.supplierEmail || null,
                supplierPhone: body.supplierPhone || null,
                supplierAddress: body.supplierAddress || null,
                supplierCity: body.supplierCity || null,
                supplierCountry: body.supplierCountry || null,
            }
        })

        return NextResponse.json({
            success: true,
            supplier,
            message: 'Supplier updated successfully'
        })
    } catch (error) {
        console.error('Error updating supplier:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// DELETE /api/suppliers/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)

        await prisma.supplier.delete({
            where: { id }
        })

        return NextResponse.json({
            success: true,
            message: 'Supplier deleted successfully'
        })
    } catch (error) {
        console.error('Error deleting supplier:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
