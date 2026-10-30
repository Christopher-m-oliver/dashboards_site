# Dashboards

Aplicação web desenvolvida para o Projeto Integrador, com o objetivo de permitir a criação e visualização de dashboards personalizáveis para acompanhamento de métricas pessoais em diferentes categorias, como Fitness, Finanças, Produtividade e Estudos.

## Tecnologias

- **Frontend:** Next.js 16, React 19, TypeScript
- **Estilização:** Tailwind CSS 4
- **Componentes:** shadcn/ui, Base UI
- **Ícones:** Lucide React
- **Backend e banco de dados:** Prisma ORM 7, PostgreSQL 17
- **Ambiente do banco:** Docker Compose

## Estado atual

O projeto possui uma interface navegável e responsiva, acompanhada da infraestrutura inicial para o desenvolvimento do backend.

Atualmente, o banco PostgreSQL está configurado por meio do Docker Compose, e o Prisma está integrado ao projeto, com schema relacional e migration inicial criados.

A interface ainda utiliza dados simulados. A integração das telas com o banco de dados e a implementação da autenticação e das operações persistentes estão previstas para as próximas etapas.

## Funcionalidades da interface

- Landing page pública
- Fluxos simulados de login e cadastro
- Layout principal com sidebar responsiva
- Página de visão geral
- Indicadores de métricas
- Gráficos com dados simulados
- Acompanhamento de metas
- Registros recentes
- Listagem e visualização detalhada de dashboards
- Edição simulada de dashboards
- Gerenciamento local de registros
- Página de análises e tendências
- Modelos de dashboards
- Página de configurações
- Navegação responsiva

## Estrutura do banco de dados

O schema inicial utiliza os seguintes modelos:

- **User:** usuários da aplicação e seus níveis de acesso.
- **Category:** categorias utilizadas para organizar dashboards.
- **Dashboard:** dashboards pertencentes aos usuários.
- **Metric:** métricas cadastradas em cada dashboard.
- **MetricEntry:** registros históricos dos valores das métricas.
- **Goal:** metas associadas às métricas.

As relações entre os modelos são definidas no Prisma Schema, localizado em `prisma/schema.prisma`.

As migrations são armazenadas em `prisma/migrations/` e permitem reproduzir a estrutura do banco de dados em outros ambientes.

## Execução local

### Requisitos

- Node.js compatível com Next.js 16 e Prisma 7
- npm
- Docker
- Docker Compose

### 1. Clonar o repositório

```bash
git clone https://github.com/Christopher-m-oliver/dashboards_site.git
cd dashboards_site
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie o arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

Configure a variável `DATABASE_URL` no arquivo `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dashboards"
```

O arquivo `.env` contém configurações locais e não deve ser enviado ao repositório.

### 4. Iniciar o PostgreSQL

```bash
docker compose up -d
```

O comando inicia o contêiner PostgreSQL em segundo plano.

### 5. Aplicar as migrations

```bash
npx prisma migrate dev
```

Esse comando aplica as migrations pendentes e mantém o banco sincronizado com o schema do Prisma.

Para gerar o Prisma Client manualmente:

```bash
npx prisma generate
```

### 6. Iniciar a aplicação

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Comandos úteis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera a versão de produção. |
| `npm run lint` | Executa a análise estática do código. |
| `docker compose ps` | Verifica o estado dos contêineres. |
| `docker compose logs -f postgres` | Acompanha os logs do PostgreSQL. |
| `docker compose down` | Para os contêineres sem remover os dados persistidos. |
| `npx prisma migrate status` | Verifica o estado das migrations. |
| `npx prisma migrate dev --name nome` | Cria e aplica uma nova migration. |

**Atenção:** `docker compose down -v` também remove o volume do banco de dados e apaga os dados locais persistidos.

## Observações

- Os dados apresentados nas telas ainda são simulados.
- As alterações feitas na interface não são persistidas no PostgreSQL.
- A autenticação real e a integração completa com o banco de dados ainda estão em desenvolvimento.
- O arquivo `.env` não deve ser versionado. Utilize `.env.example` como modelo de configuração.