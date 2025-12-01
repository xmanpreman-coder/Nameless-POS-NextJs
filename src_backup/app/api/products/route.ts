import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { productSchema, productFilterSchema } from '@/lib/validations'
import { z } from 'zod'

// GET /api/products - Get all products with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filters = {
      categoryId: searchParams.get('categoryId') ? parseInt(searchParams.get('categoryId')!) : undefined,
      search: searchParams.get('search') || undefined,
      inStock: searchParams.get('inStock') === 'true' ? true : undefined,
      lowStock: searchParams.get('lowStock') === 'true' ? true : undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
      sortBy: searchParams.get('sortBy') || 'productName',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'asc',
    }

    // Validate filters
    const validatedFilters = productFilterSchema.parse(filters)

    const where: any = {}

    if (validatedFilters.categoryId) {
      where.categoryId = validatedFilters.categoryId
    }

    if (validatedFilters.search) {
      where.OR = [
        { productName: { contains: validatedFilters.search, mode: 'insensitive' } },
        { productCode: { contains: validatedFilters.search, mode: 'insensitive' } },
        { productSku: { contains: validatedFilters.search, mode: 'insensitive' } },
      ]
    }

    if (validatedFilters.inStock) {
      where.productQuantity = { gt: 0 }
    }

    if (validatedFilters.lowStock) {
      where.productQuantity = { lte: { _ref: 'productStockAlert' } }
    }

    const skip = (validatedFilters.page - 1) * validatedFilters.limit
    const take = validatedFilters.limit

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          productImages: true,
        },
        skip,
        take,
        orderBy: {
          [validatedFilters.sortBy]: validatedFilters.sortOrder,
        },
      }),
      prisma.product.count({ where }),
    ])

    // Convert prices from cents to rupiah
    const formattedProducts = products.map(product => ({
      ...product,
      productCost: product.productCost / 100,
      productPrice: product.productPrice / 100,
    }))

    return NextResponse.json({
      success: true,
      data: formattedProducts,
      pagination: {
        page: validatedFilters.page,
        limit: validatedFilters.limit,
        total,
        totalPages: Math.ceil(total / validatedFilters.limit),
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid filter parameters', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/products - Create new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validatedData = productSchema.parse(body)

    // Convert prices to cents
    const productData = {
      ...validatedData,
      productCost: Math.round(validatedData.productCost * 100),
      productPrice: Math.round(validatedData.productPrice * 100),
    }

    // Generate product code if not provided
    if (!productData.productCode) {
      const productCount = await prisma.product.count()
      productData.productCode = `PRD-${String(productCount + 1).padStart(6, '0')}`
    }

    // Generate SKU if not provided
    if (!productData.productSku) {
      const category = await prisma.category.findUnique({
        where: { id: productData.categoryId }
      })
      if (category) {
        const categoryCode = category.categoryName.substring(0, 3).toUpperCase()
        const productCount = await prisma.product.count({ where: { categoryId: productData.categoryId } })
        productData.productSku = `${categoryCode}-${String(productCount + 1).padStart(4, '0')}`
      }
    }

    const product = await prisma.product.create({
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
      message: 'Produk berhasil dibuat',
    })
  } catch (error) {
    console.error('Error creating product:', error)
    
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