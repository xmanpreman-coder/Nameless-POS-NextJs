import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { expenseSchema } from '@/lib/validations'

const EXPENSE_CATEGORIES = [
    'Rent', 'Utilities', 'Salaries', 'Marketing', 'Office Supplies',
    'Maintenance', 'Transportation', 'Insurance', 'Taxes', 'Other'
]

export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search') || ''
        const category = searchParams.get('category') || ''
        const dateFrom = searchParams.get('dateFrom') || ''
        const dateTo = searchParams.get('dateTo') || ''
        const skip = (page - 1) * limit

        const where: any = {}

        if (search) {
            where.OR = [
                { reference: { contains: search } },
                { details: { contains: search } },
            ]
        }

        if (category) {
            where.categoryName = category
        }

        if (dateFrom || dateTo) {
            where.date = {}
            if (dateFrom) where.date.gte = new Date(dateFrom)
            if (dateTo) where.date.lte = new Date(dateTo)
        }

        const [expenses, total] = await Promise.all([
            prisma.expense.findMany({
                where,
                skip,
                take: limit,
                orderBy: { date: 'desc' },
            }),
            prisma.expense.count({ where }),
        ])

        return NextResponse.json({
            success: true,
            data: expenses,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch (error) {
        console.error('Error fetching expenses:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch expenses' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const validation = expenseSchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        // Generate reference
        const dateStr = new Date(data.date).toISOString().slice(0, 10).replace(/-/g, '')
        const count = await prisma.expense.count()
        const reference = `EXP-${dateStr}-${(count + 1).toString().padStart(4, '0')}`

        // Get category name
        const categoryName = EXPENSE_CATEGORIES[data.expenseCategoryId - 1] || 'Other'

        const expense = await prisma.expense.create({
            data: {
                date: new Date(data.date),
                reference,
                categoryId: data.expenseCategoryId,
                categoryName,
                amount: data.amount,
                details: data.details,
            },
        })

        return NextResponse.json({ success: true, data: expense })
    } catch (error) {
        console.error('Error creating expense:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create expense' },
            { status: 500 }
        )
    }
}
