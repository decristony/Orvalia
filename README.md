# Orvália

Loja virtual de semijoias, com cara de aplicativo no celular, feita pela [Orvion Web](https://orvionweb.com).

## [Abrir a loja: decristony.github.io/Orvalia](https://decristony.github.io/Orvalia/)

[![Página inicial da Orvália no computador e no celular](docs/orvalia.webp)](https://decristony.github.io/Orvalia/)

> A Orvália é uma marca fictícia, criada para demonstração. Nada é vendido.

## O que dá para testar no link

A página do link é uma versão estática, no GitHub Pages. Ela não tem servidor, então:

| Funciona no link | Só na loja completa |
|---|---|
| Capa com banners, categorias, coleções e páginas de produto | Compra: endereço, entrega, pagamento e revisão |
| Escolha de aro e banho, com a foto e o estoque da opção | Conta de cliente e acompanhamento de pedido |
| Sacola, com quantidade e desfazer | Cupom de desconto |
| Favoritos, busca, filtros e ordenação | Painel para cadastrar produtos, preços e banners |

A sacola e os favoritos ficam só no navegador de quem visita. Nenhum dado pessoal é pedido.

## O que tem no projeto

- **Loja** (`apps/storefront`): Next.js 16, React 19 e Tailwind CSS 4. O visual da marca está em `src/themes/orvalia` e `src/components/boutique`.
- **Painel e API** (`apps/backend`): Medusa 2.23.2, com a marca da loja no painel, edição rápida de preços, importação de produtos e edição de banners e textos.
- **Marca** (`clients/orvalia`): cores, textos, logotipo e créditos das fotos.
- **Demonstração** (`apps/storefront/demo`): dados, fotos e o gerador da versão estática.

O projeto traz também os temas Aurora, Terra e Geada, da mesma base.

## Rodar a loja completa

Precisa de Node.js 22.23.4 ou mais novo, Docker e Git.

```bash
cp .env.example .env
cp apps/backend/.env.template apps/backend/.env     # preencha JWT_SECRET, COOKIE_SECRET e STORE_CLIENT=orvalia
npm install
npm run infra:up                                    # Postgres, Valkey e armazenamento de imagens
npm run db:migrate -w apps/backend
npm run setup:store -w apps/backend                 # região, estoque, tema; mostra a chave da loja
./infra/scripts/create-admin.sh voce@exemplo.com    # no Windows: create-admin.ps1
npm run backend:dev                                 # painel em http://localhost:9000/app
```

Copie `apps/storefront/.env.template` para `apps/storefront/.env.local`, preencha a chave que o `setup:store` mostrou e rode `npm run dev -w apps/storefront` (loja em http://localhost:8000). O banco começa sem produtos: cadastre ou importe pelo painel.

## Gerar a demonstração

```bash
npm install
npm run demo -w apps/storefront
```

O resultado sai em `apps/storefront/demo/site`, pronto para qualquer hospedagem de arquivos. O endereço padrão é `/Orvalia`; para servir na raiz do domínio, rode com `BASE_PATH=` vazio. O que está no ar fica na branch `gh-pages`.

## Créditos e licença

Código sob a licença [MIT](LICENSE), sobre o Medusa DTC Starter. Fotos do Unsplash, com os autores em [CREDITOS.txt](clients/orvalia/CREDITOS.txt); as pessoas nas fotos não têm relação com a marca. Fontes Philosopher e Albert Sans (SIL Open Font License).
