# Slice & Spice 🍕

Pizzaria de forno a lenha (fictícia) no centro de Olhão. App de encomendas em PT/EN, com um ar moderno mas rústico.

**Demo:** https://slice-and-spice.vercel.app

## O que tem

- **Menu** com 19 pizzas, filtros, pesquisa e pizza do dia (−15%).
- **Cria a tua pizza:** tamanho, massa, molho, queijo e até 8 ingredientes, desenhada em tempo real (SVG). Dá para partilhar a criação por link.
- **Qual pizza és tu?** Quiz de 4 perguntas que recomenda uma pizza do menu.
- **Checkout** com os dados do cliente, morada (GPS, pesquisa ou morada aleatória em Olhão), zona e taxa de entrega, códigos promocionais (`OLHAO10`, `RUSTICO5`), prioridade, gorjeta e uma **mensagem escrita à mão na tampa da caixa**.
- **Acompanhamento da encomenda:**
  - **Cozinha ao vivo:** a tua pizza no talão, na bancada, no forno a lenha e na caixa.
  - **Mapa:** o estafeta segue a rota real até à tua porta.
  - **Linha do tempo:** cada fase da encomenda.
  - **Simulação acelerada:** 10× ou 60×.
- **As minhas encomendas,** repetir uma encomenda e avaliar a pizza.

## Correr localmente

```bash
npm install
npm run dev
```

## Supabase (opcional)

Sem configuração, as encomendas ficam no `localStorage` do navegador. Para as guardar no Supabase:

1. Corre [`supabase/schema.sql`](supabase/schema.sql) no SQL editor do teu projeto.
2. Cria um `.env.local` com:

   ```
   VITE_SUPABASE_URL=https://<projeto>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   ```

As políticas do schema são para demonstração: com a chave pública é possível listar todas as encomendas. Para uso real, protege a leitura (auth ou RPC).

## Stack

React 18, React Router 6 (loaders/actions), Redux Toolkit, Tailwind CSS, Leaflet + OpenStreetMap, OSRM (rotas), Nominatim (moradas), Supabase. Fotos: Unsplash.
