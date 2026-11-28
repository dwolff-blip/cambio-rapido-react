# Publicação e Comparação — Câmbio Rápido (React)

Este documento cobre o **Incremento 7** do projeto final: organização, build de produção, publicação no GitHub Pages e comparação com a implementação anterior em JavaScript puro.

## 1. Scripts disponíveis

```bash
npm install
npm run dev        # Servidor de desenvolvimento (Vite)
npm test           # Testes unitários e de integração (Vitest)
npm run typecheck  # Verificação estrita de tipos (TypeScript)
npm run build      # Typecheck + build de produção em dist/
```

## 2. Publicação automática no GitHub Pages

O repositório utiliza o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) para:

1. Instalar dependências com `npm ci`.
2. Executar a suíte de testes (`npm test`).
3. Gerar o build estático em `dist/` (`npm run build`), configurado com `base: "/cambio-rapido-react/"` em `vite.config.ts`.
4. Publicar automaticamente no GitHub Pages a cada `push` na branch `main`.

## 3. Comparação com a versão anterior (JS puro)

| Aspecto | Versão anterior (`web-service`) | Versão React (`projeto-final`) |
|---|---|---|
| Atualização de interface | Manipulação direta do DOM (`getElementById`, `innerHTML`, `createElementNS`) | Renderização declarativa via JSX e componentes reutilizáveis |
| Estado | Objeto global mutável (`state`) | `useState`, `useMemo` e `MarketContext` |
| Ciclo de vida / APIs | Chamadas diretas em eventos e `init()` | `useEffect` com `AbortController` e serviços isolados (`currencyApi.ts`, `storage.ts`) |
| Navegação | Página única (`index.html`) | Rotas client-side com `React Router` (`/`, `/cotacoes`, `/sobre`) |
| Qualidade | Sem etapa de build/tipagem | TypeScript estrito, testes automatizados (Vitest) e pipeline CI/CD |
