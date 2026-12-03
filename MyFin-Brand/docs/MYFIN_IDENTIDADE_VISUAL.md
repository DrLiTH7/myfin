# MyFin | Diretriz oficial de identidade visual e implementação

**Versão:** 2.0.0 · 02/12/2026  
**Situação:** identidade, assets gráficos, propostas das 11 telas e Design System aprovados; implementação no aplicativo e QA em dispositivos pendentes.  
**Destinatários:** desenvolvedores, designers e agentes de programação assistida por IA.  
**Escopo:** identidade de marca, direção artística, tema claro, componentes e aplicação visual no aplicativo existente.

> A arte chama a atenção quando o usuário entra, mas a organização financeira permanece como protagonista durante o uso.

Esta é a revisão integral da diretriz v1.0. Substitui suas propostas conflitantes. Não é uma especificação de novas funcionalidades nem autorização para refatorar regras de negócio.

## 1. Instrução fundamental à IDE

O MyFin já existe. O objetivo é aplicar a identidade aprovada ao produto, e não criar outro aplicativo a partir dos mockups. Inspecione a arquitetura, o tema, as rotas, os componentes, os estados e as dependências antes de editar. Use os dados reais e preserve o comportamento de cada operação.

### 1.1 Fontes de verdade

| Fonte | Autoridade |
|---|---|
| Código e testes existentes | Regras financeiras, dados, estados, validações, rotas, cálculos, persistência e funcionalidades |
| Este documento | Identidade institucional, direção artística, limites do redesign e critérios de aplicação |
| [DESIGN_SYSTEM.md](../design-system/DESIGN_SYSTEM.md) | Contratos visuais detalhados, componentes, estados e responsividade |
| [tokens.json](../design-system/tokens.json) | Valores técnicos e referências internas dos tokens |
| [tokens.resolved.json](../design-system/tokens.resolved.json) | Versão derivada com aliases resolvidos, adequada para consumo direto |
| [CONTRASTE.md](../design-system/CONTRASTE.md) | Verificação de contraste dos pares selecionados, não certificação global |
| `logos/`, `symbols/`, `icons/`, `artwork/` | Arquivos de produção da marca |
| `references/` e capturas originais | Referências visuais; não copiar dados de exemplo nem inferir funcionalidades |

Em caso de conflito, preserve a lógica existente; para aparência, use os assets oficiais, esta diretriz e os tokens aprovados, não os conceitos antigos. O Design System detalha a execução. Se um desvio for necessário para acessibilidade ou compatibilidade, registre-o e justifique-o. Não invente uma nova direção visual.

## 2. Identidade e personalidade

- Nome oficial: **MyFin**, com M e F maiúsculos. Não usar Myfin, MYFIN ou MyFin. como assinatura alternativa.
- Propósito: organização financeira doméstica simples, eficiente e compreensível.
- Personalidade: tranquila, confiável, organizada, inteligente, acolhedora e madura.
- Referência: Bluefin (atum-rabilho), sua fluidez, nadadeiras, tonalidades oceânicas e escamas reinterpretadas em pintura a óleo.
- Bluefin é um **símbolo**, não um personagem. Não introduzir mascote antropomórfico, falas, expressões humanas ou gamificação.
- Não há slogan oficial. A marca é apresentada apenas como MyFin. Remover das aplicações as frases exploratórias “Equilíbrio hoje. Tranquilidade sempre.” e “Organize · Planeje · Realize”.

A experiência cotidiana deve parecer um organizador pessoal, não um banco promocional, uma corretora, um jogo ou um aplicativo de pescaria. Evitar estética luxuosa ostentatória, excesso de dourado, dramatismo marítimo, superfícies brilhantes, efeitos de vidro, decoração incessante e linguagem de culpa financeira.

## 3. Logotipo e símbolo oficiais

O conceito aprovado é **B: F Integrado**. A palavra tem desenho sans-serif próprio, peso marcante e leve inclinação. A letra F incorpora curvas inspiradas nas nadadeiras. O símbolo reduzido deriva das duas curvas orgânicas; não adicionar peixe literal, cifrão, gráfico, letra M avulsa ou monograma MF.

