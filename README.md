# Dashboards

Aplicação web desenvolvida como Projeto Integrador para criação de dashboards pessoais e acompanhamento de métricas em áreas como Fitness, Finanças, Produtividade e Estudos.

A aplicação permite organizar métricas, registrar valores ao longo do tempo, definir metas e acompanhar o progresso por meio de indicadores e gráficos.

## Funcionalidades

- Dashboards pessoais organizados por categoria.
- Métricas numéricas, monetárias, percentuais e de duração.
- Registros históricos com inclusão, edição e exclusão.
- Metas totais, diárias, semanais e mensais.
- Gráficos e análises do progresso das métricas.
- Modelos para criação de dashboards.
- Cadastro, login e configurações de conta.
- Administração de categorias por usuários administradores.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Aplicação | Next.js 16, React 19, TypeScript |
| Interface | Tailwind CSS 4, Base UI, Lucide React |
| Autenticação | Better Auth |
| Persistência | PostgreSQL 17, Prisma ORM 7 |
| Ambiente local | Docker Compose ou Podman Compose |

## Arquitetura

O código separa páginas e componentes, rotas de API, serviços de negócio e acesso ao banco. Páginas de servidor podem consultar os serviços diretamente; operações iniciadas no navegador utilizam as rotas de API.

A estrutura principal está organizada em:

- `src/app`: páginas, layouts e rotas de API.
- `src/components`: componentes da interface.
- `src/lib`: autenticação, utilitários e regras independentes.
- `src/services`: operações de negócio e persistência.
- `src/data`: definições dos modelos de dashboard.
- `prisma`: schema, migrations e seed.
- `scripts`: verificações auxiliares.
- `docs`: documentação técnica complementar.

## Segurança e controle de acesso

A aplicação diferencia visitante, usuário e administrador. As permissões são verificadas no servidor: a sessão identifica o usuário, o perfil controla o acesso às funções administrativas e os serviços restringem os dados ao proprietário do recurso.

As operações de persistência utilizam Prisma Client, que parametriza os valores das consultas construídas pela API do ORM. Na interface React, valores apresentados como texto são escapados durante a renderização. Essas medidas reduzem riscos comuns de SQL injection e XSS, mas não substituem validação de entrada nem o cuidado de não inserir HTML não confiável diretamente na página.

Administradores podem gerenciar categorias, mas não recebem acesso aos dashboards privados de outros usuários.

## Executando localmente

### Requisitos

- Node.js compatível com Next.js 16.
- npm.
- Docker Compose ou Podman Compose.

### 1. Clonar o repositório e instalar dependências

```bash
git clone https://github.com/Christopher-m-oliver/dashboards_site.git
cd dashboards_site
npm install
```

### 2. Configurar o ambiente

Crie o arquivo `.env` a partir do modelo:

```bash
cp .env.example .env
```

Configure `DATABASE_URL` para o PostgreSQL local. Com a configuração padrão do `docker-compose.yml`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dashboards"
```

Não versione o arquivo `.env` nem credenciais reais.

### 3. Iniciar o banco e preparar o schema

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma generate
```

Com Podman, use `podman compose up -d`.

### 4. Criar os dados iniciais

```bash
npx tsx prisma/seed.ts
```

O seed cria as categorias iniciais e uma conta administrativa de desenvolvimento:

- E-mail: `dev@dashboards.local`
- Senha: `development-only-password`

Essas credenciais são exclusivas para desenvolvimento local. Não as utilize em um ambiente publicado.

### 5. Iniciar a aplicação

```bash
npm run dev
```

Acesse `http://localhost:3000`.

## Verificações

```bash
npm run lint
npm run build
npx tsx scripts/check-goal-progress.ts
npx prisma migrate status
```

Com a aplicação em execução, a verificação de acesso público pode ser executada com:

```bash
bash scripts/check-visitor.sh
```

## Documentação complementar

- [Arquitetura](docs/arquitetura.md)
- [Regras de negócio](docs/regras-de-negocio.md)
- [API](docs/api.md)
- [Segurança](docs/seguranca.md)
- [Testes](docs/testes.md)

---

Desenvolvido como Projeto Integrador.
