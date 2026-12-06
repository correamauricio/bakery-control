# Bakery Control — Padaria Vó Maria

## Vídeo demonstrativo: [ASSISTIR](https://youtu.be/d9iideQoQ9k)

### Acessar o site: [Clique aqui](https://bakery-control-peach.vercel.app/sign-in)

Sistema web fullstack para controle de catálogo de insumos, cadastro de fornecedores, gestão de cotações de compra com envio via WhatsApp e painel administrativo com controle de acesso baseado em papéis (RBAC), desenvolvido com **Next.js 16 (App Router)**, **Drizzle ORM**, **PostgreSQL** e **Better Auth**.

## Funcionalidades Principais

- **Autenticação e Organizações (Multi-tenant)**:
  - Cadastro, login e logout com e-mail e senha via **Better Auth**.
  - Alternância e criação de múltiplas padarias/organizações diretamente pela barra lateral ou fluxo inicial de onboarding.
  - Isolamento estrito de dados de domínio por `organizationId` (prevenção contra BOLA/IDOR em consultas e mutações).
- **Dashboard Analítico (`/dashboard`)**:
  - Indicadores em tempo real (produtos, categorias, fornecedores, orçamentos em aberto e concluídos).
  - Gráfico responsivo de distribuição de produtos por categoria (**Recharts**).
  - Lista de orçamentos recentes e atalhos rápidos.
- **Gestão de Produtos e Categorias (`/products`)**:
  - CRUD completo de produtos e categorias com busca com debounce, filtro por categoria, ordenação e paginação (**TanStack Table v9**).
  - Validação de formulários com **React Hook Form** + **Zod** e feedback imediato via **Sonner**.
- **Gestão de Fornecedores (`/suppliers`)**:
  - CRUD completo com normalização e formatação de telefones brasileiros e abertura rápida de conversa no WhatsApp.
- **Compra de Estoque e Orçamentos (`/quotations`, `/quotations/new`, `/quotations/[id]`)**:
  - Criação e edição transacional de cotações com múltiplos itens dinâmicos, quantidades decimais, unidades (`un`, `kg`, `g`, `l`, `ml`), observações e seleção de fornecedores.
  - Geração automática de mensagem formatada para WhatsApp, cópia rápida e registro individual de envio por fornecedor.
- **Painel Administrativo — RBAC (`/admin`)**:
  - Acesso restrito a usuários com papel `admin` validado diretamente no banco via DAL (`requireRole(["admin"])`).
  - Listagem de usuários, criação de contas, promoção/rebaixamento de papel (`user` / `admin`), banimento/desbanimento e remoção com proteção contra auto-alteração.

## Arquitetura de Segurança e Boas Práticas (SOLID / SRP)

- **Separação de Responsabilidades (SRP)**:
  - `validations/*.schema.ts`: contratos de entrada e validação de tipos com Zod v4.
  - `services/*.service.ts` (`import "server-only"`): Data Access Layer (DAL) com queries Drizzle escopadas por `organizationId` e retorno de DTOs enxutos.
  - `actions/*.actions.ts` (`"use server"`): autenticação/autorização em toda Server Action, validação via `.safeParse()`, mapeamento amigável de erros PostgreSQL e revalidação de rotas (`revalidatePath`).
  - `lib/`: utilitários puros de formatação, geração de mensagem WhatsApp, mapeamento de erros SQLSTATE e configuração de autenticação.
- **Checagem Otimista vs. Checagem Segura**:
  - `proxy.ts`: realiza checagem otimista de cookie (`getSessionCookie`) nas rotas protegidas (`/dashboard`, `/products`, `/suppliers`, `/quotations`, `/admin`), redirecionando rapidamente usuários sem cookie para `/sign-in` sem consultar o banco a cada navegação.
  - `lib/auth/session.ts` (DAL): realiza checagem segura com `verifySession()`, `requireRole(["admin"])` e `getAuthorizedOrgContext(true)` (com `disableCookieCache: true` em mutações e rotas administrativas) validando a sessão diretamente no PostgreSQL antes de retornar ou alterar dados.

## Stack Tecnológica

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Estilização e UI**: Tailwind CSS v4, shadcn/ui (`base-nova` sobre `@base-ui/react`), Tabler Icons, Sonner
- **Formulários e Validação**: React Hook Form, `@hookform/resolvers`, Zod v4
- **Tabelas e Gráficos**: TanStack Table v9, Recharts
- **Banco de Dados**: PostgreSQL (Supabase / Neon) com Drizzle ORM (`postgres` com `{ prepare: false }` para Transaction Pooler)
- **Autenticação**: Better Auth (plugins `organization`, `admin` e `nextCookies`)

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto baseado em `.env.example`:

```env
DATABASE_URL="postgresql://usuario:senha@host:6543/postgres"
BETTER_AUTH_SECRET="sua-chave-secreta-aleatoria-com-32-caracteres-ou-mais"
BETTER_AUTH_URL="http://localhost:3000"
```

## Executando Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Aplique o schema no banco PostgreSQL via Drizzle Kit:
   ```bash
   npx drizzle-kit push
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Acesse [http://localhost:3000](http://localhost:3000).

### Scripts de Verificação

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Deploy na Vercel

1. Envie o repositório para o GitHub e importe o projeto na [Vercel](https://vercel.com/).
2. Nas configurações do projeto (**Settings > Environment Variables**), adicione:
   - `DATABASE_URL` (string de conexão PostgreSQL; para Transaction Pooler do Supabase o driver já está configurado com `{ prepare: false }`)
   - `BETTER_AUTH_SECRET` (chave segura gerada para produção)
   - `BETTER_AUTH_URL` (URL pública do deploy na Vercel, ex.: `https://seu-projeto.vercel.app`)
3. Execute o deploy. A Vercel executará `npm run build` automaticamente e disponibilizará a aplicação em produção.