Os seis SVGs da etapa 01 foram aprovados após reconstrução manual por curvas Bézier. São independentes de fontes externas e têm fundo transparente. A geometria vetorial aprovada prevalece sobre a geometria aproximada das pranchas geradas.

| Asset relativo à raiz do kit | Uso |
|---|---|
| `logos/logo-primary.svg` | Assinatura principal, degradês discretos na nadadeira; abertura e materiais institucionais |
| `logos/logo-light.svg` | Assinatura plana de duas cores para fundos claros |
| `logos/logo-dark.svg` | Assinatura clara para fundos escuros |
| `logos/logo-monochrome.svg` | Assinatura em Navy, para aplicação em uma cor |
| `symbols/symbol.svg` | Símbolo isolado em cores/degradê |
| `symbols/symbol-monochrome.svg` | Símbolo isolado em Navy para redução |

Preservar proporção, orientação, curvas, espaços internos e contraste. Não redigitar a marca com Inter; Inter é a fonte de interface. Não aplicar contornos artificiais, sombras, efeitos 3D, textura sobre o logotipo, animação ornamental ou slogan. Os degradês discretos dos arquivos de marca são uma exceção; não os transferir para botões, cartões e gráficos.

Área de proteção inicial: aproximadamente um quarto da altura do corpo das letras. Larguras mínimas de referência: 120 para logotipo e 24 para símbolo em unidades de exibição; testar leitura real, sobretudo em reduções. Se a assinatura ficar pequena demais, preferir o símbolo oficial. Não recortar as curvas nem deformar o SVG. Para pipelines sem suporte a SVG, rasterizar o arquivo aprovado com transparência e resolução apropriada, preservando a geometria; não redesenhar a marca.

## 4. Ícone oficial do aplicativo

Conceito aprovado: **Bluefin Scales**. Duas nadadeiras claras (marfim e Seafoam) sobre uma pintura de escamas em Navy, Bluefin e variações oceânicas, com detalhes discretos em areia dourada. O símbolo deriva da geometria vetorial aprovada. Não contém nome, slogan, borda externa ou peixe literal.

| Asset | Especificação |
|---|---|
| `icons/app-icon.png` | 1024 × 1024 px, RGB, opaco, quadrado, sem máscara pré-aplicada |
| `icons/adaptive-background.png` | 1024 × 1024 px, RGB, pintura de escamas sem símbolo |
| `icons/adaptive-foreground.png` | 1024 × 1024 px, RGBA, símbolo transparente com margem para máscaras Android |
| `icons/adaptive-monochrome.png` | 1024 × 1024 px, RGBA, máscara branca para ícones temáticos, quando suportados |

Não usar a prancha conceitual como ícone instalável. Usar os PNGs individuais; permitir que o sistema operacional aplique suas máscaras. Validar em tamanhos reduzidos, máscaras diferentes, tema do launcher e fundos claros/escuros. A textura pode perder detalhe na redução, mas o símbolo deve continuar reconhecível.

A configuração de Expo/React Native é condicional à arquitetura real. Consultar `icons/README.md`, mesclar os caminhos com a configuração existente e verificar a versão instalada antes de usar campos de ícone adaptativo. Não substituir outras configurações do aplicativo. Testar com build nativo quando necessário; Expo Go sozinho não valida a identidade final do launcher.

## 5. Abertura e direção artística

A referência ao Bluefin deve ser abstrata, com pintura a óleo expressiva na técnica e serena na composição. Pinceladas sobrepostas, movimento suave, espaço negativo marfim e variações de azul oceânico, petróleo, Seafoam e areia dourada. Não usar peixe saltando, ondas violentas, anzóis, cenas de pesca, fotografia literal de peixe ou estética de aventura.

### 5.1 Composição aprovada da abertura

O usuário aprovou explicitamente **a opção 1 como asset de fundo e a opção 2 como resultado visual final**. São partes da mesma composição, não dois temas concorrentes. A opção 3 minimalista não foi escolhida.

