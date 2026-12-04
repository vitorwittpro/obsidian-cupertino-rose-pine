# Análise e validação

## Referências fixadas

- Cupertino 4.1.2: `263d8f7cc9fac1e47b6d6e07261f9669c612eb0b` (`upstream/main`).
- Rosé Pine Minimal: `8741f0f6ff32176e69e36ea9b0ce6e805dafb7d1`, de olivertedwards.
- Data da verificação: 4 de dezembro de 2026.

## Cascata

O CSS da referência é pequeno: define as paletas Main/Dawn, oito cores semânticas com equivalentes RGB, uma escala de fundos/texto, cores H1–H6 e bordas de tabelas/Bases/separadores. Não foi copiado sobre o Cupertino. Os tokens foram identificados e associados às funções do Obsidian.

O Cupertino define cores primeiro em `root.scss`, depois as recalcula em `colorist.scss`. Seletores macOS/mobile têm maior especificidade; Linux substitui cores em Adwaita, e Android oferece geração dinâmica. A entrada importa todos esses módulos, componentes e funcionalidades. Alterar apenas as primeiras cores em root não seria suficiente.

Este fork muda as declarações existentes desses módulos e introduz um módulo de tokens antes deles. A geração colorist continua disponível nos modos explícitos `material-color`/`color-scheme-accent`; no padrão, utiliza a escala exata Main/Dawn. O hover foi movido da declaração global com `!important` para a associação semântica que contempla `body.is-mobile.theme-dark/light`, evitando a regra branca do Obsidian no mobile escuro sem adicionar `!important`.

As cores H1–H6 da referência são preservadas, inclusive os tons suaves gold/rose no claro e pine no escuro. Elas têm contraste menor que o texto principal, por definição da paleta; não foi alegada conformidade WCAG para todos os títulos. O texto principal e os controles usam funções próprias, sem alterar os valores de referência para compensar títulos.

Sombras e bordas visíveis receberam tons de base/texto Rosé Pine. Gradientes de máscaras e fills de SVGs usados como máscaras continuam neutros: alterar esses valores não recoloriria os ícones, cujo tom vem das variáveis de texto/ícone. Conversões `hsl(0 0 0 / …)` para unidades percentuais em máscaras apenas eliminam avisos do Sass e produzem a mesma cor/alpha.

## Build e verificações estáticas executadas

- `npm run build`: passou, sem avisos Sass.
- `npm test` / `npm run check`: build reproduzível; manifest/versionamento próprio coerentes; duas licenças MIT presentes.
- Comparação AST com os fontes upstream compilados pelo mesmo Sass: **2.328 declarações que não tratam de cores, com seletores e prioridade, inalteradas**. O teste normaliza somente a troca de cor no shorthand de uma borda, preservando sua largura/estilo.
- `!important`: **170 → 169**; nenhuma nova ocorrência.
- `git diff --check`: passou.
- Instalação das dependências: auditoria npm reportou zero vulnerabilidades no momento da execução.

## Inspeção no navegador executada

O Chrome headless iniciado pelo shell foi bloqueado pelo sandbox. Uma tentativa de execução fora dele também foi rejeitada automaticamente pela política de aprovação. O teste headless opcional não foi concluído. Foi usada uma fixture local no navegador controlado, com CSS real do Obsidian instalado lido de `obsidian.asar`, sem iniciar o Obsidian ou acessar vaults.

A fixture executou **20 combinações (2 modos × 10 conjuntos de classes)** em cada uma de duas larguras: aproximadamente **907 px** e **390 px**. Conjuntos: macOS focado, desfocado, translúcido, janela popout, Windows, Linux, iPhone, iPad, Android e modo adaptativo desligado. Todos passaram. Estes testes simulam seletores de plataforma, não os respectivos sistemas operacionais.

Verificado por estilos computados: fundos, texto, hover, cores semânticas, links, H1–H6, bordas de tabelas, alpha da seleção, fundo válido dos callouts, cores distintas dos estados de botão, alpha do vidro e preservação geométrica dos componentes da fixture em comparação ao Cupertino original. Também passou a verificação de que a opção de cor dinâmica do Android ainda modifica o fundo. A comparação geométrica usa títulos, botões, tabelas, código e callouts, não toda a interface do aplicativo.

Inspeção visual realizada pelo agente: claro/escuro em desktop e viewport mobile de 390 × 844, incluindo títulos, links, seleção visual de navegação, controles, código, tabelas e callouts. O painel usa os estilos reais dos componentes, dentro de uma moldura de demonstração; não é uma captura de um vault.

Ambiente: navegador controlado Chrome 158; CSS local do Obsidian **1.8.10**, anterior ao mínimo **1.14.0** requerido pelo Cupertino atual. Isso permite conferir a cascata e componentes disponíveis, mas não valida componentes introduzidos depois de 1.8.10. Não foram simuladas todas as preferências de esquema de cores do sistema, nem todos os plugins/opções.

## Reproduzir a fixture

```sh
npm run check
npm run test:fixture
npm run preview
```

Abra `http://127.0.0.1:8766/check.html` no navegador. O relatório precisa mostrar `PASS: 20/20`. Os botões Dawn/Main alternam a apresentação. Para simular as classes iPhone, use `?variant=ios` e uma viewport de 390 px. O servidor local salva o relatório em `work/preview/report-<largura>.json`. Esses arquivos são intermediários ignorados pelo Git.

No macOS, a fixture usa o `obsidian.asar` instalado. Em outra plataforma, forneça um CSS base com `OBSIDIAN_CSS=/caminho/app.css npm run test:fixture`. Esse CSS proprietário não é redistribuído pelo fork. `npm run test:e2e` é uma alternativa opcional de automação Playwright, com `CHROME_PATH` e `OBSIDIAN_CSS` configuráveis; requer permissão para iniciar o navegador e não foi validada neste ambiente.

## Pendente no Obsidian

- Instalar manualmente em Obsidian **1.14.0+** e conferir leitura, Live Preview, edição de código, seleção real, links e popovers.
- Conferir composição nativa de transparência no macOS, alternância claro/escuro do sistema, janela desfocada e popout real.
- Conferir gestos, safe areas, navegação e teclado em dispositivos iOS/iPadOS/Android reais.
- Conferir Bases e outros componentes mais novos, PDFs, Canvas e plugins usados no vault.
- Conferir configurações existentes do Style Settings, CSS snippets e Pseudo Mica, se usados.

Nenhum vault foi aberto ou alterado, nenhum PR foi aberto no upstream e nenhuma release/tag foi publicada.
