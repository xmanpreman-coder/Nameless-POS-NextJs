import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// PUT /api/categories/[id]
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const body = await request.json()
        const { id: idString } = await params
        const id = parseInt(idString)

        const category = await prisma.category.update({
            where: { id },
            data: {
                categoryName: body.categoryName,
                categoryCode: body.categoryCode || null,
                description: body.description || null,
            }
        })

        return NextResponse.json({
            success: true,
            category,
            message: 'Category updated successfully'
        })
    } catch (error) {
        console.error('Error updating category:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// DELETE /api/categories/[id]
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)

        await prisma.category.delete({
            where: { id }
        })

        return NextResponse.json({
            success: true,
            message: 'Category deleted successfully'
        })
    } catch (error) {
        console.error('Error deleting category:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
