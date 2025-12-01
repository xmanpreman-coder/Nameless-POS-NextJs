import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { productSchema } from '@/lib/validations'
import { z } from 'zod'

// GET /api/products/[id] - Get single product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid product ID' },
        { status: 400 }
      )
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        productImages: true,
      },
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Convert prices from cents to rupiah
    const formattedProduct = {
      ...product,
      productCost: product.productCost / 100,
      productPrice: product.productPrice / 100,
    }

    return NextResponse.json({
      success: true,
      data: formattedProduct,
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/products/[id] - Update product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid product ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    
    // Validate input
    const validatedData = productSchema.parse(body)

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Convert prices to cents
    const productData = {
      ...validatedData,
      productCost: Math.round(validatedData.productCost * 100),
      productPrice: Math.round(validatedData.productPrice * 100),
    }

    const product = await prisma.product.update({
      where: { id },
      data: productData,
      include: {
        category: true,
        productImages: true,
      },
    })

    // Convert prices back to rupiah for response
    const formattedProduct = {
      ...product,
      productCost: product.productCost / 100,
      productPrice: product.productPrice / 100,
    }

    return NextResponse.json({
      success: true,
      data: formattedProduct,
      message: 'Produk berhasil diupdate',
    })
  } catch (error) {
    console.error('Error updating product:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid product ID' },
        { status: 400 }
      )
    }

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id }
    })

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if product is used in any sales, purchases, etc.
    const [saleDetails, purchaseDetails] = await Promise.all([
      prisma.saleDetail.findFirst({ where: { productId: id } }),
      prisma.purchaseDetail.findFirst({ where: { productId: id } }),
    ])

    if (saleDetails || purchaseDetails) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete product that has been used in transactions' },
        { status: 400 }
      )
    }

    // Delete product images first
    await prisma.productImage.deleteMany({
      where: { productId: id }
    })

    // Delete the product
    await prisma.product.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Produk berhasil dihapus',
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}