- Fundo: `artwork/splash-background.png`, somente pintura, sem texto. Origem aprovada: `marfim_e_escamas_em_fluxo.png` (941 × 1672 px).
- Referência visual: `references/splash-preview.png`, composição aprovada com marca. Origem: `splash_myfin_em_ondas_elegantes.png` (941 × 1672 px).
- Logo: `logos/logo-primary.svg`, aplicado como camada independente no código, sem slogan.
- Composição: fundo predominantemente claro, ondas/pinceladas abstratas concentradas nas bordas e na metade inferior; logo centralizado horizontalmente e acima do centro vertical, na região clara.
- Tokens de abertura: largura inicial de 62% da tela, centro horizontal 50%, centro vertical 33%; ajustar ao espaço negativo em diferentes proporções, mantendo a leitura e a área de proteção. A prévia é referência de composição, não fonte da geometria do logotipo.
- Fundo em `cover` sem esticar; base de fallback Marfim `#F9F6ED`. O fallback simples é uma necessidade técnica, não adoção da opção 3.
- Não incluir mensagens, slogan, novos botões ou animações que atrasem o acesso. Não prolongar artificialmente o carregamento para exibir a arte.

Os arquivos de abertura foram posicionados nos caminhos finais do kit. `references/splash-preview-implementation.png` é uma prévia técnica derivada do fundo e do SVG oficiais, usando os tokens de posicionamento; não substitui a referência aprovada. A prévia com marca não deve ser utilizada como fundo junto a outro logo, pois isso duplicaria a assinatura.

Se o splash nativo não permitir a composição completa, preservar uma transição coerente, usando a alternativa técnica suportada pelo projeto, sem criar atraso artificial. Verificar configuração nativa, barras do sistema, recorte, proporções e comportamento em inicialização a frio e retomada. Não criar rota adicional desnecessária.

### 5.2 Textura de escamas independente

`artwork/bluefin-scales.webp` (1448 × 1086 px, 4:3) é a textura aprovada. A composição contém escamas sobrepostas e pinceladas expressivas em azul profundo, teal, turquesa e detalhes de areia dourada. Não contém símbolo nem texto. É uma obra independente, não um tile de repetição contínua; evitar esticar e repetir em mosaico. Não substituir com ela o fundo do ícone ou da abertura já aprovados.

| Aplicação | Regra |
|---|---|
| Abertura | Arte aprovada, logotipo separado |
| Ícone do launcher | Composição de escamas aprovada |
| Institucional, divulgação e apresentações | Textura e arte podem aparecer com respiro e contraste |
| Início, Extrato, Cartões, Relatórios | Nenhuma pintura, escama, marca-d'água ou logotipo decorativo |
| Formulários, navegação, botões e gráficos | Superfícies sólidas; nenhuma textura |
| Estados vazios | Ícone funcional simples; sem personagem ou arte ornamental |

## 6. Sistema cromático oficial

Os valores abaixo são os da versão 2.0 aprovada. Usar o nome exato do token conforme `tokens.json`. Há quatro sistemas cromáticos independentes; não misturá-los.

### 6.1 Institucional e neutros

| Token (prefixo `color.`) | Hex | Uso |
|---|---|---|
| `brand.navy` | #0B2B4F | Marca, títulos, valores neutros |
| `brand.bluefin` | #0F7885 | Ações, links, seleção, navegação |
| `brand.seafoam` | #C7E6DF | Apoio, contornos suaves, séries auxiliares |
| `brand.ivory` | #F9F6ED | Abertura e base institucional |
| `brand.sand` | #D7B36A | Acentos artísticos e contas fixas nos gráficos |
| `surface.canvas` | #F7F6F2 | Fundo cotidiano branco quente |
| `surface.card` | #FFFFFF | Cartões e campos |
| `surface.selected` | #E6F3F1 | Seleção e ação complementar |
| `surface.segmented` | #E9EEEB | Seletor segmentado e superfície neutra |
| `surface.muted` | #EEF1F3 | Etiquetas neutras |
| `border.decorative` | #DFE4E3 | Divisórias e bordas não essenciais |
| `border.control` | #74868B | Limites funcionais de controles |
| `text.primary` | #142B3A | Texto principal |
| `text.secondary` | #526575 | Rótulos, metadados e legendas |
| `text.inverse` | #FFFFFF | Texto sobre botões escuros |
| `action.pressed` | #0B606B | Ação primária pressionada |

