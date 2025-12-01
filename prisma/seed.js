const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
    // Hash for 'password123' generated via npx bcryptjs-cli
    const hashedPassword = '$2b$10$pdnuEU7xIMiTXfZ/5.NDvOfgHU40sGVeXRGdUP0gma7N/gy7ug8XK'

    const user = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: hashedPassword,
            role: 'admin',
        },
    })
    console.log({ user })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
