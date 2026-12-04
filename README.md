# Cupertino Rosé Pine

Fork de [Cupertino, de svnaxis](https://github.com/svnaxis/obsidian-cupertino), com as cores de [Rosé Pine Minimal, de olivertedwards](https://github.com/olivertedwards/rose-pine-obsidian).

Preserva tipografia, tamanhos, espaçamentos, formas, navegação, animações, componentes, opções e adaptação por plataforma do Cupertino. O modo escuro usa Rosé Pine Main e o claro usa Dawn. Este fork tem versionamento próprio, começando em **1.0.0**, sobre Cupertino **4.1.2**. Exige **Obsidian 1.14.0 ou superior**, conforme o manifest original.

## Instalação local

1. Baixe `theme.css` e `manifest.json` da branch [`feat/rose-pine`](https://github.com/vitorwittpro/obsidian-cupertino-rose-pine/tree/feat/rose-pine), ou use o pacote ZIP fornecido com este fork.
2. Crie a pasta `.obsidian/themes/Cupertino Rosé Pine/` dentro do vault escolhido e copie os dois arquivos para ela. No ZIP, essa pasta já está pronta. Mantenha também `LICENSE.txt` e `LICENSE-Rose-Pine.txt` na pasta ao redistribuir.
3. No Obsidian, abra **Configurações → Aparência → Temas** e selecione **Cupertino Rosé Pine**. Reabra o Obsidian caso o nome ainda não apareça.
4. Escolha o modo claro ou escuro em Aparência. No mobile, transfira a mesma pasta para o diretório de configuração do vault no dispositivo e selecione o tema.

Este fork ainda não está no catálogo de temas comunitários. Atualize manualmente os dois arquivos após novas alterações. Nenhum vault é modificado por scripts deste repositório.

## O que mudou

- Fundos: editor em `surface`, interface em `base`, superfícies elevadas e hover em `overlay`, bordas e separadores em `highlight-med`.
- Texto principal em `text`, secundário em `subtle` e discreto em `muted`.
- H1–H6 seguem exatamente a ordem de Rosé Pine Minimal: **love, gold, rose, iris, pine, foam**. Tamanhos e pesos permanecem os do Cupertino.
- Links e controles usam pine; seleção usa iris e destaques usam gold com transparência. Cores semânticas, ícones, tabelas, código e callouts seguem a mesma paleta.
- Vidro, sombras e superfícies do Cupertino mantêm geometria, opacidades, gradientes e blur, com tons Rosé Pine. Preto/branco em máscaras e SVGs usados como máscaras foram preservados: controlam recorte/alpha, não a cor exibida.
- As regras específicas de macOS, iOS/iPad, Windows, Linux e Android foram adaptadas na origem; não há uma folha de sobrescritas colada ao final do CSS.
- O callout do macOS agora interpreta corretamente a lista RGB usada pelo Obsidian antes de criar cores HSL relativas.

As opções do Cupertino continuam disponíveis no Style Settings; o identificador `cupertino` foi mantido para preservar preferências existentes. **Dynamic color** no Android e **Tinted sidebar** são opções deliberadas de recoloração: podem alterar a aparência da paleta quando ativadas. Para a referência Rosé Pine exata, deixe essas opções desativadas. CSS snippets, plugins e configurações de cor do usuário também podem interferir.

## Fontes e build

O upstream contém Sass em `src/`, com `src/theme.scss` como entrada e `theme.css` compilado na raiz. Não havia `package.json`, comando de build documentado nem testes; as Actions existentes cuidavam apenas de releases por tags e conferência de versões em issues. Este fork adiciona ferramentas locais com versões fixadas e lockfile:

```sh
npm ci
npm run build
npm test
```

Use Node.js 22.12+ e npm. `npm run build` compila Sass expandido sem sourcemap; edite os arquivos em `src/`, não `theme.css` diretamente. `npm test`/`npm run check` verificam o build reproduzível, manifest, licenças e preservação das declarações que não tratam de cores, comparando com a revisão upstream registrada no teste.

- `src/color-schemes/rose-pine.scss`: tokens Main/Dawn e associação às funções do Obsidian.
- `src/app/root.scss`: variáveis existentes de cores, sintaxe, fundos e sombras.
- `src/app/colorist.scss`: paletas por plataforma; geração dinâmica preservada como opção explícita, sem substituir a paleta padrão.
- `src/color-schemes/adwaita.scss`: associação da interface Linux à paleta.
- `src/elements/`: componentes e transparência por plataforma.
- `src/editor/callout.scss`: correção da interpretação RGB dos callouts.

Veja a [análise da cascata e validação](docs/VALIDACAO.md). As funcionalidades herdadas estão no [README original do Cupertino](README-Cupertino.md).

## Incorporar atualizações do Cupertino

O clone de trabalho foi criado em `~/GitHub/vitorhugowitt/obsidian-cupertino-rose-pine`. `origin` aponta para o fork; `upstream`, para svnaxis. A branch de personalização é `feat/rose-pine`; `main` permanece como base original.

```sh
git switch feat/rose-pine
git fetch upstream
git merge upstream/main
npm ci
npm run build
npm test
```

Resolva conflitos nos fontes Sass preservando as mudanças de layout do upstream e as associações de cores deste fork. Revise novas cores literais e seletores por plataforma, especialmente `colorist.scss`, `root.scss`, `elements/` e `color-schemes/adwaita.scss`. Confira se surgiram novas variáveis, novos componentes ou aumento do `minAppVersion`. Recompile e confira claro/escuro no Obsidian desktop e mobile antes de atualizar os arquivos instalados.

O teste estrutural está fixado no commit base original. Depois de uma atualização intencional de layout do upstream, revise o diff e atualize a constante `base` em `scripts/check.mjs` para o novo commit upstream incorporado. Não atualize essa referência apenas para ocultar uma falha. Registre a revisão base e a versão em `docs/VALIDACAO.md`, sincronize a versão própria em `manifest.json`, `package.json`, `package-lock.json` e `versions.json`, faça commit e push somente para o fork. Não é necessário abrir PR no original ou criar releases.

## Créditos e licenças

- **Cupertino**: Alexis C / [svnaxis](https://github.com/svnaxis), MIT — [LICENSE.txt](LICENSE.txt).
- **Rosé Pine**: paleta original, copyright 2026 Rosé Pine.
- **Rosé Pine Minimal para Obsidian**: [Oliver T. Edwards / olivertedwards](https://github.com/olivertedwards), MIT — [LICENSE-Rose-Pine.txt](LICENSE-Rose-Pine.txt).
- Personalização deste fork: [vitorwittpro](https://github.com/vitorwittpro).

Os créditos herdados do Cupertino, incluindo Minimal de kepano, permanecem no README original. Os avisos das duas licenças acompanham os arquivos instaláveis e o cabeçalho do CSS identifica os projetos de origem.