### 6.2 Semântica financeira e feedback

| Semântica | Primeiro plano | Fundo |
|---|---|---|
| Receita, positivo, sucesso | #147A46 | #E4F3EA |
| Despesa, negativo, erro, exclusão | #B42332 | #F9E8EB |
| Pendência, atenção | #915B10 | #F8EFE1 |
| Informação | #0F7885 | #E6F3F1 |

Usar verde/vermelho para valores registrados conforme sinal e regra existente. Navy para valores neutros e campos monetários em edição. Zero não significa dívida. Seleção de aba, chip ou switch é Bluefin, independentemente do tipo financeiro. Não transformar cor de receita em cor de botão. Preservar especificamente Já Pago em verde, Pendente em ocre e Saldo Realmente Livre conforme seu estado. Usar rótulos, ícones e sinais junto à cor.

### 6.3 Categorias e personalização

As categorias devem manter identificação consistente no Extrato, relatórios e seletores. Preservar cores, ícones e cadastros existentes, inclusive personalizados. O grupo `color.categoryFallback` é apenas fallback visual para categorias sem definição, nunca autorização para criar ou migrar categorias. As referências finais incluem moradia roxo, compras ocre, salário verde, transporte Bluefin e supermercado azul. O JSON contém os demais mapeamentos aprovados. Usar IDs reais, não depender de texto traduzido para identificar registros.

A cor de conta/cartão/carteira é uma preferência independente. Preservar os valores exatos das oito opções existentes e todas as escolhas salvas. `color.accountPaletteReference` contém aproximações das capturas (azul, roxo, rosa, vermelho, laranja, verde, turquesa, grafite), não valores para substituir dados. A cor personalizada aparece no ponto de identificação, faixa do cartão, barra de limite ou marcador dos chips; não redefine o tema ou a semântica financeira.

## 7. Tipografia, geometria e densidade

Fonte de interface: Inter Regular 400, Medium 500, Semibold 600, Bold 700. Usar fallback do sistema se necessário e registrar a limitação. Garantir que as variantes carregadas sejam as corretas; não distribuir arquivos de fontes neste kit. Usar números tabulares quando suportados. Formatação de moeda BRL e data pt-BR conforme comportamento existente. Não alterar precisão, sinais, arredondamentos nem datas para acomodar layout. Rótulos em caixa de frase, não caixa alta generalizada. Preservar siglas, nomes próprios e textos funcionais.

| Papel | sp / peso | Entrelinha |
|---|---:|---:|
| Título da tela | 24 / 600 | 32 |
| Título da seção | 18 / 600 | 24 |
| Saldo principal | 32 / 700 | 40 |
| Fatura/centro do gráfico | 24 / 600 | 32 |
| Valor secundário | 20 / 600 | 28 |
| Campo monetário hero | 36 / 600 | 44 |
| Campo monetário compacto | 16 / 500 | 24 |
| Corpo | 16 / 400 | 24 |
| Descrição/valor do lançamento | 16 / 600 | 22 |
| Rótulo | 14 / 500 | 20 |
| Texto auxiliar | 14 / 400 | 20 |
| Metadados e legendas | 13 / 400 | 18 |
| Etiquetas e navegação | 12 / 500 | 16 |
| Botão | 16 / 600 | 24 |

