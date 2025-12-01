# Nameless POS - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Response Format

All API endpoints return JSON in this format:

**Success Response**:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Error message here"
}
```

---

## Products API

### GET /api/products
List all products with pagination.

**Query Parameters**:
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `search` (string, optional) - Search by name or code

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "productName": "Product A",
      "productPrice": 10000,
      "productQuantity": 50,
      "productCode": "PRD001",
      "categoryId": 1
    }
  ],
  "pagination": { ... }
}
```

### POST /api/products
Create new product.

**Request Body**:
```json
{
  "productName": "Product A",
  "productPrice": 10000,
  "productQuantity": 50,
  "productCost": 8000,
  "productStockAlert": 10,
  "categoryId": 1,
  "productCode": "PRD001",
  "productBarcode": "123456789",
  "productUnit": "pcs"
}
```

### PUT /api/products/[id]
Update product.

### DELETE /api/products/[id]
Delete product.

---

## Sales API

### GET /api/sales
List all sales.

**Response**:
```json
{
  "success": true,
  "sales": [
    {
      "id": 1,
      "reference": "SL-1234567890-001",
      "customerName": "John Doe",
      "totalAmount": 50000,
      "paymentStatus": "Paid",
      "paymentMethod": "Cash",
      "saleDate": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### POST /api/sales
Create new sale (from POS).

**Request Body**:
```json
{
  "customerId": 1,
  "customerName": "John Doe",
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "unitPrice": 10000
    }
  ],
  "taxPercentage": 10,
  "taxAmount": 2000,
  "discountType": "percentage",
  "discountValue": 5,
  "discountAmount": 1000,
  "totalAmount": 21000,
  "paymentMethod": "Cash",
  "paymentStatus": "Paid",
  "notes": "Optional notes"
}
```

**Stock Impact**: Decreases product stock immediately.

### GET /api/sales/[id]
Get sale details including items.

### DELETE /api/sales/[id]
Delete sale and revert stock.

**Stock Impact**: Increases product stock back.

---

## Purchases API

### GET /api/purchases
List all purchases.

**Query Parameters**:
- `page`, `limit`, `search`

### POST /api/purchases
Create new purchase.

**Request Body**:
```json
{
  "date": "2024-01-01",
  "supplierId": 1,
  "supplierName": "Supplier A",
  "status": "Received",
  "products": [
    {
      "productId": 1,
      "quantity": 10,
      "unitCost": 8000
    }
  ],
  "taxPercentage": 10,
  "discountAmount": 0,
  "shippingAmount": 5000,
  "notes": "Optional"
}
```

**Stock Impact**: 
- Status "Received" → Increases stock
- Other statuses → No stock change

**Auto-generates**: Reference (PUR-YYYYMMDD-XXXX)

### PUT /api/purchases/[id]
Update purchase.

**Stock Impact**: Recalculates stock based on status change.

### DELETE /api/purchases/[id]
Delete purchase.

**Stock Impact**: Reverts stock if status was "Received".

---

## Stock Adjustments API

### GET /api/adjustments
List all adjustments.

### POST /api/adjustments
Create stock adjustment.

**Request Body**:
```json
{
  "date": "2024-01-01",
  "adjustments": [
    {
      "productId": 1,
      "quantity": 5,
      "type": "Addition",
      "notes": "Damaged goods found"
    }
  ]
}
```

**Stock Impact**:
- Type "Addition" → Increases stock
- Type "Subtraction" → Decreases stock

**Auto-generates**: Reference (ADJ-YYYYMMDD-XXXX)

### DELETE /api/adjustments/[id]
Delete adjustment and revert stock.

---

## Expenses API

### GET /api/expenses
List expenses with filtering.

**Query Parameters**:
- `page`, `limit`
- `search` - Search by reference or details
- `category` - Filter by category
- `startDate`, `endDate` - Date range filter

### POST /api/expenses
Create expense.

**Request Body**:
```json
{
  "date": "2024-01-01",
  "expenseCategoryId": 1,
  "amount": 50000,
  "details": "Monthly rent payment"
}
```

**Auto-generates**: Reference (EXP-YYYYMMDD-XXXX)

### PUT /api/expenses/[id]
Update expense.

### DELETE /api/expenses/[id]
Delete expense.

---

## Quotations API

### GET /api/quotations
List quotations.

**Query Parameters**:
- `page`, `limit`
- `search`
- `status` - Filter by Sent/Accepted/Rejected

### POST /api/quotations
Create quotation.

**Request Body**:
```json
{
  "date": "2024-01-01",
  "customerId": 1,
  "products": [
    {
      "productId": 1,
      "quantity": 2,
      "unitPrice": 10000
    }
  ],
  "taxPercentage": 10,
  "discountPercentage": 5,
  "shippingAmount": 5000,
  "status": "Sent",
  "note": "Valid for 30 days"
}
```

**Auto-generates**: Reference (QUO-YYYYMMDD-XXXX)

### PUT /api/quotations/[id]
Update quotation.

### DELETE /api/quotations/[id]
Delete quotation.

### POST /api/quotations/[id]/convert-to-sale
Convert quotation to sale.

**Stock Impact**: Decreases stock, creates sale, marks quotation as "Accepted".

---

## Sales Returns API

### GET /api/sales-returns
List all sales returns.

### POST /api/sales-returns
Create sales return.

**Request Body**:
```json
{
  "saleId": 1,
  "reason": "Defective product",
  "status": "Approved",
  "returnItems": [
    {
      "productId": 1,
      "quantity": 1,
      "unitPrice": 10000
    }
  ]
}
```

**Stock Impact**:
- Status "Approved" → Increases stock
- Other statuses → No stock change

**Auto-generates**: Reference (SR-YYYYMMDD-XXXX)

### DELETE /api/sales-returns/[id]
Delete return.

**Stock Impact**: Reverts stock if status was "Approved".

---

## Purchase Returns API

### GET /api/purchase-returns
List all purchase returns.

### POST /api/purchase-returns
Create purchase return.

**Request Body**:
```json
{
  "purchaseId": 1,
  "reason": "Wrong items received",
  "status": "Approved",
  "returnItems": [
    {
      "productId": 1,
      "quantity": 2,
      "unitCost": 8000
    }
  ]
}
```

**Stock Impact**:
- Status "Approved" → Decreases stock
- Other statuses → No stock change

**Auto-generates**: Reference (PR-YYYYMMDD-XXXX)

### DELETE /api/purchase-returns/[id]
Delete return.

**Stock Impact**: Reverts stock if status was "Approved".

---

## Settings API

### GET /api/settings
Get all settings as key-value object.

**Response**:
```json
{
  "success": true,
  "data": {
    "businessName": "My Store",
    "businessAddress": "123 Main St",
    "businessPhone": "+1234567890",
    "businessEmail": "info@mystore.com",
    "taxRate": "10",
    "defaultCurrency": "USD",
    "receiptFooter": "Thank you!"
  }
}
```

### PUT /api/settings
Update settings (upsert).

**Request Body**:
```json
{
  "businessName": "My Store",
  "taxRate": "10",
  "defaultCurrency": "USD"
}
```

---

## Currency API

### GET /api/currencies
List all currencies.

### POST /api/currencies
Create currency.

**Request Body**:
```json
{
  "name": "US Dollar",
  "code": "USD",
  "symbol": "$",
  "position": "before",
  "exchangeRate": 1.0
}
```

### PUT /api/currencies/[id]
Update currency.

### DELETE /api/currencies/[id]
Delete currency.

---

## Categories API

### GET /api/categories
List all categories.

### POST /api/categories
Create category.

**Request Body**:
```json
{
  "categoryName": "Electronics",
  "categoryCode": "ELEC",
  "description": "Electronic items"
}
```

---

## Customers API

### GET /api/customers
List all customers.

### POST /api/customers
Create customer.

**Request Body**:
```json
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "customerPhone": "+1234567890",
  "customerAddress": "123 Main St",
  "customerCity": "New York",
  "customerCountry": "USA"
}
```

---

## Suppliers API

### GET /api/suppliers
List all suppliers.

### POST /api/suppliers
Create supplier.

**Request Body**:
```json
{
  "supplierName": "Supplier A",
  "supplierCode": "SUP001",
  "supplierEmail": "supplier@example.com",
  "supplierPhone": "+1234567890",
  "supplierAddress": "456 Supply St",
  "supplierCity": "Los Angeles",
  "supplierCountry": "USA"
}
```

---

## Error Codes

- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

---

## Stock Management Rules

1. **Purchases**: Stock increases only when status = "Received"
2. **Sales**: Stock decreases immediately
3. **Adjustments**: Stock changes immediately
4. **Returns**: Stock changes only when status = "Approved"
5. **Deletions**: Stock reverts automatically
6. **Quotations**: Stock decreases on convert-to-sale

All stock operations use database transactions for data integrity.
