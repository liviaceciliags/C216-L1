# C216-L1

## Prática 7 — integração full-stack

O React agora carrega e cadastra itens pela API FastAPI, com persistência no PostgreSQL. A interface apresenta carregamento, erros de conexão e erros de cadastro; os campos são preservados quando a gravação falha. GET e POST usam `/items/`, sem redirecionamento. As rotas anteriores permanecem compatíveis.

### Execução atual

Requisitos: Docker Desktop com engine Linux em execução; Node.js 22.12+ e npm para testes frontend; Python 3.12+, Poetry e GNU Make para os comandos locais.

Copie `.env.example` para `.env` apenas se ele ainda não existir. Ajuste as credenciais e execute `make up-build`. O fluxo é banco saudável → migration concluída → API saudável → frontend saudável. O serviço de migration deve terminar com código 0.

- Interface: http://localhost:5173
- API: http://localhost:8000/docs
- `make ps`, `make logs-api` e `make down` permitem inspecionar e encerrar a stack sem apagar os dados.
- `docker compose run --rm migrate` reaplica migrations; `docker compose run --rm migrate alembic current` consulta a revisão.
- `make db-upgrade` continua disponível para execução local, com `DATABASE_URL` exportada.

`VITE_API_URL` deve apontar para a API acessível ao navegador (localhost:8000), enquanto `DATABASE_URL` usa `db:5432` dentro dos containers. `CORS_ORIGINS` contém origens explícitas separadas por vírgula. Se alterar as portas públicas, ajuste essas duas variáveis de frontend/CORS. Variáveis VITE são públicas e não devem conter segredos.

A revisão Alembic `0002` torna o nome único, considerando letras maiúsculas e minúsculas distintas. A restrição também protege gravações concorrentes e atualizações. Duplicatas retornam 409 com mensagem legível. Se já houver nomes repetidos no banco da Prática 5, corrija-os antes de aplicar a migration; ela não apaga registros automaticamente.

### Validação

`make frontend-check`, `make frontend-test`, `make frontend-build` e `make test` executam verificações locais. Os testes de interface usam fetch mockado; o E2E usa serviços reais, sem mocks.

