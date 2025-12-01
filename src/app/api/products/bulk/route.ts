import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { products } = body

        if (!Array.isArray(products) || products.length === 0) {
            return NextResponse.json(
                { error: "No products data provided" },
                { status: 400 }
            )
        }

        let successCount = 0
        const errors = []

        // Process each product
        // Note: For large datasets, this should be optimized or done in background
        for (const item of products) {
            try {
                // Basic validation
                if (!item.productName || !item.productPrice) {
                    throw new Error("Missing required fields")
                }

                // Find or create category
                let categoryId = 1 // Default fallback
                if (item.categoryName) {
                    const category = await prisma.category.upsert({
                        where: { categoryCode: item.categoryName.toUpperCase().replace(/\s+/g, '_') },
                        update: {},
                        create: {
                            categoryName: item.categoryName,
                            categoryCode: item.categoryName.toUpperCase().replace(/\s+/g, '_'),
                        }
                    })
                    categoryId = category.id
                }

                // Create product
                await prisma.product.create({
                    data: {
                        productName: item.productName,
                        productCode: item.productCode || `GEN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        productPrice: Number(item.productPrice),
                        productCost: Number(item.productCost || 0),
                        productQuantity: Number(item.productQuantity || 0),
                        productStockAlert: Number(item.productStockAlert || 10),
                        categoryId: categoryId,
                        productUnit: item.productUnit || "pcs",
                        productNote: item.productNote,
                    }
                })
                successCount++
            } catch (err: any) {
                errors.push({
                    product: item.productName || "Unknown",
                    error: err.message
                })
            }
        }

        return NextResponse.json({
            count: successCount,
            errors: errors.length > 0 ? errors : undefined
        })

    } catch (error) {
        console.error("Bulk import error:", error)
        return NextResponse.json(
            { error: "Failed to process import" },
            { status: 500 }
        )
    }
}
