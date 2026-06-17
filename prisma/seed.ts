import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const existing = await prisma.usuario.findUnique({ where: { email: "admin@correteria.com" } })
  if (!existing) {
    await prisma.usuario.create({
      data: {
        nome: "Administrador",
        email: "admin@correteria.com",
        senha: await bcrypt.hash("admin123", 10),
        role: "admin",
        ativo: true
      }
    })
    console.log("✅ Admin criado: admin@correteria.com / admin123")
    console.log("⚠️  Altere a senha no primeiro acesso.")
  } else {
    console.log("ℹ️  Admin já existe")
  }
}

main()
  .then(async () => { await prisma.$disconnect() })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1) })
