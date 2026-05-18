import 'dotenv/config'
import { PrismaClient, UserRole } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const db = new PrismaClient({ adapter })

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || 'james@vtos.co.za'
  const password = process.env.SEED_ADMIN_PASSWORD || 'Fingers007'
  const name = process.env.SEED_ADMIN_NAME || 'James Ferreira'

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await db.user.upsert({
    where: { email },
    update: { passwordHash, role: UserRole.ADMIN, isActive: true, name },
    create: { email, passwordHash, role: UserRole.ADMIN, name },
  })

  console.log(`✔ Seeded admin user: ${user.email} (${user.role})`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
