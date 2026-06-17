import { prisma } from "@/lib/prisma"

export default async function DashboardPage() {
  const [totalImoveis, totalLeads, totalProprietarios] = await Promise.all([
    prisma.imovel.count(),
    prisma.lead.count(),
    prisma.proprietario.count(),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-gray-500">Imóveis</p>
          <p className="text-2xl font-bold">{totalImoveis}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-gray-500">Leads</p>
          <p className="text-2xl font-bold">{totalLeads}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-gray-500">Proprietários</p>
          <p className="text-2xl font-bold">{totalProprietarios}</p>
        </div>
      </div>
    </div>
  )
}
