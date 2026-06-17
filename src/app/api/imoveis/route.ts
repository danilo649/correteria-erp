import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const imoveis = await prisma.imovel.findMany({ include: { fotos: true, proprietario: true }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json(imoveis)
}

export async function POST(req: Request) {
  const body = await req.json()
  const imovel = await prisma.imovel.create({ data: body })
  return NextResponse.json(imovel, { status: 201 })
}
