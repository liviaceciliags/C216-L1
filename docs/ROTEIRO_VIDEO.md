# Roteiro de demonstração

Grave de 5 a 10 minutos, com sua própria narração e a aplicação real. Revise o código antes e não apresente verificações que não foram executadas.

1. Apresente o problema, o marketplace e os quatro papéis. Explique o recorte de um produto por pedido.
2. Mostre `docker compose up --build -d --wait`, os três serviços saudáveis e `alembic current`. Explique rede interna, volume e o significado de `localhost`.
3. Como produtor, cadastre um anúncio, recarregue a página e edite preço/estoque. Demonstre exclusão usando outro anúncio.
4. Como cliente, filtre cidade/categoria e compre. Explique que preço e estoque são controlados pelo servidor e que não existe cobrança online.
5. Confirme e prepare o pedido como produtor. Como entregador, assuma e conclua a entrega. Atualize a sessão do cliente para mostrar o estado final. Demonstre retirada/cancelamento se houver tempo.
6. Mostre perfil e administração. Explique por que o cadastro público não cria administrador e por que produtores só alteram seus próprios anúncios.
7. Mostre rota, serviço, repositório, schema, model e migração. Explique transação e snapshots do pedido.
8. Mostre resultados de Pytest, Vitest, Playwright e os três jobs do CI no PR aberto.
9. Reinicie a API e mostre a persistência. Encerre com os limites do MVP: pagamento eletrônico, carrinho múltiplo, upload de fotos e recuperação de senha.

Depois de gravar, disponibilize o vídeo aos avaliadores, inclua o link no README e envie os links solicitados no Teams. Mantenha o PR aberto durante a avaliação.

## Perguntas para revisão

- Por que nunca retornar o hash da senha na API?
- Como logout/suspensão invalidam sessões?
- Por que CORS não é autenticação?
- O que impede duas compras de consumir o último item?
- Por que o pedido guarda preço e endereço da compra?
- Por que testar concorrência em PostgreSQL, além dos testes SQLite?
- Por que excluir um anúncio não remove pedidos?
- Como o E2E evita apagar os dados de desenvolvimento?
- Quais pontos precisam evoluir para operar comercialmente?
