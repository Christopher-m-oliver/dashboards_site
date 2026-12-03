# Regras de negócio

## Tipos de métrica

Cada métrica possui um tipo de valor e uma forma de agregação.

| Campo | Valores | Significado |
|---|---|---|
| `valueType` | `NUMBER`, `CURRENCY`, `PERCENTAGE`, `DURATION` | Formato do valor acompanhado |
| `aggregation` | `LATEST`, `SUM` | Como os registros são combinados |

- `LATEST`: considera o registro mais recente do período.
- `SUM`: soma os registros do período.

## Períodos de meta

| Valor | Comportamento |
|---|---|
| `TOTAL` | Considera o conjunto de registros, sem reinício periódico. |
| `DAILY` | Considera os registros do dia atual. |
| `WEEKLY` | Considera a semana atual, iniciada na segunda-feira. |
| `MONTHLY` | Considera o mês atual. |

Os períodos recorrentes são calculados considerando o horário de Brasília (UTC−3).

## Progresso e histórico

O progresso compara o valor agregado no período com o valor definido como meta. Uma meta é considerada atingida quando o valor agregado é igual ou superior ao objetivo.

O histórico apresenta até oito períodos e indica quais atingiram a meta. Ele é calculado a partir dos registros existentes, não armazenado em uma tabela separada. Assim, a edição ou exclusão de um registro também altera os resultados históricos calculados.

Quando não há meta definida, métricas com agregação `SUM` apresentam o total acumulado; métricas `LATEST` apresentam o último valor registrado.

## Datas dos registros

As datas são validadas no servidor. O intervalo aceito começa em 01/01/2000 e vai até o dia atual, considerando o horário de Brasília. A interface utiliza o formato `dd/mm/aaaa`.

A ordenação dos registros considera a data informada (`recordedAt`), e não a ordem em que foram cadastrados.

## Categorias

O slug é gerado a partir do nome da categoria na criação. Renomear uma categoria altera seu nome, mas preserva seu slug, utilizado para manter referências associadas à categoria.

Uma categoria que possui dashboards vinculados não pode ser excluída.
