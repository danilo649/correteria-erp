export default function HomePage() {
  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Correteria ERP</h1>
      <p className="text-gray-600 mb-6">MVP v1.0 — Estrutura base instalada</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Imóveis" href="/imoveis" count="Em breve" />
        <Card title="Proprietários" href="#" count="Em breve" />
        <Card title="Leads" href="#" count="Em breve" />
        <Card title="Empreendimentos" href="#" count="Em breve" />
        <Card title="Usuários" href="#" count="Em breve" />
        <Card title="Site Público" href="#" count="Em breve" />
      </div>
    </main>
  )
}

function Card({ title, href, count }: { title: string; href: string; count: string }) {
  return (
    <a href={href} className="block p-6 bg-white rounded-xl shadow hover:shadow-lg transition">
      <h2 className="text-lg font-semibold mb-2">{title}</h2>
      <span className="text-sm text-gray-500">{count}</span>
    </a>
  )
}