Escala de espaço: 0, 4, 8, 12, 16, 20, 24, 32, 40 e 48 dp. Margem 16; gap de cartões 8; padding padrão 16; gap de seções 24 (relatórios 16); campos 20; rótulo-campo 8; campos lado a lado 12. Raios 8 pequeno, 12 campo/botão, 16 cartão, 20 cartão amplo, cápsula 999. Traço normal 1, foco 2. Ícones de contorno uniforme arredondado, traço nominal 2, tamanhos 16/22/24. Campos min 52, botão comum min 48, botão de formulário min 56, FAB 56. Alvos interativos mínimos de 48 × 48 dp. Medidas em unidades lógicas, não pixels físicos, e devem permitir expansão.

## 8. Componentes e estados de interação

Os contratos completos estão em `DESIGN_SYSTEM.md`; consumir os grupos `component` correspondentes nos tokens. Os nomes conceituais não obrigam renomear ou duplicar componentes existentes.

| Família | Aplicação aprovada |
|---|---|
| Cabeçalho e mês | Título Navy, fundo canvas, setas e mês centralizado, manter ações e limites existentes |
| Botões | Primário Bluefin/branco, secundário contornado, complementar fundo selecionado, destrutivo vermelho; sem gradientes |
| BottomNavigation | Início, Extrato, Cartões, Relatórios, nessa ordem; ativo Bluefin com indicador suave e peso 600; ícones 24 |
| FAB | Circular 56, ícone mais branco, Bluefin; respeitar área segura |
| Cartões | Branco sólido, bordas suaves, sem elevação como padrão; saldo com raio 20, resumo com raio 16 |
| Lançamentos | Ícone categórico em tile 40, descrição e valor 16 semibold, metadados 13, etiqueta 12, valor alinhado à direita e estado de pagamento |
| Cartão de crédito | Faixa de identificação 5, nome 20, fatura 24, barra de limite 8 proporcional, status em texto/ícone/cor |
| Conta/carteira | Cartão compacto, ponto de cor 12, nome, tipo e ação de edição existentes |
| Campos | Branco, contorno funcional, raio 12, texto 16, rótulo 14, foco Bluefin 2, erro com texto real e vermelho |
| CurrencyInput | Hero 36 para lançamento, compacto 16 para limite; Navy nos dois |
| SegmentedControl | Trilho neutro, opção branca ativa com texto Bluefin, sem cores financeiras |
| SelectionChip | Normal branco, selecionado fundo #E6F3F1/borda Bluefin; marcador personalizado intacto; alvo 48 |
| Parcelamento | Stepper visual 40, alvo 48, atalhos originais, callout informativo Bluefin; cálculo e datas existentes |
| Switch | 48 × 28, alavanca branca 20; ativo Bluefin; inativo neutro com contorno funcional |
| ColorPicker | Oito cores originais em grade 4 × 2 responsiva; amostra 40, anel Navy 48/2, check 20 contrastante |
| Callouts | Informação, sucesso, atenção e erro com cor semântica + ícone + texto; somente gatilhos existentes |
| Diálogos | Confirmação existente preservada; cancelar neutro, confirmar destrutivo vermelho quando aplicável |
| Estado vazio | Ícone simples e texto do comportamento existente; não inventar mensagens que alterem significado |

Estados normal, selecionado, foco, pressionado, erro, desabilitado e processamento devem ser diferenciáveis quando realmente existirem. Não simular loading ou criar novas validações por motivos de aparência. Não remover opções nem alterar defaults para coincidir com imagens.

## 9. Gráficos e relatórios

Gráficos planos, bidimensionais, sobre branco, sem textura, sombras, perspectiva ou degradês ornamentais. Valores e escalas proporcionais aos dados reais; não impor preenchimento mínimo, categorias fictícias, séries adicionais ou percentuais inventados.