Após instalar dependências e o Chromium (`cd frontend`, `npm ci`, `npx playwright install chromium`), execute `make e2e`. O script usa exclusivamente o projeto Compose `lab-e2e`, portas 8001/5174/5433 e volume próprio. Ao terminar, executa `down -v` nesse projeto, preservando o banco de desenvolvimento. Não utilize `lab-e2e` para armazenar dados pessoais. `make frontend-test-e2e` testa uma stack já iniciada usando `E2E_BASE_URL` (padrão http://localhost:5173).

O E2E cadastra um nome único, confirma que o item permanece após recarregar e verifica o erro de duplicata. `make check-all` inclui backend, frontend e a stack E2E, exigindo Docker funcional. O workflow frontend mantém jobs separados e passa a executar `make e2e`.

Para validação manual: cadastre um item, atualize a página e confira sua presença; tente repetir o nome e observe a mensagem. Nas ferramentas de rede do navegador, confira OPTIONS e POST e o cabeçalho `access-control-allow-origin`.

A entrega desta atividade usa `pratica-7` com base em `aulas`. O projeto final é uma entrega separada e não faz parte dessas alterações.

## Histórico das práticas anteriores

As seções abaixo registram as etapas anteriores. Para executar a versão atual, utilize as instruções da Prática 7 acima; o frontend já não usa armazenamento apenas em memória.


Projeto da disciplina C216 L1 - Sistemas Distribuídos.

## Prática 5: PostgreSQL, SQLAlchemy e migrations

A API de itens da Prática IV agora persiste os dados no PostgreSQL. O contrato HTTP foi preservado, incluindo paginação, validações, PUT, PATCH e respostas de erro.

```text
Request -> Route -> Service -> Repository -> SQLAlchemy -> PostgreSQL
```

```text
backend/
├── app/
│   ├── main.py              # Montagem e ciclo de vida da engine
│   ├── api/                 # Rotas, dependências e respostas HTTP
│   ├── core/config.py       # DATABASE_URL obtida do ambiente
│   ├── database/            # Base declarativa, engine e sessão
│   ├── models/item.py       # Modelo ORM: tabela items
│   ├── repositories/item.py # Consultas e gravações com SQLAlchemy
│   ├── schemas/item.py      # Contratos Pydantic
│   └── services/item.py     # Operações do recurso
├── alembic/
│   ├── env.py
│   ├── script.py.mako
│   └── versions/0001_create_items.py
├── tests/
│   ├── unit/                # Serviço com dublê, schemas e configuração
│   └── integration/         # API, repository, migrations e persistência
├── alembic.ini
├── Dockerfile
├── pyproject.toml
└── poetry.lock
```

### Decisões de implementação

- **ORM e schemas separados:** o modelo Item define a tabela e os schemas Pydantic definem a entrada e a saída HTTP. `from_attributes` converte atributos do ORM para o contrato de resposta.
- **Repository:** concentra consultas, ordenação por ID, paginação e gravações. O serviço passa a utilizar esse repository em vez de um dicionário.
- **Sessões:** uma sessão por requisição, encerrada ao final. As gravações fazem commit e exceções provocam rollback. A engine é descartada no encerramento da aplicação.
- **Banco:** PostgreSQL 16 no Compose, com volume nomeado e healthcheck. A URL vem do ambiente e usa `db` dentro da rede dos containers.
- **Migrations:** a revisão `0001` cria `items`, com chave primária e restrições de tamanho. A aplicação não usa `create_all`. O serviço `migrate` aplica as migrations antes de iniciar a API.
- **Contrato preservado:** POST retorna 201, DELETE 204 sem corpo, recurso inexistente 404 e entrada inválida 422. PUT substitui o item e limpa a descrição omitida. PATCH mantém campos omitidos, aceita `description: null` e rejeita corpo vazio ou `name: null`.
- **Testes:** os testes anteriores foram preservados. Testes unitários usam um dublê de repository. Testes de integração aplicam a migration antes de exercitar a API. O CI utiliza PostgreSQL real; localmente, sem servidor, a mesma suíte usa um arquivo SQLite temporário por teste.

### Executar com Docker Compose

Requisitos: Docker Desktop em execução, com suporte a containers Linux. Na raiz:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
docker compose ps -a
docker compose logs migrate api
```

Se `.env` já existir, ajuste os valores nele em vez de substituir sua configuração. As credenciais `POSTGRES_*` e `DATABASE_URL` devem se referir ao mesmo banco. O exemplo usa `app` como banco e usuário; escolha uma senha para seu ambiente.

```env
POSTGRES_DB=app
POSTGRES_USER=app
POSTGRES_PASSWORD=change-me
POSTGRES_PORT=5432
DATABASE_URL=postgresql+psycopg://app:change-me@db:5432/app
```

O fluxo é `db saudável -> migrate concluído -> api`. O container `migrate` terminar com código 0 é esperado. Os dados ficam no volume `postgres_data` e sobrevivem a reinícios da API.

- Swagger: <http://localhost:8000/docs>
- OpenAPI: <http://localhost:8000/openapi.json>

Para encerrar sem apagar dados: `docker compose down`. Alterar usuário/senha no `.env` não altera credenciais de um banco já inicializado.

### Executar a API fora do Docker

Requisitos: Python 3.12+, Poetry e PostgreSQL disponível. Para usar o banco do Compose, execute `docker compose up -d db` na raiz. A porta publicada fica restrita a `127.0.0.1`.

Dentro de `backend`, use `localhost` em vez de `db`:

```powershell
poetry install
$env:DATABASE_URL = "postgresql+psycopg://app:change-me@localhost:5432/app"
poetry run alembic upgrade head
poetry run uvicorn app.main:app --reload --port 8000
```

Fora do Compose, exporte `DATABASE_URL` no terminal; a API não carrega `.env` automaticamente. Ajuste senha e porta aos valores escolhidos. Senhas com caracteres reservados de URL precisam de codificação percentual.

### Endpoints

| Método | Caminho | Comportamento |
| --- | --- | --- |
| GET | `/items?offset=0&limit=10` | Lista itens ordenados por ID |
| GET | `/items/{item_id}` | Consulta um item |
| POST | `/items` | Cria e persiste um item |
| PUT | `/items/{item_id}` | Substitui um item |
| PATCH | `/items/{item_id}` | Atualiza os campos enviados |
| DELETE | `/items/{item_id}` | Remove um item |

Nome: 1 a 100 caracteres após remover espaços das extremidades. Descrição opcional com até 500 caracteres. ID positivo; offset >= 0; limit entre 1 e 100.

Exemplo de POST ou PUT:

```json
{"name": "Notebook", "description": "Sistemas Distribuídos"}
```

### Validar persistência após reiniciar

Com os containers em execução, na raiz:

```powershell
$item = Invoke-RestMethod -Method Post -Uri http://localhost:8000/items -ContentType application/json -Body '{"name":"Notebook","description":"Persistência"}'
Invoke-RestMethod -Uri "http://localhost:8000/items/$($item.id)"
docker compose restart api
# Aguarde a API voltar a responder antes da próxima consulta.
Invoke-RestMethod -Uri "http://localhost:8000/items/$($item.id)"
docker compose exec db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT * FROM items;"'
```

O mesmo ID deve continuar disponível após o reinício. A suíte automatizada também verifica persistência entre duas instâncias independentes da aplicação.

### Migrations

Dentro de `backend`, com `DATABASE_URL` exportada:

```powershell
poetry run alembic revision --autogenerate -m "descricao da alteracao"
# Revise o arquivo gerado antes de aplicar.
poetry run alembic upgrade head
poetry run alembic current
poetry run alembic history
poetry run alembic check
```

No Docker, `docker compose run --rm migrate` aplica migrations. Para consultar a revisão, use `docker compose run --rm migrate alembic current`. Downgrade deve ser planejado: reverter a migration inicial remove a tabela e seus dados.

### Testes, formatação e lint

Dentro de `backend`:

```powershell
poetry run ruff check app tests alembic
poetry run ruff format --check app tests alembic
poetry run pytest -v
poetry run pytest tests/unit -v
poetry run pytest tests/integration -v
```

Sem `TEST_DATABASE_URL`, os testes de integração usam SQLite em arquivos temporários e criam a estrutura via Alembic. Isso valida a persistência local, mas não substitui os testes contra PostgreSQL.

Para testar PostgreSQL, exporte uma URL de banco destinado a testes:

```powershell
$env:TEST_DATABASE_URL = "postgresql+psycopg://app:change-me@localhost:5432/app"
poetry run pytest tests/integration -v
```

Cada teste cria e remove seu próprio schema `test_<identificador>`, usando `search_path`. O usuário precisa de permissão para criar schemas. Tabelas existentes nos demais schemas não são alteradas.

O CI sobe PostgreSQL 16 e executa lint, formatação, testes unitários, todos os testes de integração contra PostgreSQL e a verificação das migrations.

### Comandos Make

Com GNU Make instalado, execute na raiz:

| Comando | Ação |
| --- | --- |
| `make install` | Instala dependências com Poetry |
| `make format` | Organiza imports e formata o código |
| `make lint` | Verifica estilo e formatação |
| `make test` | Executa toda a suíte |
| `make test-unit` | Executa apenas testes unitários |
| `make test-integration` | Executa apenas integração |
| `make up-build` | Constrói e inicia os serviços |
| `make logs-api` | Acompanha logs da API |
| `make db-upgrade` | Aplica migrations na DATABASE_URL exportada |
| `make db-migration msg="alteracao"` | Gera migration para revisão |
| `make db-current` | Mostra a revisão aplicada |
| `make db-history` | Mostra o histórico |

`make up`, `down`, `build`, `logs`, `ps` e `run` continuam disponíveis.

### Entrega

Branch `pratica-5`, criada a partir de `aulas` atualizada pelo remoto. O PR deve ter `aulas` como base e seguir o modelo de entrega da disciplina, com decisões de implementação, labels e revisão de `MatheusNetto1`.

### Referências

- Material fornecido: `postgresql-sqlalchemy-migrations.md`.
- [SQLAlchemy: sessões e transações](https://docs.sqlalchemy.org/en/20/orm/session_basics.html).
- [Alembic: receitas](https://alembic.sqlalchemy.org/en/latest/cookbook.html).
- [Docker Compose: ordem de inicialização](https://docs.docker.com/compose/how-tos/startup-order/).

## Prática 6 — Frontend independente

O diretório `frontend/` contém um gerenciador de itens em JavaScript, React e Tailwind CSS. Os dados ficam no estado do App e são perdidos ao recarregar. Não há chamadas HTTP ao backend nem persistência local nesta etapa.

Requisitos: Node.js 22.12+ e npm. Dentro de `frontend`:

```bash
npm ci
npm run dev
```

Abra http://localhost:5173. Para verificar a entrega:

```bash
npm run check
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

`ItemForm` controla o formulário; `ItemList` apresenta os itens; `validation.js` concentra a validação pura. O nome é obrigatório, com no máximo 100 caracteres após remover espaços nas extremidades. A descrição é opcional. IDs estáveis são gerados com `crypto.randomUUID()`.

A interface tem rótulos associados aos campos, erros anunciados com `role="alert"`, foco visível e adaptação a telas pequenas. Tailwind v4 está integrado pelo plugin do Vite. Biome faz lint, formatação e organização de imports.

Os testes ficam separados em `tests/unit`, `tests/integration` (Vitest + Testing Library) e `tests/e2e` (Playwright/Chromium). O Playwright inicia o Vite automaticamente. O CI tem um job de lint/formatação e um job de testes/build/E2E que depende do primeiro, conforme solicitado na aula.

Na raiz, use os alvos `frontend-install`, `frontend-dev`, `frontend-lint`, `frontend-format`, `frontend-check`, `frontend-test`, `frontend-test-e2e` e `frontend-build` do Makefile. `make check-all` executa as verificações do backend e do frontend; requer também as dependências Python e Chromium instaladas.

A branch da entrega é `pratica-6`, com base em `aulas`. Labels indicadas no material: `Frontend`, `Test` e `Prática 6`. Integração com a API e containerização ficam para a Prática 7.
