# Romance Loja Online

Catálogo online exclusivo para consultoras Romance escolherem peças para revenda e enviarem o pedido pelo WhatsApp. Não exibe preços.

## O que já funciona no protótipo

- Grade de produtos responsiva, pensada primeiro para celular.
- Busca e filtro por categoria.
- Tela de detalles con slide de fotos, referencia y cantidades por tamaño con botones +/−.
- Sacola salva no navegador da clienta.
- Formulário solo con observações (la consultora se identifica por su WhatsApp).
- Botão que monta a mensagem completa e abre o WhatsApp.
- Produtos e configurações separados do código principal.

## Antes de publicar

1. Em `data/config.js`, preencher `whatsappNumber` com DDI + DDD + número, somente dígitos.
2. O catálogo atual foi gerado combinando as abas `01/12`, `08/12` e `21/12` da planilha Estoque.
3. Adicionar as fotos reais em `assets/` e apontar o campo `image` de cada produto para elas.
4. Não cadastrar preços: o catálogo é somente para consultoras/revendedoras.

## Publicar no GitHub Pages

1. Criar o repositório público `romance-loja-online`.
2. Enviar todos os arquivos deste projeto para a branch `main`.
3. No GitHub, abrir **Settings → Pages**.
4. Em **Build and deployment**, escolher **Deploy from a branch**.
5. Selecionar a branch `main` e a pasta `/ (root)`.
6. Aguardar o GitHub mostrar o endereço público da loja.

## Estrutura

- `index.html` — estrutura da página.
- `styles.css` — visual responsivo.
- `app.js` — busca, filtros, detalhes, sacola e WhatsApp.
- `data/config.js` — nome da loja e número de WhatsApp.
- `data/products.js` — catálogo editável.
- `assets/` — fotos e imagens dos produtos.

## Atualizar produtos a partir do Estoque

```bash
ESTOQUE_SPREADSHEET_ID=<id-da-planilha> python3 tools/sync_estoque.py
```

O script combina as três abas, soma produtos repetidos por tamanho e gera `data/products.js` sem publicar a quantidade exata de estoque.

## Administração do catálogo

- Produtos sem foto real não aparecem para as consultoras.
- Para desativar/reservar um produto, edite `data/product-status.json` e adicione o slug com `"active": false` e o motivo. Depois sincronize Estoque e publique novamente. Também é possível pedir ao Zero: “desativa [produto] porque está reservado”.
- Para saber quais itens estão ocultos por falta de imagem ou desativados, gere o relatório privado com `python3 tools/catalog_report.py /caminho/relatorio.md`.
- No detalhe do produto, as fotos funcionam como slide deslizável com o dedo e cada tamanho tem botões + e − para escolher quantidades diferentes do mesmo item.

## Fotos guardadas en el repositorio

Las fotos no se enlazan desde Romance, porque cambian cada semana. Si una
sincronización nueva trae enlaces externos, ejecutar:

```bash
python3 tools/localize_photos.py
```

Descarga las fotos a `assets/products/<producto>/` y actualiza
`data/photo-overrides.json` y `data/products.js` para usar las copias locales.
