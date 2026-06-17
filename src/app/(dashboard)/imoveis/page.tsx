import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function ImoveisPage() {
  const imoveis = await prisma.imovel.findMany({
    include: { fotos: true, proprietario: true },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Imóveis</h1>
        <span className="bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm cursor-not-allowed">Novo imóvel (em breve)</span>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4">Código</th>
              <th className="p-4">Título</th>
              <th className="p-4">Tipo</th>
              <th className="p-4">Cidade</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {imoveis.map((i) => (
              <tr key={i.id} className="border-t hover:bg-gray-50">
                <td className="p-4 font-mono text-xs">{i.codigoPublico || i.id.slice(0, 8)}</td>
                <td className="p-4">{i.titulo || "—"}</td>
                <td className="p-4">{i.tipoImovel || "—"}</td>
                <td className="p-4">{i.cidade || "—"}</td>
                <td className="p-4"><StatusBadge status={i.statusComercial} /></td>
              </tr>
            ))}
            {imoveis.length === 0 && (
              <tr>
                <td colSpan={5} className="p-4 text-gray-500">Nenhum imóvel cadastrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: number }) {
  const map: Record<number, { label: string; color: string }> = {
    1: { label: "Em anúncio", color: "bg-green-100 text-green-700" },
    3: { label: "Pausado", color: "bg-yellow-100 text-yellow-700" },
    8: { label: "Vendido", color: "bg-blue-100 text-blue-700" },
    9: { label: "Recusado", color: "bg-red-100 text-red-700" },
  }
  const s = map[status] || { label: "—", color: "bg-gray-100 text-gray-600" }
  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${s.color}`}>
      {s.label}
    </span>
  )
}