- Donut de despesas por categoria: diâmetro alvo 200 dp (180–220), anel 26, valor central 24 semibold; cores de categorias consistentes. Total zero sem setores falsos. Legendas e valores também disponíveis em texto.
- Projeção dos próximos seis meses: altura alvo 180 dp (160–200), preservar séries e empilhamento existentes; Cartões Bluefin `#0F7885`, Contas Fixas Areia `#D7B36A`. Quando necessário, contorno ocre `#915B10` para distinguir o dourado do fundo branco. Linhas de referência `#DFE4E3`.
- Marcadores de legenda 10, legendas 13, percentuais com uma casa decimal quando aplicável, moeda brasileira. Não mudar o cálculo da projeção nem arredondar os dados subjacentes.
- Painel de backup: exportar primário, importar complementar. Preservar formato JSON, persistência, importação e exportação. Verificar no código a afirmação sobre armazenamento offline.
- Gerenciamento de categorias: manter seletor Despesa/Receita, entrada, botão adicionar, listas existentes, ícones categóricos e exclusão vermelha. Preservar confirmações e consequências originais.

## 10. Aplicação nas 11 telas aprovadas

A lista abaixo especifica a estrutura de referência. Em divergência entre captura e versão real, o código prevalece para comportamento, nomenclatura e opções. Nunca copiar valores, datas, nomes de contas ou transações dos protótipos. A lista é de telas/estados visuais, não obrigação de criar 11 rotas separadas.

| Tela | Contrato de aplicação |
|---|---|
| 01. Abertura | Fundo opção 1, resultado opção 2, logo separado, sem slogan; seguir seção 5 |
| 02. Início | Cabeçalho, mês, Saldo Realmente Livre, Já Pago/Pendente, grade 2 × 2 Receita Total/Despesas/Faturas Cartões/Renda Extra, atalhos de categoria, importar fixas do mês anterior, próximas contas pendentes, FAB e navegação. Sem textura ou novas funcionalidades |
| 03. Extrato | Cabeçalho, mês, Clonar fixas do mês anterior, filtros Todos/Receitas/Despesas/Pendentes, lista de movimentações com descrição, conta/data/categoria, etiquetas Fixa/parcelas e estado, FAB e navegação. Valores priorizados; sem novo cartão de saldo |
| 04. Cartões e Contas | Cabeçalho, mês, Novo Cartão / Conta, cartões de crédito com fatura, fechamento/vencimento, limite real, estado, edição, pagar e expandir itens; Contas e Carteira; navegação. Preservar cor personalizada; não adicionar saldo individual |
| 05. Relatórios | Cabeçalho, mês, Despesas por Categoria, Projeção dos Próximos 6 Meses, Dados e Backup (JSON), Gerenciar Categorias e navegação. Preservar rolagem integral |
| 06. Nova Despesa | Novo Lançamento, abas Despesa/Receita Fixa/Renda Extra, valor hero, descrição, data, conta/cartão, categoria, parcelamento e previsão de fatura quando existentes, Salvar Lançamento. Sem alterar parcelas, juros ou datas |
| 07. Receita Fixa | Mesma estrutura de lançamento; aba Receita Fixa, valor, descrição, data, conta, categoria, Já foi recebido?, Receita fixa mensal?, ajuda conforme comportamento original, salvar. Captura inicial: recebido desligado, recorrência ligada; código determina defaults reais |
| 08. Renda Extra | Mesma estrutura da Receita Fixa, aba Renda Extra, recebido e recorrência desligados na captura; preservar defaults e alternância reais |
| 09. Nova Carteira | Nova Conta / Cartão, tipo Carteira, nome, cor de identificação e Cadastrar. Não adicionar saldo inicial ou outros campos |
| 10. Nova Conta Corrente | Mesmo cadastro, tipo Conta Corrente. Não adicionar agência, número de conta ou seleção de banco |
| 11. Novo Cartão | Mesmo cadastro, tipo Cartão, nome, limite monetário compacto, dia de fechamento e vencimento lado a lado (empilhar se necessário), cor e Cadastrar. Não adicionar bandeira, número, CVV ou calendário de data completa |

As imagens geradas de Início que continham saudação, notificações, orçamento, metas, transações inventadas, novos atalhos e navegação de cinco itens foram rejeitadas como referência funcional. A proposta esquemática fiel à tela original é a aprovada. A engrenagem Tools pode ser uma sobreposição do Expo Go: confirmar antes de excluir ou introduzir qualquer controle de configurações. As demonstrações interativas de parcelas, gráficos, cores e estados não são novas funcionalidades.

