const fs = require('fs');
const path = require('path');

const files = [
    'src/app/api/suppliers/[id]/route.ts',
    'src/app/api/sales-returns/[id]/route.ts',
    'src/app/api/sales/[id]/route.ts',
    'src/app/api/quotations/[id]/route.ts',
    'src/app/api/quotations/[id]/convert-to-sale/route.ts',
    'src/app/api/purchases/[id]/route.ts',
    'src/app/api/products/[id]/route.ts',
    'src/app/api/expenses/[id]/route.ts',
    'src/app/api/customers/[id]/route.ts',
    'src/app/api/currencies/[id]/route.ts',
    'src/app/api/categories/[id]/route.ts',
    'src/app/api/adjustments/[id]/route.ts',
];

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (!fs.existsSync(filePath)) {
        console.log(`Skipping ${file} - not found`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');

    // Replace the old signature with the new one
    content = content.replace(
        /{ params }: { params: { id: string } }/g,
        '{ params }: { params: Promise<{ id: string }> }'
    );

    // Replace params.id with await params
    content = content.replace(
        /const id = parseInt\(params\.id\)/g,
        'const { id: idString } = await params\n        const id = parseInt(idString)'
    );

    // Also handle cases where params.id is used directly
    content = content.replace(
        /parseInt\(params\.id\)/g,
        'parseInt((await params).id)'
    );

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed ${file}`);
});

console.log('All route files have been updated!');
