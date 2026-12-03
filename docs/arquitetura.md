# Arquitetura

## Organização

A aplicação separa responsabilidades entre interface, rotas HTTP, serviços e persistência.

```text
Navegador
   │
   ▼
Páginas e componentes (src/app, src/components)
   │
   ├── páginas de servidor ─────────────┐
   │                                    │
   └── componentes de cliente           │
             │                          │
             ▼                          ▼
       Rotas de API ───────────────► Serviços (src/services)
                                          │
                                          ▼
                                     Prisma Client
                                          │
                                          ▼
                                      PostgreSQL
```

Páginas de servidor podem consultar os serviços diretamente. Componentes de cliente utilizam as rotas de API para operações como criação e atualização de dados. As rotas validam os dados recebidos e verificam a sessão antes de executar operações protegidas.

## Estrutura principal

```text
src/
├── app/          páginas, layouts e rotas de API
├── components/   componentes de interface
├── data/         definições dos modelos de dashboard
├── lib/          autenticação, datas, formatação e regras independentes
└── services/     operações de negócio e persistência
prisma/           schema, migrations e seed
scripts/          verificações auxiliares
docs/             documentação
```

## Modelo de dados

O schema Prisma define as principais entidades:

- `User`: conta e perfil de acesso.
- `Dashboard`: dashboard pertencente a um usuário; pode estar associado a uma categoria.
- `Category`: categoria utilizada para organizar dashboards.
- `Metric`: métrica pertencente a um dashboard.
- `MetricEntry`: registro histórico de uma métrica.
- `Goal`: meta associada a uma métrica.

Também existem os modelos `Session`, `Account` e `Verification`, utilizados pela autenticação.

### Relacionamentos e integridade

- Um usuário pode possuir vários dashboards.
- Um dashboard pode possuir várias métricas.
- Uma métrica pode possuir vários registros e, no máximo, uma meta.
- Uma categoria pode estar associada a vários dashboards.
- A exclusão de usuário ou dashboard propaga-se para os dados dependentes conforme as relações definidas no schema.
- A exclusão de categoria é bloqueada no serviço quando existem dashboards vinculados.

## Decisões de implementação

- A sessão identifica o usuário autenticado.
- A autorização administrativa é verificada no servidor e consulta o perfil armazenado no banco.
- Os serviços recebem o identificador do usuário e limitam as consultas aos recursos pertencentes a ele.
- Regras independentes do banco, como o cálculo de progresso das metas, ficam em `src/lib` e podem ser verificadas isoladamente.
- Consultas e ordenações são realizadas pelo Prisma no banco de dados.

Consulte também [Segurança](seguranca.md) e [Regras de negócio](regras-de-negocio.md).