## 11. Acessibilidade, responsividade e comportamento

Adotar mínimo de 4,5:1 para texto normal e 3:1 para texto grande elegível e elementos não textuais essenciais. A checagem dos principais pares está em `CONTRASTE.md`; não implica auditoria de todas as interfaces. Usar `border.control` nos limites essenciais de campos/controles, manter `border.decorative` para separadores; no switch desligado, reforçar contorno e alavanca. Em amostras personalizadas, escolher check branco ou Navy conforme contraste. Não usar branco sobre Seafoam/Areia nem Bluefin como texto pequeno sobre Seafoam puro; preferir Navy. Cor não é a única indicação de estado. Legendas, sinais, ícones e rótulos acessíveis devem representar o significado.

Respeitar escala de fonte do sistema, leitores de tela, foco, movimento reduzido, áreas seguras, teclado e rolagem. Fornecer nomes acessíveis a ações por ícone, amostras de cor, filtros, estados e gráficos; expor seleção e desabilitação. Evitar truncar valores monetários, permitir quebra de linha em rótulos e metadados e preservar acesso ao conteúdo completo. Grades podem se reorganizar; campos lado a lado podem empilhar. Não fixar alturas que cortem texto. Alvos de toque ampliados não podem se sobrepor. O FAB não deve ocultar conteúdo ou ações. Testar listas extensas, valores extremos, textos ampliados, zero, erros, teclado e estados vazios.

O tema aprovado é claro. Se existir tema escuro, preservá-lo e não impor nova paleta escura sem validação. A versão negativa do logo não equivale à aprovação de um tema escuro completo.

## 12. Integração no repositório

Estrutura adotada pelo usuário (relativa à raiz do kit):

```text
MyFin-Brand/
  logos/                    # seis SVGs no conjunto logos + symbols
  symbols/
  icons/                    # PNGs de produção e instruções específicas
  artwork/
    splash-background.png
    bluefin-scales.webp
  references/
    identidade-aprovada.png
    conceito-b-aprovado.png
    previa-logotipos.png
    previa-icone.png
    splash-preview.png
    splash-preview-implementation.png
  design-system/
    DESIGN_SYSTEM.md
    tokens.json
    tokens.resolved.json
    CONTRASTE.md
  docs/
    MYFIN_IDENTIDADE_VISUAL.md
  README.md
  SHA256SUMS.txt
```

A estrutura acima está presente no ZIP final do kit. Os arquivos aprovados da abertura estão nos caminhos indicados. Consulte o README da raiz para o inventário e a verificação do pacote. A instalação no repositório do aplicativo permanece pendente.

`tokens.json` usa referências como `{color.brand.bluefin}`. Resolver recursivamente antes de consumir, ou importar `tokens.resolved.json`. Não usar aliases literais em propriedades de estilo. Alterações futuras devem partir do arquivo principal e regenerar o derivado. Mapear ao tema existente; não instalar biblioteca de tokens, de ícones, de gráficos ou de SVG sem avaliar suporte e necessidade. Em React Native, adaptar pesos conforme fonte carregada e usar `fontVariant: ['tabular-nums']` quando suportado. Caminhos de assets em `component.splash` são relativos à pasta design-system; resolver para a localização real do projeto. Evitar reorganização desnecessária de pastas e duplicação de componentes.

## 13. Roteiro de execução para a IDE

1. Ler este documento, Design System e tokens integralmente. Inspecionar o código e registrar o baseline das 11 telas, rotas e testes.
2. Identificar componentes e estilos compartilhados. Integrar tokens e Inter ao tema existente; estabelecer estilos de superfície, tipografia, botões, campos, cartões, navegação, ícones e estados.
3. Aplicar Início como referência e validar antes de estender. Em seguida, Extrato, Cartões e Contas e Relatórios. Preservar dados e operações; comparar capturas antes/depois.
4. Atualizar os três formulários de lançamentos, seguidos dos três estados de cadastro, reaproveitando componentes e preservando validações, máscaras e defaults.
5. Integrar assets do ícone e da abertura. Verificar caminhos, compatibilidade de SVG, configuração nativa e máscaras de launcher. Não redesenhar os assets.
6. Executar testes existentes e testes visuais/funcionais adicionais pertinentes. Verificar teclado, área segura, responsividade, contraste, leitores de tela e precisão de gráficos.
7. Entregar resumo de alterações, arquivos modificados, testes executados, resultados, capturas comparáveis e limitações. Não declarar conformidade total sem executar os testes necessários.

