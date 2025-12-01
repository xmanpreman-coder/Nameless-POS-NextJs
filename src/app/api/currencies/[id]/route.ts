import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { currencySchema } from '@/lib/validations'

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: idString } = await params
        const id = parseInt(idString)
        const currency = await prisma.currency.findUnique({
            where: { id },
        })

        if (!currency) {
            return NextResponse.json(
                { success: false, error: 'Currency not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ success: true, data: currency })
    } catch (error) {
        console.error('Error fetching currency:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch currency' },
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
        const validation = currencySchema.safeParse(body)

        if (!validation.success) {
            return NextResponse.json(
                { success: false, error: validation.error.errors[0].message },
                { status: 400 }
            )
        }

        const data = validation.data

        const currency = await prisma.currency.update({
            where: { id },
            data: {
                name: data.name,
                code: data.code.toUpperCase(),
                symbol: data.symbol,
                position: data.position,
            },
        })

        return NextResponse.json({ success: true, data: currency })
    } catch (error) {
        console.error('Error updating currency:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to update currency' },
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

        await prisma.currency.delete({
            where: { id },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error deleting currency:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to delete currency' },
            { status: 500 }
        )
    }
}
