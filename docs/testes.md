# Testes e verificações

## Verificações executáveis

| Verificação | Comando | Objetivo |
|---|---|---|
| Análise estática | `npm run lint` | Identificar problemas reportados pelo ESLint |
| Build | `npm run build` | Verificar compilação e tipos em build de produção |
| Lógica de metas | `npx tsx scripts/check-goal-progress.ts` | Conferir agregações, períodos e histórico |
| Migrations | `npx prisma migrate status` | Verificar o estado das migrations |
| Acesso de visitante | `bash scripts/check-visitor.sh` | Conferir páginas públicas, redirecionamentos e respostas de API sem sessão |

O script de visitante deve ser executado com o PostgreSQL e o servidor da aplicação em execução.

## Testes de autenticação e autorização

Foram realizadas verificações manuais com contas de usuário comum e administrador. Os cenários incluem:

- acesso de usuário comum a rotas administrativas, que deve ser negado;
- acesso administrativo às operações de categorias;
- tentativa de consultar ou alterar dashboards pertencentes a outra conta;
- tentativa de alterar o próprio perfil por meio de uma requisição de atualização de conta;
- rejeição de payloads inválidos nas operações de métricas, registros e metas.

O comportamento esperado é `403` para operações administrativas sem permissão e `404` para recursos que não pertencem ao usuário autenticado.

## Verificação manual da interface

A revisão manual considera os fluxos principais da aplicação: navegação pública, autenticação, dashboards, métricas, registros, metas, análises, configurações e administração de categorias. Também considera a apresentação em telas menores.

## Limitações da cobertura

A verificação da lógica de metas é executada por script. Os cenários de autorização e a revisão da interface são testes manuais; não há, neste momento, uma suíte automatizada abrangente de testes de integração.
