# 🏠 ImoLead Pro – Quatrone Imóveis

Sistema de gestão imobiliária com kanban de leads, cadastro de imóveis, agendamentos e relatórios.

---

## Stack

- **Frontend:** React + TypeScript + Tailwind CSS v4 + Wouter
- **Backend:** Node.js + Express + tRPC + Drizzle ORM
- **Banco:** MySQL
- **Hospedagem:** Render

---

## Deploy no Render (passo a passo)

### 1. Suba o código no GitHub

```bash
git init
git add .
git commit -m "feat: ImoLead Pro inicial"
git remote add origin https://github.com/SEU_USER/imolead-pro.git
git push -u origin main
```

### 2. Crie o banco MySQL no Render

1. Acesse [render.com](https://render.com) → **New** → **MySQL**
2. Nome: `imolead-mysql`
3. Plano: **Free** (ou outro)
4. Clique em **Create Database**
5. Copie a **Internal Database URL**

### 3. Crie o Web Service no Render

1. **New** → **Web Service**
2. Conecte seu repositório GitHub
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Environment:** Node

4. Adicione as variáveis de ambiente:
   - `DATABASE_URL` → cole a URL do banco copiada acima
   - `SESSION_SECRET` → gere uma string aleatória longa (ex: `openssl rand -hex 32`)
   - `NODE_ENV` → `production`

5. Clique em **Create Web Service**

### 4. Crie as tabelas no banco

Após o deploy, no terminal do Render (ou localmente com a DATABASE_URL):

```bash
npx drizzle-kit push
```

### 5. Crie o primeiro admin

```bash
# Localmente com DATABASE_URL configurada no .env
npx tsx scripts/create-admin.ts
```

Ou acesse o shell do Render e execute o mesmo comando.

---

## Desenvolvimento local

```bash
# 1. Clone e instale
npm install

# 2. Configure o banco
cp .env.example .env
# Edite .env com sua DATABASE_URL local

# 3. Crie as tabelas
npm run db:push

# 4. Crie o admin
npx tsx scripts/create-admin.ts

# 5. Inicie o servidor
npm run dev
```

Acesse: http://localhost:5173

---

## Funcionalidades

- ✅ **Login** com email/senha
- ✅ **Dashboard** com métricas e gráficos
- ✅ **Leads** – kanban por status do funil (Novo → Em Contato → Visitado → Angariado → Perdido)
- ✅ **Imóveis** – cadastro com status (Em Negociação / Angariado / Perdido)
- ✅ **Agendamentos** – controle de visitas
- ✅ **Relatórios** – desempenho por corretor (admin)
- ✅ **Usuários** – gestão de corretores (admin)
- ✅ **Página de captação pública** (`/vender`) – formulário para proprietários

---

## Estrutura do projeto

```
imolead-pro/
├── client/           # Frontend React
│   ├── src/
│   │   ├── pages/    # Páginas da aplicação
│   │   ├── components/
│   │   └── hooks/
│   └── main.tsx      # Entry point + tRPC client
├── server/           # Backend Express + tRPC
│   ├── index.ts      # Servidor Express
│   ├── routers.ts    # Rotas tRPC
│   ├── db.ts         # Queries do banco
│   └── trpc.ts       # Setup tRPC + contexto
├── shared/
│   └── schema.ts     # Schema Drizzle (compartilhado)
├── scripts/
│   └── create-admin.ts
└── render.yaml       # Config Render
```

---

## Contato Quatrone Imóveis

- WhatsApp: (41) 99523-0325
- Email: contato@quatroneimoveis.com.br
- CRECI: J5534
- Endereço: Rua Senador Xavier da Silva, 488, conj. 501B – Centro Cívico, Curitiba-PR
