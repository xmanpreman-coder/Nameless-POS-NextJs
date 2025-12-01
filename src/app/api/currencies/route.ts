import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { currencySchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
    try {
        const currencies = await prisma.currency.findMany({
            orderBy: { name: 'asc' },
        })

        return NextResponse.json({
            success: true,
            data: currencies,
        })
    } catch (error) {
        console.error('Error fetching currencies:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch currencies' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const validation = currencySchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        // Check if code already exists
        const existing = await prisma.currency.findUnique({
            where: { code: data.code.toUpperCase() },
        })

        if (existing) {
            return NextResponse.json(
                { success: false, error: 'Currency code already exists' },
                { status: 400 }
            )
        }

        const currency = await prisma.currency.create({
            data: {
                name: data.name,
                code: data.code.toUpperCase(),
                symbol: data.symbol,
                position: data.position,
            },
        })

        return NextResponse.json({ success: true, data: currency })
    } catch (error) {
        console.error('Error creating currency:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to create currency' },
            { status: 500 }
        )
    }
}
