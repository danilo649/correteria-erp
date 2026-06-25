# BRIEFING TÉCNICO — ERP CORRETERIA
## Documento completo de especificação para desenvolvimento
### Compilado a partir de levantamento interno e mapeamento das sessões Magnus ↔ Danilo (Junho/2026)

---

## 1. VISÃO GERAL

O **Correteria ERP** é um sistema de gestão imobiliária completo, inspirado na plataforma Árbo/Superlógica CRM, mas desenvolvido sob medida para a operação da Correteria. O objetivo é centralizar todas as atividades da imobiliária — cadastro de imóveis, gestão de leads, controle de proprietários, geração de propostas, publicação em sites/portais, relatórios de desempenho e marketing digital.

**Repositório:** `github.com/danilo649/correteria-erp`

---

## 2. STACK TECNOLÓGICO

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 14 (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS |
| Banco de Dados | Prisma ORM + PostgreSQL (migração de SQLite prevista) |
| Autenticação | NextAuth.js v4 (Credentials Provider + JWT) |
| Upload de Arquivos | AWS S3 / CloudFront ou UploadThing (a definir) |
| Deploy | Vercel (recomendado) ou Replit |

---

## 3. MODELO DE DADOS (Prisma Schema)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite" // MIGRAR PARA: "postgresql"
  url      = env("DATABASE_URL")
}

