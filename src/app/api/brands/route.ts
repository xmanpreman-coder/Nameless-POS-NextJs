import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const brandSchema = z.object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().min(1, "Slug is required"),
    image: z.string().optional(),
    description: z.string().optional(),
})

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const search = searchParams.get("search") || ""

        const where = search ? {
            OR: [
                { name: { contains: search } },
                { slug: { contains: search } },
            ]
        } : {}

        const brands = await prisma.brand.findMany({
            where,
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { products: true }
                }
            }
        })

        return NextResponse.json(brands)
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch brands" },
            { status: 500 }
        )
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const validatedData = brandSchema.parse(body)

        const brand = await prisma.brand.create({
            data: validatedData,
        })

        return NextResponse.json(brand, { status: 201 })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Validation failed", details: error.errors },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: "Failed to create brand" },
            { status: 500 }
        )
    }
}