## 14. Critérios de aceitação

- [ ] As 11 telas/estados preservam campos, fluxos, rotas, ações, dados e opções existentes.
- [ ] Nome MyFin correto, conceito B preservado, nenhum slogan, ícone oficial sem moldura aplicada e abertura conforme opções 1 + 2.
- [ ] Nenhuma textura, pintura ou marca repetida nas telas financeiras cotidianas.
- [ ] Tema utiliza tokens centralizados; sem estilos conflitantes espalhados pelas telas.
- [ ] Cores de contas, cartões e categorias preservadas; significado financeiro não confundido com seleção.
- [ ] Inter, hierarquia de valores, números tabulares quando suportados e formato brasileiro corretos.
- [ ] Gráficos proporcionais, sem valores exemplificativos e com legendas legíveis.
- [ ] Parcelamento, recorrência, recebimento, faturas, limites, datas, validação, backups e armazenamento não foram alterados.
- [ ] Controles acessíveis e estados distinguíveis; alvos mínimos, foco, fonte ampliada e leitor de tela verificados.
- [ ] Testes existentes passam; revisão em dispositivos reais inclui lançamento de despesa, receita fixa, renda extra, cadastros, extrato, faturas, gráficos e backup conforme ambiente de teste seguro.
- [ ] Nenhuma dependência, funcionalidade, migração de dados ou rota nova foi introduzida sem necessidade e autorização.

## 15. Decisões encerradas e limites da validação

A identidade não precisa de nova exploração criativa. Foram aprovados nome, referência Bluefin abstrata, conceito B e SVGs, ícone Bluefin Scales, fundo da abertura e sua composição, ausência de slogan, paleta, Inter, redesign das 11 telas, textura independente e Design System 2.0.

As medidas normalizadas (campo 52, botão de formulário 56, moeda hero 36, chip 40, donut 200/26, barras 180), contorno funcional #74868B e reforço do contorno dourado fazem parte da consolidação técnica aprovada. São referências adaptáveis, não alturas rígidas. A posição da abertura é uma aproximação a ser conferida. As cores personalizadas aproximadas dos protótipos nunca prevalecem sobre o código. O código-fonte ainda não foi inspecionado; compatibilidade, regras reais, regressões e acessibilidade integral seguem pendentes. A organização final dos assets e a revisão de referências/README do kit foram concluídas, sem mudar as decisões aprovadas.

## 16. Prompt de entrada para a IDE assistida por IA

> Leia `MyFin-Brand/docs/MYFIN_IDENTIDADE_VISUAL.md`, `MyFin-Brand/design-system/DESIGN_SYSTEM.md`, os tokens e as instruções dos assets. Aplique a identidade visual 2.0 ao aplicativo existente, preservando integralmente sua lógica e seus dados. Primeiro inspecione a arquitetura, registre o baseline e proponha um plano por etapas. Centralize o tema, reutilize componentes e implemente a tela Início antes de estender às demais. Use os arquivos gráficos oficiais e não reconstrua o logotipo. A abertura deve usar o fundo artístico separado da marca; não há slogan. A interface cotidiana deve ser lisa e funcional. Não copie informações dos protótipos nem crie funcionalidades. Preserve cálculos, estados, recorrência, parcelamento, datas, validações, navegação e persistência. Teste cada etapa e relate arquivos modificados, testes, desvios e limitações. Em conflito entre aparência e usabilidade, preserve funcionalidade e acessibilidade, documentando o ajuste.
