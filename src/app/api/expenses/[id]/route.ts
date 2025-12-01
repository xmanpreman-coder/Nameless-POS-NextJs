import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { expenseSchema } from '@/lib/validations'

const EXPENSE_CATEGORIES = [
    'Rent', 'Utilities', 'Salaries', 'Marketing', 'Office Supplies',
    'Maintenance', 'Transportation', 'Insurance', 'Taxes', 'Other'
]

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const expense = await prisma.expense.findUnique({
            where: { id },
        })

        if (!expense) {
            return NextResponse.json(
                { success: false, error: 'Expense not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: expense })
    } catch (error) {
        console.error('Error fetching expense:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch expense' },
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
        const validation = expenseSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data
        const categoryName = EXPENSE_CATEGORIES[data.expenseCategoryId - 1] || 'Other'

        const expense = await prisma.expense.update({
            where: { id },
            data: {
                date: new Date(data.date),
                categoryId: data.expenseCategoryId,
                categoryName,
                amount: data.amount,
                details: data.details,
            },
        })

        return NextResponse.json({ success: true, data: expense })
    } catch (error) {
        console.error('Error updating expense:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to update expense' },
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

        await prisma.expense.delete({
            where: { id },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting expense:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete expense' },
            { status: 500 }
        )
    }
}