model Usuario {
  id        String   @id @default(cuid())
  nome      String
  email     String   @unique
  senha     String   // hash com bcryptjs
  role      String   @default("corretor")
  ativo     Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Proprietario {
  id          String   @id @default(cuid())
  nome        String
  email       String?
  cpfCnpj     String?
  tipoPessoa  String   @default("F") // F=PF, J=PJ
  telefones   String?  // JSON: [{numero, tipo}]
  endereco    String?
  anexos      String?  // JSON: [{nome, url}]
  ativo       Boolean  @default(true)
  imoveis     Imovel[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Empreendimento {
  id            String   @id @default(cuid())
  nome          String
  incorporadora String?
  endereco      String?
  status        String   @default("lancamento")
  descricao     String?
  imoveis       Imovel[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Imovel {
  id                   String           @id @default(cuid())
  codigoPublico        String?          @unique
  codigoInterno        String?
  fase                 Int?             // 1=Pronto, 2=Em construção
  statusComercial      Int              @default(1)
  ativo                Boolean          @default(true)
  publicar             Boolean          @default(true)
  checksite            Boolean          @default(false)
  cep                  String?
  endereco             String?
  numero               String?
  complemento          String?
  bairro               String?
  cidade               String?
  estado               String?
  bloco                String?
  andar                String?
  finalidade           Int              @default(1) // 1=Residencial, 2=Comercial, 3=Rural, 4=Industrial, 5=Corporativa
  tipoImovel           String?
  areaUtil             Float?
  areaTotal            Float?
  dormitorios          Int?
  suites               Int?
  banheiros            Int?
  vagas                Int?
  garagemCoberta       Boolean          @default(false)
  mobiliado            Boolean          @default(false)
  negocio              Int              @default(1) // 1=Venda, 2=Locação, 3=Venda e Locação
  precoVenda           Int?             // Em centavos ×100 (UI divide por 100)
  precoLocacao         Int?
  precoCondominio      Int?
  precoIptu            Int?
  aceitaFinanciamento  Boolean          @default(false)
  aceitaNegociacao     Boolean          @default(false)
  ocultarPreco         Boolean          @default(false)
  titulo               String?
  descricao            String?          // Descrição comercial do imóvel
  observacao           String?          // Observações internas
  proprietarioId       String?
  proprietario         Proprietario?    @relation(fields: [proprietarioId], references: [id])
  corretorId           String?
  ocupacao             Int              @default(1) // 1=Desocupado
  localChaves          Int              @default(1) // 1=Corretor, 2=Imobiliária, 5=Proprietário
  destaque             Boolean          @default(false)
  superDestaque        Boolean          @default(false)
  anoConstrucao        Int?
  padraoImovel         String?
  padraoLocalizacao    String?
  empreendimentoId     String?
  empreendimento       Empreendimento?  @relation(fields: [empreendimentoId], references: [id])
  fotos                Foto[]
  leads                Lead[]
  createdAt            DateTime         @default(now())
  updatedAt            DateTime         @updatedAt
}

model Foto {
  id        String   @id @default(cuid())
  url       String
  ordem     Int      @default(0)
  ambiente  String?  // Sala, Quarto, Cozinha, Banheiro, etc.
  ativo     Boolean  @default(true)
  imovelId  String
  imovel    Imovel   @relation(fields: [imovelId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
}

model Lead {
  id                String   @id @default(cuid())
  nome              String
  email             String?
  telefone          String?
  origem            String   @default("manual") // facebook, site, whatsapp, indicacao
  imovelId          String?
  imovel            Imovel?  @relation(fields: [imovelId], references: [id])
  corretorId        String?
  statusAtendimento String   @default("novo") // novo, em_atendimento, convertido, arquivado
  observacoes       String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

---

## 4. FUNCIONALIDADES IMPLEMENTADAS (STATUS ATUAL)

### 4.1 Autenticação
- [x] Login por email/senha com NextAuth Credentials Provider
- [x] Sessão JWT (`session: { strategy: "jwt" }`)
- [x] Middleware de proteção de rotas (`src/middleware.ts`)
- [x] Redirecionamento automático: não logado → `/login`
- [x] Seed de admin (`npm run db:seed`)
  - Email: `admin@correteria.com`
  - Senha: `admin123`

### 4.2 Dashboard (`/`)
- [x] Layout com sidebar de navegação
- [x] Nome do usuário logado no header
- [x] Contadores reais do banco:
  - Total de Imóveis
  - Total de Leads
  - Total de Proprietários
- [x] Contêineres para futuros módulos (leads, proprietários, empreendimentos — placeholders)

### 4.3 Listagem de Imóveis (`/imoveis`)
- [x] Tabela com dados reais da tabela `Imovel`
- [x] Colunas: código, título, cidade, negócio (Venda/Locação), preço, status
- [x] Badge de status colorido:
  - 🟢 Em anúncio (statusComercial = 1)
  - 🟡 Pausado (3)
  - 🔴 Vendido (8)
  - ⚫ Recusado (9)

---

## 5. FUNCIONALIDADES A IMPLEMENTAR (BACKLOG COMPLETO)

Este backlog foi construído a partir do levantamento da plataforma Árbo/Superlógica e adaptado para a operação Correteria.

### 5.1 MÓDULO IMÓVEIS — CRUD Completo

**Cadastro de Imóvel — Formulário com 9 abas:**

1. **Cadastro Básico** (dados obrigatórios)
   - Finalidade, Tipo, Fase
   - CEP, Endereço, Número, Complemento, Bairro, Cidade, Estado
   - Proprietário (cadastro separado em modal / autocomplete)
   - Corretor/Angariador (usuário do sistema)
   - Ocupação, Local das Chaves
   - Tipo de Negócio (Venda/Locação/Ambos)
   - Preços com máscara de moeda (centavos ×100 no banco)

2. **Detalhes do Imóvel**
   - Área útil, Área total
   - Dormitórios, Suítes, Banheiros, Vagas
   - Garagem coberta, Mobiliado
   - Ano de construção
   - Padrão do imóvel, Padrão da localização

3. **Fotos** (Upload)
   - Upload em lotes de até 15 fotos
   - Ordenação drag-and-drop
   - Classificação por ambiente (Sala, Sacada, Cozinha, Suíte, Dormitório, Banheiro, Área de serviço, Lazer)
   - Ordem obrigatória de apresentação: Sala → Sacada → Cozinha → Suíte → Dormitórios → Banheiros → Área serviço → Lazer
   - Ativação/desativação por foto
   - Armazenamento em CDN (CloudFront/S3 futuro)

4. **Plantas**
   - Upload de fotos de planta baixa
   - Ordenação

5. **Comodidades**
   - Lista de comodidades (checkboxes)
   - Ex: Piscina, Academia, Salão de festas, Churrasqueira, Elevador, etc.

6. **Angariadores**
   - Vinculação do corretor responsável
   - Comissão (%)

7. **Termos de Publicação**
   - Aceite de termos para publicação em site/portais

8. **Arquivos**
   - Upload de documentos (matrícula, IPTU, contrato de locação, etc.)

9. **Comodidades em Destaque**
   - Seleção de comodidades para destacar no anúncio

**Edição:**
- Edição inline/tela separada com os mesmos 9 abas
- Validação em tempo real

**Filtros Avançados:**
- Por tipo, finalidade, cidade, bairro, faixa de preço, status
- Busca por código ou título

**Publicação/Despublicação:**
- Toggle `checksite` → publica no site público
- Toggle `publicar` → disponível para portais
- Alteração de status comercial (Em anúncio, Pausado, Vendido, Recusado)

**Exclusão Lógica:**
- `ativo = false` (nunca deletar fisicamente)

### 5.2 MÓDULO PROPRIETÁRIOS — CRUD Completo
- Cadastro: nome, email, CPF/CNPJ, tipo (PF/PJ)
- Múltiplos telefones com tipo (Comercial, Celular, WhatsApp)
- Endereço completo
- Anexos (documentos, procurações)
- Vínculo com imóveis (1:N)
- Histórico de contato

### 5.3 MÓDULO LEADS — Gestão Completa
- Cadastro manual com nome, email, telefone, origem
- **Importação automática:**
  - Formulário do site
  - Facebook Lead Ads (webhook)
  - WhatsApp Business API
  - Indicação
- Atribuição a corretor
- Status: Novo → Em atendimento → Convertido → Arquivado
- Vínculo com imóvel de interesse
- Histórico de interações (timeline)
- Notificações para o corretor atribuído

### 5.4 MÓDULO PROPOSTAS
- Emissão de proposta comercial em PDF
- Dados: valor proposto, condições, imóvel, cliente (lead)
- Status: Enviada → Em negociação → Aprovada → Recusada
- Envio por email/WhatsApp integrado

### 5.5 MÓDULO EMPREENDIMENTOS (LANÇAMENTOS)
- Cadastro de empreendimento: nome, incorporadora, endereço, status
- Cadastro de unidades (imóveis) vinculados ao empreendimento
- Fotos/renders do empreendimento
- Status: Lançamento → Em obra → Entregue

### 5.6 MÓDULO MARKETING
- **Site Público:**
  - Home com busca de imóveis
  - Página de detalhe do imóvel com galeria de fotos
  - Formulário de contato/lead (integrado ao CRM)
  - SEO otimizado
  - Cache com revalidação (ISR do Next.js)

- **Geração de Posts:**
  - Template de post para Instagram/Stories
  - Carousel com fotos do imóvel
  - Texto automático com descrição
  - Call-to-action para WhatsApp

- **Integração Portais:**
  - XML feed para ZAP, VivaReal, OLX, QuintoAndar
  - Sincronização automática de status e preços

### 5.7 MÓDULO RELATÓRIOS E DESEMPENHO
- Dashboard com gráficos:
  - Leads por origem
  - Imóveis vendidos vs disponíveis
  - Faturamento por corretor
  - Taxa de conversão
- Performance individual de corretores
- Análise de carteira (volatilidade de preços, tempo de venda)
- Score de qualidade do anúncio (fotos, descrição, preço vs mercado)

### 5.8 MÓDULO CONFIGURAÇÕES
- Gestão de usuários (admin, corretor, gestor)
- Times/equipes de corretores
- Perfis e permissões (ACL)
- Integrações externas (API keys, webhooks)
- Assistente digital/chatbot (IA integrada)

### 5.9 MÓDULO CHAVES
- Controle físico de chaves
- Localização atual (corretor, imobiliária, proprietário)
- Registro de saída/retorno
- Responsável

---

## 6. FLUXOS DE NEGÓCIO DETALHADOS

### 6.1 Cadastro de Imóvel (Happy Path)
1. Corretor logado → clica "Novo Imóvel"
2. Preenche aba 1 (dados básicos + proprietário)
3. Preenche aba 2 (detalhes)
4. Aba 3: faz upload de fotos → ordena por ambiente
5. Abas 4-9: preenche conforme necessidade
6. Clica "Salvar como Rascunho" ou "Publicar"
7. Se "Publicar":
   - Validação de campos obrigatórios
   - Geração de código público (ex: AP12345_CORRED)
   - Registro no banco com `statusComercial = 1`
   - Disponibilização no site (se `checksite = true`)

### 6.2 Entrada de Lead
1. Lead preenche formulário no site ou é importado do Facebook
2. Sistema converte em Lead no banco (`statusAtendimento = "novo"`)
3. Notificação push/email para corretor atribuído
4. Corretor acessa lead → inicia atendimento (`status = "em_atendimento"`)
5. Após visita/negociação: converte em proposta ou arquiva

### 6.3 Geração de Proposta
1. Corretor seleciona imóvel e lead
2. Sistema preenche template de proposta com dados do imóvel
3. Corretor ajusta condições comerciais
4. Gera PDF
5. Envia por email/WhatsApp ao cliente
6. Atualiza status da proposta

---

## 7. REGRAS DE NEGÓCIO CRÍTICAS

| # | Regra |
|---|-------|
| 1 | Imóvel só aparece no site se `ativo=true AND checksite=true AND statusComercial=1` |
| 2 | Imóvel vendido: `statusComercial=8` (não pode ser editado para venda) |
| 3 | Preços armazenados em centavos no banco; UI divide por 100 para exibir |
| 4 | Código público: `AP{XXXXX}_CORRED` (onde X = sequencial) |
| 5 | Fotos ordenadas: Sala → Sacada → Cozinha → Suíte → Dormitórios → Banheiros → Área serviço → Lazer |
| 6 | Usuários inativos (`ativo=false`) não podem fazer login |
| 7 | Apenas admin pode criar/deletar usuários (soft delete) |
| 8 | Lead arquivado pode ser reativado com novo contato |

---

## 8. INTEGRAÇÕES EXTERNAS (ROADMAP)

| Integração | Prioridade | Tipo |
|------------|-----------|------|
| Facebook Lead Ads | Alta | Webhook |
| WhatsApp Business API | Alta | API REST / Evolution API |
| ZAP/VivaReal (XML) | Média | XML Feed |
| ActiveCampaign | Média | API REST |
| Google Analytics | Média | Script |
| Supabase Storage | Alta | Upload de fotos |

---

## 9. VARIÁVEIS DE AMBIENTE (.env)

```bash
# Banco de dados
DATABASE_URL="file:./dev.db"           # Dev (SQLite)
# DATABASE_URL="postgresql://..."     # Prod (PostgreSQL)

# Autenticação
NEXTAUTH_SECRET="sua-chave-secreta-aqui"  # Gerar com: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"     # Ajustar para produção

# Upload de fotos (futuro)
# AWS_ACCESS_KEY_ID="..."
# AWS_SECRET_ACCESS_KEY="..."
# AWS_S3_BUCKET="..."
# AWS_REGION="..."
```

---

## 10. DECISÕES TÉCNICAS ARQUITETURAIS

1. **Prisma + SQLite (dev) → PostgreSQL (prod)**
   - SQLite para desenvolvimento rápido no Replit
   - PostgreSQL obrigatório para produção (Vercel não persiste SQLite)

2. **Next.js App Router + Server Components**
   - Dados buscados diretamente no servidor (sem API desnecessária)
   - API Routes apenas para mutações (POST/PUT/DELETE)

3. **Tailwind CSS — UI Nativo**
   - Sem component libraries pesadas
   - Design system leve, focado em produtividade

4. **NextAuth Credentials Provider**
   - Sem OAuth externo por enquanto
   - Senhas hash com bcryptjs
   - Role-based access control (`role` no JWT)

5. **Upload de Fotos — 2 Fases**
   - Fase 1: Upload direto para base64 ou local (Replit)
   - Fase 2: Upload para S3/CloudFront com URLs assinadas

---

## 11. ESTRUTURA DE PASTAS SUGERIDA

```
correteria-erp/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (dashboard)/              # Área logada
│   │   │   ├── layout.tsx            # Sidebar + header
│   │   │   ├── page.tsx              # Dashboard
│   │   │   ├── imoveis/
│   │   │   │   ├── page.tsx          # Listagem
│   │   │   │   ├── novo/
│   │   │   │   │   └── page.tsx      # Form cadastro (9 abas)
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx      # Detalhe/edição
│   │   │   ├── proprietarios/
│   │   │   │   ├── page.tsx
│   │   │   │   └── novo/page.tsx
│   │   │   ├── leads/
│   │   │   │   ├── page.tsx
│   │   │   │   └── novo/page.tsx
│   │   │   ├── propostas/
│   │   │   ├── empreendimentos/
│   │   │   ├── relatorios/
│   │   │   └── config/
│   │   ├── (site)/                   # Site público
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx              # Home / busca
│   │   │   └── imovel/[codigo]/
│   │   │       └── page.tsx          # Detalhe público
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── imoveis/
│   │   │   │   └── route.ts         # GET/POST
│   │   │   ├── imoveis/[id]/
│   │   │   │   └── route.ts         # GET/PUT/DELETE
│   │   │   ├── proprietarios/route.ts
│   │   │   ├── leads/route.ts
│   │   │   ├── propostas/route.ts
│   │   │   └── upload/route.ts      # Upload de fotos
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                       # Componentes base (Button, Input, Modal)
│   │   ├── layout/                   # Sidebar, Header, Nav
│   │   ├── forms/                    # Formulários reutilizáveis
│   │   └── imovel/                   # Gallery, PriceBadge, StatusBadge
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts                   # NextAuth config
│   │   └── utils.ts                  # Helpers
│   ├── hooks/
│   │   └── useAuth.ts
│   └── types/
│       └── index.ts                  # Tipagens TypeScript
├── public/
│   └── uploads/                      # Fotos em dev (temporário)
├── .env
├── .env.example
├── next.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## 12. INSTRUÇÕES DE SETUP (REPLIT)

1. **Importe do GitHub:** `github.com/danilo649/correteria-erp`
2. **Configure Secrets (botão 🔒 na sidebar):**
   - `DATABASE_URL` = `file:./dev.db`
   - `NEXTAUTH_SECRET` = gere com `openssl rand -base64 32`
3. **No shell:**
   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
4. **Acesse a URL do Repl + `/login`**
5. **Login:** `admin@correteria.com` / `admin123`

---

## 13. PRÓXIMOS PASSOS PRIORITÁRIOS (MVP v1.0)

1. CRUD completo de Imóveis (9 abas, validações, máscaras de preço)
2. Upload e ordenação de fotos por ambiente
3. CRUD de Proprietários (com múltiplos telefones)
4. CRUD de Leads (com atribuição a corretor)
5. Site público com busca de imóveis
6. Geração de PDF de proposta (simples)
7. Dashboard com gráficos básicos

---

## 14. GLOSSÁRIO DE CAMPOS / CODIFICAÇÕES

| Campo / Código | Significado |
|----------------|-------------|
| `fase` 1 | Imóvel pronto |
| `fase` 2 | Em construção |
| `statusComercial` 1 | Em anúncio |
| `statusComercial` 3 | Pausado |
| `statusComercial` 8 | Vendido |
| `statusComercial` 9 | Recusado |
| `finalidade` 1 | Residencial |
| `finalidade` 2 | Comercial |
| `finalidade` 3 | Rural |
| `finalidade` 5 | Corporativa |
| `negocio` 1 | Venda |
| `negocio` 2 | Locação |
| `negocio` 3 | Venda e Locação |
| `localChaves` 1 | Com o corretor |
| `localChaves` 2 | Na imobiliária |
| `localChaves` 5 | Com o proprietário |
| `tiposPessoa` F | Pessoa Física |
| `tiposPessoa` J | Pessoa Jurídica |
| Código GAIA | AP{XXXXX}_CORRED (X = sequencial numérico) |

---

**Documento compilado por Magnus em Junho/2026.**
**Baseado em levantamento das sessões de análise da plataforma Árbo/Superlógica + desenvolvimento do Correteria ERP.**
