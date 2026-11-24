# Feira da Terra

Marketplace de agricultura local para C216 — Sistemas Distribuídos (2026.2). Produtores anunciam alimentos, clientes compram com retirada ou entrega, e entregadores acompanham o transporte na mesma cidade. A interface adapta o [Agro — Grocery Mobile App](https://www.figma.com/design/CUf9W4D6fQicFWYZMkgN0H/Agro---Grocery-Mobile-App--Community-?node-id=0-1) para desktop e celular.

## Funcionalidades

| Perfil | Funcionalidades |
| --- | --- |
| Visitante | Catálogo público, busca por nome/cidade, categorias e filtro de entrega |
| Cliente | Cadastro, login, perfil, compra, consulta e cancelamento antes do preparo |
| Produtor | Perfil, CRUD de anúncios, estoque, confirmação/preparo e conclusão de retirada |
| Entregador | Perfil, entregas prontas na sua cidade/UF, atribuição e conclusão |
| Administrador | Consulta, suspensão/reativação de contas e moderação de anúncios |

Cada pedido contém um produto e uma quantidade. Na entrega, a cidade/UF do cliente deve coincidir com a do produto. O pagamento é combinado com o produtor: não há cobrança online, cartão ou taxa de frete calculada pela plataforma. O local de retirada é público; o endereço do cliente fica restrito aos envolvidos no pedido e ao administrador. As imagens são ilustrações de categorias, não fotos dos anúncios.

## Tecnologias e organização

Backend: Python, FastAPI, Pydantic, SQLAlchemy 2, Psycopg, PostgreSQL 17, Alembic, Poetry, Ruff e Pytest. Frontend: React em JavaScript, Vite, Tailwind CSS, React Router, Biome, Vitest, Testing Library e Playwright. Infraestrutura: Docker Compose, Nginx e GitHub Actions.

```text
backend/
  app/api/routes/    HTTP, dependências e permissões
  app/schemas/       validação e serialização
  app/services/      regras de negócio e transações
  app/repositories/  consultas e persistência
  app/models/        entidades SQLAlchemy
  app/core/          configuração, segurança e erros
  app/database.py    engine e ciclo de vida das sessões
  alembic/           migrações versionadas
  tests/             testes unitários e de integração
frontend/
  src/components/    componentes compartilhados
  src/context/       usuário autenticado
  src/hooks/         carregamento e atualização de dados
  src/pages/         telas dos fluxos
  src/services/      cliente HTTP
  src/lib/           formatação e ações de pedidos
  tests/             Vitest e Playwright
scripts/e2e.mjs      stack de teste isolada
.github/workflows/ci.yml
```

Rotas chamam serviços, que aplicam regras e usam repositórios. A exclusão de anúncio é lógica e preserva pedidos. Cada pedido guarda nome, preço, unidade, região e endereços da compra. Preços usam `Decimal`/`NUMERIC`; o servidor calcula o total e controla o estoque.

## Executar com Docker

Pré-requisitos: Git, Docker Desktop com mecanismo Linux funcionando (WSL 2 no Windows) e Docker Compose v2. Make é opcional. A execução via Docker não exige Python ou Node no computador.

```bash
git switch projeto-final
```

Na primeira execução, copie o exemplo. No PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux/macOS: `cp .env.example .env`. Revise `.env` e execute:

```bash
docker compose up --build -d --wait
docker compose ps
```

Equivalente: `make up-build`. A API espera o PostgreSQL saudável e aplica `alembic upgrade head` automaticamente antes de iniciar. O frontend aguarda a API.

- Interface: [http://localhost:5173](http://localhost:5173).
- Documentação da API: [http://localhost:8000/docs](http://localhost:8000/docs).
- Saúde: `/health`; conexão com banco: `/health/ready`.

O banco começa vazio. Cadastre um produtor e publique produtos; depois cadastre um cliente para comprar. Use janelas privadas ou navegadores separados para demonstrar os papéis simultaneamente. O administrador é criado somente por comando local:

```bash
docker compose exec api python -m app.cli create-admin --email admin@example.com --name "Administrador" --city "Santa Rita do Sapucaí" --state MG
```

A senha é solicitada sem exibição e precisa ter ao menos 12 caracteres. Não há senha administrativa padrão; contas existentes não são promovidas pelo comando.

## Configuração

| Variável | Uso / valor do exemplo |
| --- | --- |
| `POSTGRES_USER` | Usuário PostgreSQL: `feira` |
| `POSTGRES_PASSWORD` | Senha local de exemplo; substitua antes de usar dados reais |
| `POSTGRES_DB` | Banco: `feira` |
| `API_PORT` / `FRONTEND_PORT` | Portas publicadas: `8000` / `5173` |
| `VITE_API_URL` | URL pública da API no navegador: `http://localhost:8000`; requer rebuild ao mudar |
| `CORS_ORIGINS` | Origens exatas separadas por vírgulas; sem `*` |
| `COOKIE_SECURE` | `false` apenas em HTTP local; `true` para HTTPS |
| `SESSION_HOURS` | Validade da sessão: `12`, entre 1 e 168 horas |
| `DATABASE_URL` | Backend fora do Docker; no Compose é montada usando o host `db` |
| `TEST_DATABASE_URL` | PostgreSQL de teste para migrações/concorrência; nunca produção |
| `E2E_BASE_URL` | Interface para Playwright em stack existente; padrão `http://localhost:5173` |

No Compose de exemplo, use senha alfanumérica com `_` ou `-`; outros caracteres reservados exigem codificação na URL de conexão. `VITE_*` é público: nunca inclua segredos. Arquivos `.env`, ambientes e artefatos gerados estão ignorados pelo Git.

Frontend e API devem usar o mesmo hostname (ambos `localhost` ou ambos `127.0.0.1`), devido ao cookie SameSite. Ao trocar portas, ajuste `VITE_API_URL` e `CORS_ORIGINS`. No navegador, `localhost` é o computador; dentro da API o banco usa `db`. PostgreSQL não é publicado para fora da rede Compose.

## Manutenção e migrações

```bash
docker compose logs --tail 100
docker compose exec api alembic current
docker compose exec api alembic history
docker compose exec api alembic upgrade head
docker compose restart api
docker compose down
```

`down` preserva o volume de desenvolvimento; não acrescente `--volumes` se quiser manter os dados. Após mudar código ou variáveis do Vite, execute `docker compose up --build -d --wait` novamente.

Para criar uma migração, configure um PostgreSQL de desenvolvimento e, em `backend`, execute `poetry run alembic revision --autogenerate -m "descricao"`. Revise o arquivo, aplique `poetry run alembic upgrade head` e versione a alteração. Não altere migrações já aplicadas em ambiente compartilhado.

## Desenvolvimento e testes

Para ferramentas fora dos contêineres: Python 3.12/3.13, Poetry 2.4.1, Node.js 22.12+ e npm. Os lockfiles registram as versões resolvidas.

```bash
cd backend
poetry install
poetry run ruff check .
poetry run ruff format --check .
poetry run pytest
cd ../frontend
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
cd ..
node scripts/e2e.mjs
```

O último comando (`make e2e`) usa exclusivamente o projeto Compose `feira-e2e`, API em 8001, frontend em 5174 e volume próprio. Exercita Chromium → React → FastAPI → PostgreSQL sem mocks; ao terminar, remove apenas os recursos desse projeto de teste. Não utilize esse nome para dados de desenvolvimento. Relatórios: `frontend/playwright-report`.

Testes comuns do backend usam SQLite em memória para isolamento. Com `TEST_DATABASE_URL`, três testes adicionais verificam migrações reais e concorrência PostgreSQL em schema aleatório, removido ao final. O CI fornece o PostgreSQL; SQLite não é utilizado pela aplicação entregue.

Playwright cobre CRUD persistido após recarregar, compra/preparo/entrega com sessões separadas e layout mobile. Vitest/Testing Library cobrem carregamento, resultado vazio, conexão, login, cadastro, compra e ações de pedidos.

| Make | Finalidade |
| --- | --- |
| `install` / `frontend-install` | Dependências |
| `test` / `frontend-test` | Testes backend/frontend |
| `lint` / `frontend-check` | Lint e formatação |
| `format` | Formata backend; frontend: `npm --prefix frontend run format` |
| `run` / `frontend-dev` | Servidores de desenvolvimento |
| `frontend-build` | Build de produção |
| `up-build` / `down` / `ps` / `logs` | Contêineres |
| `db-upgrade` / `db-current` | Migrações |
| `e2e` / `check-all` | E2E / todas as verificações |

Para API fora do Docker, copie `backend/.env.example` para `backend/.env` e configure um PostgreSQL acessível. Para desenvolver só a interface, mantenha a API ligada e use `npm --prefix frontend run dev`; se a porta 5173 estiver ocupada pelo Compose, pare apenas seu frontend com `docker compose stop frontend`.

## Segurança e limites

Senhas usam Argon2. Sessões têm tokens aleatórios, hash no banco, expiração e cookie HttpOnly/SameSite; logout revoga a sessão, e suspensão revoga todas as sessões da conta. Mutações exigem origem permitida quando presente e `X-Requested-With: FeiraDaTerra`, forçando preflight em requisições de outra origem. Isso complementa a autorização por papel e propriedade no servidor. Chamadas manuais também precisam desse cabeçalho.

Login/cadastro têm limite de 30 solicitações por IP/minuto em memória, adequado ao processo único do MVP. Múltiplas instâncias exigem limite compartilhado. Para operação comercial ainda são necessários HTTPS, backups, observabilidade, auditoria administrativa, política de privacidade e recuperação de senha. O Compose destina-se à avaliação local e publica portas somente no loopback.

Estoque e pedido são atualizados na mesma transação, com bloqueio e atualização condicional. Uma chave de idempotência evita duplicar compras repetidas. Cancelamento só é permitido antes do estado `ready` e restitui estoque uma vez. O entregador só assume pedidos prontos na sua região.

## Histórico e entrega acadêmica

Cada incremento foi desenvolvido em sua branch e integrado em `projeto-final`. Consulte [contribuição](CONTRIBUTING.md), [plano](docs/PLANO.md), [design](docs/DESIGN.md) e [roteiro de vídeo](docs/ROTEIRO_VIDEO.md).

- [PR de avaliação #1](https://github.com/liviaceciliags/Projeto-Final---C216/pull/1): manter aberto, sem merge em `main`.
- [GitHub Actions](https://github.com/liviaceciliags/Projeto-Final---C216/actions): conferir os três jobs do commit mais recente.
- Vídeo: **pendente de gravação e inclusão do link pelo aluno**.
- Prazo no PDF: **28/11/2026**; enviar links do repositório/PR e vídeo na atividade do Teams.

O aluno deve revisar e compreender a implementação e narrar sua própria demonstração. O vídeo não foi gravado e nenhuma entrega foi enviada ao Teams.

### Ambiente de validação

Ruff, Biome, build e testes locais foram executados durante os incrementos. PostgreSQL e Docker Compose são validados no CI. Nesta máquina, o Docker Linux não iniciou porque `wsl --status` retornou `Wsl/CallMsi/Install/REGDB_E_CLASSNOTREG`. Esse problema do ambiente precisa ser resolvido para usar o Compose localmente.
