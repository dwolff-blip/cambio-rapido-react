# Câmbio Rápido — React

Aplicação web estática para conversão de moedas em tempo real, acompanhamento de histórico cambial em gráfico interativo e consulta de cotações, desenvolvida como Projeto Final da disciplina de **Programação Web (UTFPR)**.

- **Aplicação publicada:** https://dwolff-blip.github.io/cambio-rapido-react/
- **Repositório:** https://github.com/dwolff-blip/cambio-rapido-react

---

## Sobre o projeto

O **Câmbio Rápido** evolui a implementação anterior em HTML, CSS e JavaScript puro para uma arquitetura declarativa baseada em componentes com **React**, **TypeScript** e **Vite**.

Toda a manipulação direta de DOM foi substituída por componentes reutilizáveis, estado reativo via hooks e contexto compartilhado (`MarketContext`), serviços assíncronos isolados com `AbortController`, cache offline em `localStorage` e navegação client-side com `React Router`.

---

## Funcionalidades

- **Conversor de moedas em tempo real:** suporte a 30 moedas, pares populares (`USD → BRL`, `EUR → BRL`, `GBP → BRL`, `BRL → USD`), valores rápidos (`1`, `10`, `50`, `100`, `1.000`) e botão de inversão rápida.
- **Gráfico SVG interativo:** histórico da taxa de câmbio nos períodos `1d`, `5d`, `1m`, `6m`, `YTD`, `1y`, `5y` e `Max`, com opção de comparar uma 2ª moeda, alternar entre escala de valor e variação percentual, e tooltip interativo por ponteiro/mouse.
- **Destaques de mercado:** painel lateral com cotações de Dólar, Euro e Libra frente ao Real (com variação e máxima/mínima).
- **Tabela de cotações (`/cotacoes`):** visualização de todas as moedas em relação à moeda base escolhida, com filtro por código ou nome e seleção direta para conversão.
- **Histórico e persistência local:** salvamento das últimas 6 conversões, preferências do usuário e cache de cotações para fallback offline via `localStorage`.
- **Compartilhamento e tema:** cópia para área de transferência (`navigator.clipboard`), compartilhamento nativo (`navigator.share`) e alternância entre tema claro e escuro (`useTheme`).

---

## Tecnologias e APIs

- **Frontend:** React 19, TypeScript, Vite, React Router (`HashRouter`)
- **Testes:** Vitest, Testing Library (`@testing-library/react`, `@testing-library/jest-dom`), jsdom
- **APIs públicas:**
  - [Frankfurter API](https://api.frankfurter.dev) — taxas atuais e séries históricas
  - [AwesomeAPI Economia](https://economia.awesomeapi.com.br) — destaques `USD-BRL`, `EUR-BRL` e `GBP-BRL`
- **CI/CD e Hospedagem:** GitHub Actions + GitHub Pages (`.github/workflows/deploy.yml`)

---

## Estrutura do projeto

```text
src/
├── components/      # Componentes reutilizáveis (ConverterCard, InteractiveChart, ResultBox, HistoryCard, HighlightsCard, etc.)
├── constants/       # Lista de moedas, chaves de armazenamento, períodos do gráfico e valores padrão
├── context/         # MarketContext (estado global, requisições em paralelo, cache e histórico)
├── hooks/           # Hooks customizados (useTheme, useTransientLabel)
├── pages/           # Páginas roteadas: ConverterPage (/), RatesPage (/cotacoes), AboutPage (/sobre)
├── services/        # Integrações com APIs (currencyApi.ts) e persistência (storage.ts)
├── styles/          # Estilos globais e temas claro/escuro (global.css)
├── test/            # Testes unitários e de integração (Vitest + Testing Library)
├── types/           # Tipagens TypeScript do domínio
└── utils/           # Formatação monetária e cálculos do gráfico (formatters.ts, chartMath.ts)
```

---

## Como executar localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Executar suíte de testes
npm test

# 4. Verificar tipos TypeScript
npm run typecheck

# 5. Gerar build de produção (typecheck + Vite build em dist/)
npm run build

# 6. Pré-visualizar build de produção localmente
npm run preview
```

---

## Evolução incremental e comparação com a versão anterior

| Incremento | Foco | Implementação no projeto |
|---|---|---|
| 1. Migração para framework | React + TypeScript + Vite | Estrutura inicial, configuração do `tsconfig.json`, `vite.config.ts` e estilos base. |
| 2. Componentização | Componentes reutilizáveis | Separação da interface em `Header`, `Footer`, `ConverterCard`, `ResultBox`, `InteractiveChart`, `HistoryCard`, `HighlightsCard`, `CurrencySelect`, `GuideCard` e `AdSlot`. |
| 3. Estado da aplicação | Hooks e contexto | Substituição de estado global mutável e manipulação direta de DOM por `useState`, `useMemo` e `MarketContext`. |
| 4. Efeitos e ciclo de vida | `useEffect` e `AbortController` | Carregamento inicial, cancelamento de requisições em andamento e sincronização com `localStorage`. |
| 5. Serviços e APIs | `fetch` e `async/await` | Isolamento do consumo de APIs em `currencyApi.ts` (com `Promise.all` e cache em memória) e persistência em `storage.ts`. |
| 6. Navegação | React Router | Rotas client-side em `HashRouter`: `/` (Conversor), `/cotacoes` (Cotações) e `/sobre` (Comparação e Guia), com testes de integração. |
| 7. Qualidade e publicação | Build, testes e deploy | Pipeline no GitHub Actions executando `npm test` e `npm run build` com publicação automática no GitHub Pages (detalhes em [`PUBLICACAO.md`](PUBLICACAO.md)). |

Para uma comparação resumida entre a versão em JavaScript puro e a versão em React, consulte também [`PUBLICACAO.md`](PUBLICACAO.md) ou a página **Sobre** (`#/sobre`) na aplicação publicada.
