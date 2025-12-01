import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
    try {
        const settings = await prisma.setting.findMany()

        // Convert to key-value object
        const settingsObj: Record<string, string> = {}
        settings.forEach(setting => {
            settingsObj[setting.key] = setting.value
        })

        return NextResponse.json({
            success: true,
            data: settingsObj,
        })
    } catch (error) {
        console.error('Error fetching settings:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to fetch settings' },
            { status: 500 }
        )
    }
}

export async function PUT(req: NextRequest) {
    try {
        const body = await req.json()

        // Update or create settings
        await prisma.$transaction(
            Object.entries(body).map(([key, value]) =>
                prisma.setting.upsert({
                    where: { key },
                    update: { value: value as string },
                    create: { key, value: value as string },
                })
            )
        )

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error updating settings:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to update settings' },
            { status: 500 }
        )
    }
}
