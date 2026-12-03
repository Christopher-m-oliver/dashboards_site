# API

As rotas de negócio exigem uma sessão autenticada, exceto a verificação de banco e as rotas de autenticação gerenciadas pelo Better Auth. Os endpoints protegidos identificam o usuário pela sessão; o identificador do usuário não deve ser enviado pelo cliente como forma de definir propriedade.

## Rotas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| `GET`, `POST` | `/api/dashboards` | Usuário autenticado | Listar e criar dashboards |
| `GET`, `PATCH`, `DELETE` | `/api/dashboards/{id}` | Proprietário | Consultar, editar e excluir dashboard |
| `GET`, `POST` | `/api/dashboards/{id}/metrics` | Proprietário | Listar e criar métricas |
| `GET`, `PATCH`, `DELETE` | `/api/dashboards/{id}/metrics/{metricId}` | Proprietário | Consultar, editar e excluir métrica |
| `GET`, `POST` | `/api/dashboards/{id}/metrics/{metricId}/entries` | Proprietário | Listar e criar registros |
| `GET`, `PATCH`, `DELETE` | `.../entries/{entryId}` | Proprietário | Consultar, editar e excluir registro |
| `GET`, `PUT`, `DELETE` | `/api/dashboards/{id}/metrics/{metricId}/goal` | Proprietário | Consultar, definir e remover meta |
| `POST` | `/api/templates` | Usuário autenticado | Criar dashboard a partir de modelo |
| `GET`, `POST` | `/api/admin/categories` | Administrador | Listar e criar categorias |
| `PATCH`, `DELETE` | `/api/admin/categories/{id}` | Administrador | Renomear e excluir categoria |
| `GET` | `/api/health/db` | Público | Verificar conexão com o banco |
| `GET`, `POST` | `/api/auth/*` | Conforme Better Auth | Operações de autenticação |

## Exemplos

### Criar dashboard

```http
POST /api/dashboards
Content-Type: application/json

{
  "title": "Estudos da semana",
  "description": "Acompanhamento de leitura e estudo"
}
```

Resposta de sucesso: `201 Created`, com o dashboard criado no campo `data`.

### Criar métrica

```http
POST /api/dashboards/{id}/metrics
Content-Type: application/json

{
  "name": "Horas estudadas",
  "unit": "hrs",
  "valueType": "DURATION",
  "aggregation": "SUM"
}
```

Resposta de sucesso: `201 Created`.

### Definir meta

```http
PUT /api/dashboards/{id}/metrics/{metricId}/goal
Content-Type: application/json

{
  "targetValue": 10,
  "period": "WEEKLY"
}
```

Resposta de sucesso: `200 OK`.

### Registrar valor

```http
POST /api/dashboards/{id}/metrics/{metricId}/entries
Content-Type: application/json

{
  "value": 3.5,
  "recordedAt": "2026-12-01T15:00:00.000Z"
}
```

Resposta de sucesso: `201 Created`.

## Códigos de resposta

| Status | Significado |
|---|---|
| `200` | Consulta ou atualização concluída |
| `201` | Recurso criado |
| `204` | Exclusão concluída sem corpo de resposta |
| `400` | Corpo, campo ou valor inválido |
| `401` | Sessão ausente ou inválida |
| `403` | Usuário autenticado sem permissão administrativa |
| `404` | Recurso inexistente ou não pertencente ao usuário |
| `409` | Conflito, como tentativa de excluir categoria em uso |
| `500` | Erro interno |

## Isolamento e autorização

- Usuários comuns não acessam endpoints administrativos.
- A propriedade dos dashboards e recursos associados é verificada no servidor.
- Recursos de outro usuário retornam `404`, evitando confirmar a existência de identificadores privados.
- O perfil administrativo não concede acesso aos dashboards privados de terceiros.

Os exemplos são ilustrativos. Consulte as implementações em `src/app/api` para os campos aceitos e respostas específicas de cada endpoint.
