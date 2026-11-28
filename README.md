# Projeto Final

Neste projeto, o aluno deverá evoluir o serviço Web desenvolvido no Projeto Incremental 2, reimplementando a aplicação com **React** ou **Angular**. O objetivo não é criar um novo produto, mas compreender como um framework moderno modifica a organização e o desenvolvimento de uma aplicação que já funcionava com JavaScript puro.

A aplicação deverá manter as principais funcionalidades da versão anterior, incluindo as integrações com APIs e recursos do navegador quando existentes. Entretanto, a manipulação direta do DOM deverá dar lugar aos mecanismos oferecidos pelo framework, com uso de componentes, propriedades ou inputs, estado, eventos e recursos de ciclo de vida. O aluno deverá identificar partes da interface que podem ser transformadas em componentes reutilizáveis e organizar o projeto de forma compatível com as práticas do framework escolhido.

O projeto será desenvolvido de forma incremental. Primeiro, o serviço existente será migrado para React ou Angular. Em seguida, serão trabalhados componentização, comunicação entre componentes, gerenciamento de estado, efeitos ou ciclo de vida, consumo de APIs, operações assíncronas e navegação entre páginas quando necessária. Ao final, a aplicação deverá possuir uma **versão de produção publicada na Web**.

---

## Incrementos

| Incremento | Foco | Evolução da aplicação |
|------------|------|-----------------------|
| 1. Migração para framework | React ou Angular | Reimplementar o serviço anterior usando uma arquitetura baseada em componentes. |
| 2. Componentização | Componentes, propriedades/inputs e reutilização | Separar interface e funcionalidades em partes reutilizáveis. |
| 3. Estado da aplicação | `useState` / signals / estado local | Substituir manipulações diretas do DOM por gerenciamento de estado. |
| 4. Efeitos e ciclo de vida | `useEffect` / lifecycle hooks | Controlar carregamentos, inicialização e atualização de dados. |
| 5. Serviços e APIs | `fetch`, serviços, `async/await` | Reorganizar o consumo de APIs e operações assíncronas. |
| 6. Navegação | React Router / Angular Router | Estruturar a aplicação em páginas ou rotas quando necessário. |
| 7. Qualidade e publicação | organização, build e deploy | Publicar a nova versão e comparar com a implementação anterior em JavaScript puro. |
