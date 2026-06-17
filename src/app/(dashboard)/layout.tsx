import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { LogoutButton } from "@/components/logout-button"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/login")

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-8">Correteria</h2>
        <nav className="flex-1 space-y-1">
          <Link href="/" className="block py-2 px-3 rounded hover:bg-slate-800 transition">Dashboard</Link>
          <Link href="/imoveis" className="block py-2 px-3 rounded hover:bg-slate-800 transition">Imóveis</Link>
          <Link href="#" className="block py-2 px-3 rounded hover:bg-slate-800 transition text-gray-400">Proprietários</Link>
          <Link href="#" className="block py-2 px-3 rounded hover:bg-slate-800 transition text-gray-400">Leads</Link>
          <Link href="#" className="block py-2 px-3 rounded hover:bg-slate-800 transition text-gray-400">Empreendimentos</Link>
          <Link href="#" className="block py-2 px-3 rounded hover:bg-slate-800 transition text-gray-400">Usuários</Link>
        </nav>
        <div className="mt-auto pt-6 border-t border-slate-700">
          <p className="text-sm font-medium">{session.user?.name}</p>
          <p className="text-xs text-slate-400 mb-4 capitalize">{(session.user as any)?.role}</p>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto bg-gray-50">{children}</main>
    </div>
  )
}
