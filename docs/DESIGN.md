# Adaptação visual

Referência: [Agro — Grocery Mobile App (Community)](https://www.figma.com/design/CUf9W4D6fQicFWYZMkgN0H/Agro---Grocery-Mobile-App--Community-?node-id=0-1).

As telas de login, cadastro, home, categorias, busca, produto e pedidos foram consultadas visualmente no Figma. A implementação adapta a referência mobile ao domínio de agricultura local e ao desktop: verde como cor principal, superfícies claras, campos suaves, categorias coloridas, cartões de produtos e navegação inferior em telas pequenas.

O nome, os textos, as ilustrações vetoriais de categorias e as áreas de produtor, entregador e administrador são específicos deste projeto. As ilustrações não representam fotos reais dos produtos. Não há marcas, descontos, avaliações ou certificações inventadas para anúncios. O MVP não cobra pagamentos online.

O CSS contém seletores separados por componente e ajustes responsivos. A regra Biome `noDescendingSpecificity` foi desativada porque sinalizava elementos pertencentes a componentes distintos como se competissem entre si; as demais regras recomendadas continuam ativas. O token de invalidação no hook `useResource` tem supressão pontual documentada porque é necessário recarregar dados após mutações.
