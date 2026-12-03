# Segurança

Este documento descreve os mecanismos relevantes de autenticação, autorização e tratamento de dados identificados na implementação.

## Autenticação

A autenticação é gerenciada pelo Better Auth, integrado ao PostgreSQL por meio do adaptador Prisma. As rotas de autenticação ficam sob `/api/auth/*`.

As páginas da área autenticada verificam a sessão no servidor. Sem uma sessão válida, o usuário é redirecionado para `/login`.

## Autorização e propriedade

O controle de acesso considera três aspectos:

1. **Sessão:** identifica quem está fazendo a requisição.
2. **Perfil:** determina se a conta pode executar operações administrativas.
3. **Propriedade:** limita o acesso aos dashboards e dados pertencentes ao usuário.

O campo `role` possui valor padrão `USER` e é configurado com `input: false` no Better Auth, impedindo que seja definido pelo fluxo público de cadastro ou atualização de conta.

A verificação administrativa consulta o perfil no banco. Nas operações de dashboard, métricas, registros e metas, os serviços recebem o identificador do usuário autenticado e verificam a propriedade do recurso.

Administradores podem gerenciar categorias, mas não recebem acesso automático aos dados privados dos demais usuários.

## SQL injection

As operações de persistência observadas utilizam Prisma Client (`findMany`, `findFirst`, `findUnique`, `create`, `update`, `deleteMany` e operações relacionadas), em vez de montar instruções SQL por concatenação de strings.

O Prisma parametriza os valores das consultas construídas por sua API normal, reduzindo o risco de SQL injection. Caso consultas SQL raw sejam adicionadas futuramente, devem utilizar parâmetros, nunca concatenar diretamente valores recebidos do usuário.

## Cross-site scripting (XSS)

A interface utiliza React. Quando valores fornecidos pelo usuário são renderizados como texto em JSX, React realiza o escaping necessário para que o conteúdo seja tratado como texto, e não como HTML executável.

Não se deve inserir conteúdo não confiável por meio de `dangerouslySetInnerHTML`, construir HTML manualmente com dados do usuário ou utilizar valores não validados em contextos executáveis. Se a aplicação passar a aceitar conteúdo HTML, será necessário adotar sanitização apropriada ao contexto.

## Validação de entrada

As rotas verificam o formato do corpo recebido e validam campos conforme a operação: tipos, campos permitidos, valores numéricos, enumerações, datas e obrigatoriedade. A validação no cliente melhora a experiência, mas a validação no servidor é a que protege as operações.

## Escopo

Esses mecanismos atendem a requisitos de proteção do projeto, mas não representam uma auditoria de segurança completa nem garantem imunidade a todas as classes de vulnerabilidade. Segredos e credenciais de ambientes publicados devem ser configurados fora do repositório.
