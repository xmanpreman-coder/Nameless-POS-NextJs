import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const brandSchema = z.object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().min(1, "Slug is required"),
    image: z.string().optional(),
    description: z.string().optional(),
})

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const brand = await prisma.brand.findUnique({
            where: { id: parseInt(id) },
            include: {
                _count: {
                    select: { products: true }
                }
            }
        })

        if (!brand) {
            return NextResponse.json(
                { error: "Brand not found" },
                { status: 404 }
            )
        }

        return NextResponse.json(brand)
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch brand" },
            { status: 500 }
        )
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const body = await request.json()
        const validatedData = brandSchema.parse(body)

        const brand = await prisma.brand.update({
            where: { id: parseInt(id) },
            data: validatedData,
        })

        return NextResponse.json(brand)
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation failed", details: error.errors },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: "Failed to update brand" },
            { status: 500 }
        )
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        await prisma.brand.delete({
            where: { id: parseInt(id) },
        })

        return NextResponse.json(
            { message: "Brand deleted successfully" },
            { status: 200 }
        )
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to delete brand" },
            { status: 500 }
        )
    }
}
