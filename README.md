# C216-L1

Projetos da disciplina C216 L1 - Sistemas Distribuídos.

## Prática IV: Arquiteturas & APIs com FastAPI

API de itens organizada conforme `arquiteturas_backend_fastapi.md`, com os
cinco métodos HTTP e separação entre testes unitários e de integração exigidos
no enunciado da Prática IV.

```text
backend/
├── app/
│   ├── main.py              # Inicialização e registro das rotas
│   ├── api/
│   │   ├── dependencies.py  # Serviço associado à instância da aplicação
│   │   ├── errors.py        # Conversão de erro de serviço em resposta HTTP
│   │   └── routes/items.py  # Endpoints
│   ├── schemas/item.py      # Contratos e validação Pydantic
│   └── services/item.py     # Operações e armazenamento em memória
├── tests/
│   ├── conftest.py          # Fixtures isoladas por teste
│   ├── unit/               # Testes anteriores, serviço e modelos
│   └── integration/        # API completa com TestClient
├── Dockerfile
├── pyproject.toml
└── poetry.lock
```

### Decisões de implementação

- **Camadas:** `main.py` apenas monta a aplicação. O router recebe HTTP,
  os schemas validam os contratos e o serviço executa as operações. Essa
  separação permite testar o serviço sem fazer requisições HTTP.
- **Recurso:** itens com `id`, `name` e `description`, seguindo o exemplo da
  referência. Não há domínio anterior implementado no backend.
- **Armazenamento:** dados em memória, separados por instância da aplicação.
  Eles são perdidos ao reiniciar e não são compartilhados entre processos.
  Execute com um worker. PostgreSQL permanece no Compose para a evolução
  de persistência prevista nas próximas aulas; a API ainda não usa o banco.
- **Validação:** nome obrigatório, sem espaços nas extremidades, com 1 a 100
  caracteres; descrição opcional com até 500 caracteres. Campos desconhecidos
  são rejeitados. ID deve ser positivo, offset não negativo e limit entre 1 e 100.
- **Atualizações:** PUT substitui o item e limpa a descrição quando omitida;
  PATCH altera apenas os campos enviados. `description: null` apaga a descrição,
  `name: null` é inválido e o corpo de PATCH precisa conter ao menos um campo.
- **Respostas:** criação retorna 201, exclusão 204 sem corpo, item inexistente
  404 e dados inválidos 422. A camada HTTP converte o erro do serviço em 404.
- **Testes/CI:** os cinco testes anteriores da Prática III foram preservados
  em `tests/unit/test_main.py`. A suíte de integração usa TestClient, com nova
  aplicação por teste para evitar vazamento de estado. O CI executa ambas as
  pastas em etapas separadas a cada push e nos PRs para `main` ou `aulas`.
- **Execução:** Makefile e Dockerfile usam `app.main:app`. O CMD do Dockerfile
  foi corrigido para uma instrução JSON válida em uma única linha.

### Executar localmente

Requisitos: Python 3.12+ e Poetry. Na raiz do projeto:

```bash
make install
make run
```

Sem Make (por exemplo, no PowerShell):

```powershell
cd backend
poetry install
poetry run uvicorn app.main:app --reload --port 8000
```

Abra a documentação interativa em <http://localhost:8000/docs>.
O contrato OpenAPI fica em <http://localhost:8000/openapi.json>.

### Endpoints

| Método | Caminho | Comportamento |
| --- | --- | --- |
| GET | `/items?offset=0&limit=10` | Lista itens com paginação |
| GET | `/items/{item_id}` | Consulta um item |
| POST | `/items` | Cria um item |
| PUT | `/items/{item_id}` | Substitui um item |
| PATCH | `/items/{item_id}` | Atualiza campos enviados |
| DELETE | `/items/{item_id}` | Remove um item |

Exemplo de corpo para POST ou PUT:

```json
{"name": "Livro", "description": "Sistemas Distribuídos"}
```

No Swagger, use **Try it out** para criar um item, consulte o ID retornado,
altere-o com PUT/PATCH e remova-o com DELETE.

### Testes automatizados

```bash
make test
make test-unit
make test-integration
```

Alternativa sem Make, dentro de `backend`:

```powershell
poetry run pytest -v
poetry run pytest tests/unit -v
poetry run pytest tests/integration -v
```

A suíte cobre os seis endpoints, dados válidos e inválidos, itens inexistentes,
paginação, diferenças entre PUT e PATCH, exclusão, documentação e OpenAPI.
O workflow está em `.github/workflows/ci-backend.yml`.

### Docker Compose

Copie `.env.example` para `.env` e execute na raiz:

```bash
make build
make up
make logs
make ps
make down
```

Sem Make: `docker compose up --build -d` e `docker compose down`.
A API fica disponível na porta 8000.

### Entrega prevista no enunciado

A entrega acadêmica prevê branch `pratica-4` baseada em `aulas` e PR para
`aulas`, com título `[C216 L1] [Prática 4] Entrega do Relatório da Prática 4`,
labels, autoria e `MatheusNetto1` como reviewer em todas as etapas de review.
O corpo do PR deve explicar as decisões de implementação e o CI deve passar
em cada etapa. O merge depende da aprovação do professor; depois, o link
do PR deve ser enviado pelo aluno no Teams.

### Referências

- Enunciados das Práticas I, II, III e IV fornecidos junto à atividade.
- `arquiteturas_backend_fastapi.md` fornecido junto à atividade.
- [FastAPI: organização com APIRouter](https://fastapi.tiangolo.com/tutorial/bigger-applications/).
- [FastAPI: testes com TestClient](https://fastapi.tiangolo.com/tutorial/testing/).
- [FastAPI: atualizações parciais](https://fastapi.tiangolo.com/tutorial/body-updates/).
