# MyFin | Design System 2.0

**Escopo:** especificação visual das 11 telas aprovadas, para implementação pela IDE assistida por IA. Não é uma especificação de comportamento financeiro. A validação visual no aplicativo real continua necessária.

## 1. Fonte de verdade e hierarquia

1. O código existente é a autoridade para dados, regras, validação, navegação, estados, opções disponíveis e persistência.
2. Esta especificação e `tokens.json` são a autoridade para o novo tema claro, componentes e aparência. Substituem os valores e propostas visuais conflitantes do documento de identidade v1.0.
3. As aprovações de marca são: grafia MyFin, conceito B (F Integrado), SVGs da etapa 1, ícone artístico da etapa 2, abertura abstrata (opção 1 como fundo e opção 2 como referência da composição final), textura de escamas independente. Inter é a fonte de interface. Não há slogan.
4. Os protótipos esquemáticos das 11 telas são referência visual, não fonte de dados ou lógica. Não copiar transações, valores, datas, categorias, exemplos de estados ou controles exclusivos das demonstrações interativas.

O princípio central é: **a arte chama a atenção quando o usuário entra, mas a organização financeira permanece como protagonista durante o uso.** Não aplicar pintura, textura, gradientes ornamentais, peixes, logotipo repetido ou marca-d'água nas interfaces funcionais. Sem sombra pesada, vidro ou estética bancária promocional. As imagens da abertura e do ícone são exceções aprovadas.

## 2. Consumo dos tokens

- `tokens.json`: fonte única, organizada por cor, tipografia, espaçamento, raio, traço, ícone, acessibilidade e componentes. Referências `{color.brand.bluefin}` são aliases internos e precisam ser resolvidas antes do uso. Não passar a string do alias a um estilo nativo.
- `tokens.resolved.json`: cópia derivada, sem aliases, para importação direta pela IDE. Não editar esta cópia separadamente. Se houver mudanças, regenerá-la a partir da fonte.
- O formato é JSON próprio e independente de framework; não exige biblioteca de tokens nem segue obrigatoriamente um padrão de importação externo. Mapear para o tema existente. Em React Native, adaptar `fontWeight` para strings ou famílias Inter específicas conforme o mecanismo de fontes; usar `fontVariant: ['tabular-nums']` quando suportado. Não desabilitar escala de texto.
- Dimensões são unidades lógicas dp/sp, não pixels físicos. Usar tamanhos mínimos e conteúdo flexível; `pill: 999` representa cápsula, não dimensão fixa. Não aplicar literalmente alturas que cortem conteúdo.
- O tema especificado é claro. Preservar tema escuro existente, caso haja, sem assumir que uma versão escura foi aprovada ou criar novo modo como parte desta tarefa.

### Exemplo de integração (TypeScript, adaptar ao projeto)

```ts
import tokens from './tokens.resolved.json';
const { color, spacing, radius, component } = tokens;
const card = {
  backgroundColor: color.surface.card,
  borderColor: color.border.decorative,
  borderWidth: component.card.borderWidth,
  borderRadius: radius.card,
  padding: spacing['16'],
};
const primaryButton = {
  backgroundColor: component.button.primary.background,
  borderRadius: component.button.radius,
  minHeight: component.button.minHeight,
};
```

Não forçar a reorganização das pastas de código, não instalar dependências sem avaliar as existentes e não duplicar componentes equivalentes. Os nomes deste documento são nomes conceituais.

## 3. Fundamentos cromáticos

| Token | Valor | Aplicação |
|---|---|---|
| brand.navy | #0B2B4F | Títulos, valores neutros, marca |
| brand.bluefin | #0F7885 | Ações, seleção, navegação, links |
| brand.seafoam | #C7E6DF | Apoio, detalhes e bordas suaves |
| brand.ivory | #F9F6ED | Base da abertura, aplicações institucionais |
| brand.sand | #D7B36A | Acento artístico e série de contas fixas |
| surface.canvas | #F7F6F2 | Fundo cotidiano |
| surface.card | #FFFFFF | Cartões e campos |
| surface.selected | #E6F3F1 | Seleção e ação complementar |
| surface.segmented | #E9EEEB | Trilhos, abas segmentadas, superfície desabilitada |
| surface.muted | #EEF1F3 | Etiquetas neutras e controles secundários |
| border.decorative | #DFE4E3 | Separadores e bordas decorativas |
| border.control | #74868B | Contorno funcional de maior contraste |
| text.primary | #142B3A | Texto principal |
| text.secondary | #526575 | Rótulos, legendas, metadados |
| text.inverse | #FFFFFF | Texto sobre ações escuras |
| status.income | #147A46 | Receitas e estados positivos |
| status.expense | #B42332 | Despesas, erros, exclusão |
| status.pending | #915B10 | Pendências e atenção |
| status.incomeBg | #E4F3EA | Superfície positiva |
| status.expenseBg | #F9E8EB | Superfície negativa |
| status.pendingBg | #F8EFE1 | Superfície de atenção |
| action.pressed | #0B606B | Estado pressionado da ação primária |

### Quatro sistemas de cor

- Marca: ações, navegação e identidade. Não confundir seleção de formulário com sinal de receita/despesa.
- Semântica financeira: sinal do valor, status e feedback. Usar texto, sinal ou ícone em conjunto com a cor. Zero não é automaticamente dívida ou atraso. Nos cartões de resumo, valores neutros em Navy; ícones informativos podem ter cor semântica. Preservar os significados específicos da tela Início, inclusive Já Pago em verde e Pendente em ocre.
- Categorias: preservar a cor e o ícone cadastrados, inclusive personalizações. `categoryFallback` é referência para tratamento visual de categorias sem definição existente, nunca migração de dados nem criação de categorias. Mapear pelo identificador real e manter a mesma identidade no Extrato, nos relatórios e nos formulários. Transporte usa Bluefin como referência final; os exemplos anteriores de azul são superados pelo padrão mais recente.
- Contas/cartões: preservar valores exatos das oito opções de cor do código e todas as escolhas salvas. `accountPaletteReference` contém aproximações das capturas; não substituir os valores existentes. A cor escolhida identifica a conta, não seu estado financeiro.

### Acessibilidade cromática

Contraste mínimo de texto normal 4,5:1; texto grande 3:1 quando realmente atender ao critério de tamanho; contornos e estados essenciais 3:1. As bordas decorativas podem ser suaves, mas nunca ser a única indicação de um controle. Usar `border.control` em campos e, se necessário, nos contornos de chips e outros controles cujo limite precise ser identificado. No switch inativo, manter preenchimento neutro e reforçar o contorno e a separação da alavanca com a borda funcional. Em estados ativos, usar também posição, espessura, ícone ou peso. Nos seletores de cor, usar anel Navy separado da amostra e confirmação em cor contrastante (branco ou Navy conforme a amostra). Não usar branco sobre Seafoam/Areia nem Bluefin como texto pequeno sobre Seafoam puro; usar Navy nesse caso. O fundo de seleção habitual é `surface.selected`, não Seafoam puro. Areia nos gráficos deve ter contorno ocre contrastante quando o limite da série for essencial, e legenda textual. Para outras séries claras, escolher contorno contrastante apropriado. Não apresentar informação apenas por cor. Estados desabilitados devem ser semanticamente desabilitados; mensagens que expliquem indisponibilidade continuam legíveis.

## 4. Tipografia e dimensões

Inter Regular 400, Medium 500, Semibold 600, Bold 700. Fallback para fonte do sistema se Inter não estiver disponível; não substituir o desenho do logotipo por texto de fonte. Números tabulares em valores financeiros; formato pt-BR, moeda BRL, datas e sinais conforme o código. Não converter valores, alterar arredondamento ou formatar números de modo a perder informação. Rótulos em caixa de frase; preservar siglas, nomes e textos funcionais. Evitar itálico nas informações financeiras.

| Papel | sp / peso | Entrelinha |
|---|---|---|
| Título de tela | 24 / 600 | 32 |
| Título de seção | 18 / 600 | 24 |
| Saldo principal | 32 / 700 | 40 |
| Valor de fatura / centro de gráfico | 24 / 600 | 32 |
| Valor de cartão secundário | 20 / 600 | 28 |
| Campo monetário em destaque | 36 / 600 | 44 |
| Campo monetário compacto | 16 / 500 | 24 |
| Texto padrão | 16 / 400 | 24 |
| Descrição e valor de lançamento | 16 / 600 | 22 |
| Rótulo | 14 / 500 | 20 |
| Texto secundário | 14 / 400 | 20 |
| Metadados e legendas de gráficos | 13 / 400 | 18 |
| Etiqueta / navegação | 12 / 500 | 16 |
| Botão | 16 / 600 | 24 |

Escala de espaçamento: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48 dp. Margem lateral 16; intervalo entre cartões 8; seções gerais 24; seções de relatórios 16; campos 20; rótulo-campo 8. Raios: 8 (pequeno), 12 (campo/botão), 16 (cartão), 20 (cartão amplo), cápsula. Borda 1, foco 2; ícones de contorno arredondado, traço nominal 2, tamanhos 16/22/24. Alvos interativos mínimos de 48 × 48 dp mesmo quando o desenho for menor; permitir aumento de largura e altura conforme acessibilidade.

## 5. Biblioteca de componentes

### Navegação e ações

| Componente | Contrato visual |
|---|---|
| Screen/Header | Fundo canvas, título Navy 24, ações em ícones 24, área segura. Voltar/settings apenas se já existirem. Sem logo repetido. |
| MonthSelector | Fundo branco, borda suave, raio 12, mínimo 48, mês centralizado, setas com alvo 48. Preservar seletor e limites atuais. |
| PrimaryButton | Bluefin sólido e texto branco; mínimo 48, 56 em formulários; raio 12. Pressionado #0B606B, foco distinguível, carregamento e desabilitado quando existentes. |
| SecondaryButton | Contorno e texto Bluefin sobre branco. Variante complementar com fundo selecionado; sem gradiente. |
| DestructiveButton | Vermelho sólido com texto branco em confirmação; ícone vermelho para ação compacta. Não executar ação apenas por alterar aparência. |
| FAB | 56, circular, ícone branco 24, Bluefin; respeitar área segura e não cobrir conteúdo. |
| BottomNavigation | Início, Extrato, Cartões, Relatórios, mesma ordem e rotas. Ativo Bluefin + fundo selecionado + peso 600; inativo cinza secundário. Ícones 24, indicador aproximado 52 × 32. |
| SegmentedControl | Trilho #E9EEEB, opção ativa branca com texto Bluefin semibold, inativas secundárias; raio 12/8, mínimo 48. Não mudar a seleção inicial. |
| SelectionChip | Fundo branco e texto primário, selecionado fundo #E6F3F1 + borda e texto Bluefin. Altura visual 40, toque 48, formato cápsula. Preservar rolagem horizontal, cor de conta/categoria e opções. |

### Cartões e listas

| Componente | Contrato visual |
|---|---|
| Card / SummaryCard | Branco, borda decorativa, raio 16, padding 12–16, sem elevação como padrão. Rótulo 14, valor 20, texto auxiliar 14. |
| BalanceCard | Raio 20, padding 20, saldo 32 bold. Preservar subseções Já Pago / Pendente e separadores. |
| TransactionRow | Mínimo 76, padding 12, raio 16; ícone de categoria 22 em tile 40; descrição 16 semibold, metadados 13, valor 16 semibold alinhado à direita e sinal de entrada/saída. Valor tem prioridade; truncar descrição apenas quando necessário, manter acesso ao texto completo. Estado de pagamento com indicador 18 e descrição acessível. |
| TransactionTag | Etiqueta Fixa neutra #EEF1F3, parcelada #E6F3F1/Bluefin, 12 medium, raio 8. Não criar recorrência ou parcelamento por estilo. |
| CreditCardSummary | Branco, raio 20, padding 16, faixa personalizada 5, nome 20 e fatura 24. Fechamento/vencimento, status, limite, pagar e expandir itens existentes. |
| CreditLimitProgress | Altura 8, trilho neutro, preenchimento proporcional ao valor real, cor personalizada; manter texto utilizado/limite. Não inventar percentual mínimo nem alterar cálculo. Casos zero ou acima do limite seguem lógica existente e largura visual limitada ao trilho. |
| InvoiceStatus | Texto + ícone + fundo semântico. Paga verde; pendente ocre; vencida vermelha; aberta Bluefin, somente se esses estados existirem. |
| AccountCard / AccountColorIndicator | Mínimo 68, raio 16, padding 12, ponto personalizado 12, nome/tipo e edição. Não adicionar saldo, marca bancária ou números de conta. |
| ExpandableSection | Ação textual Bluefin com chevron conforme estado, conteúdo e interação existentes. |
| EmptyState | Ícone simples, título e mensagem existente; sem mascote, sem textura. Só usar quando corresponder ao estado funcional. |

### Formulários e feedback

| Componente | Contrato visual |
|---|---|
| FormLayout / FieldRow | Margem 16, gap entre campos 20, rótulo 8; campos lado a lado gap 12, empilhar quando necessário. Rolagem e teclado não podem ocultar ações. |
| FieldLabel / FieldHelperText | Rótulo 14 medium; ajuda 13–14 regular. Caixa de frase. |
| TextField / DateField / NumericField | Branco, raio 12, min 52, texto 16. Contorno funcional quando necessário; foco 2 Bluefin; erro vermelho + mensagem real; desabilitado neutro. Preservar máscara, teclado, calendário e validação existentes. |
| CurrencyInput | Variante hero: 36 semibold, Navy, raio 20, padding 16. Variante compacta: 16 medium, altura min 52, raio 12. Neutralidade durante edição; não colorir por tipo de lançamento. |
| AccountSelector / CategorySelector | Chips com marcador de conta ou ícone categórico; preservar cores, opções e rolagem do código. |
| Stepper / InstallmentSelector | Botões de 40 visuais (toque 48), quantidade 20, atalhos existentes. Previsão em callout informativo; não alterar número máximo, cálculo, juros, arredondamento ou calendário das parcelas. |
| Switch / SwitchRow | 48 × 28, alavanca 20 branca, ativo Bluefin, inativo neutro com contorno funcional, alvo 48. Texto 16 medium; linha min 48; texto explicativo pode quebrar linhas. Estado derivado do código. |
| FormOptionsCard | Branco, raio 20, padding 16, separadores suaves. Agrupa recebimento/recorrência quando existentes. |
| InfoCallout | Raio 12, padding 12, ícone 22, texto 14. Info Bluefin; sucesso verde; atenção ocre; erro vermelho. Mensagens e gatilhos existentes. |
| ColorPicker / ColorSwatch | Grade 4 × 2 para oito opções originais; amostra 40, anel 48/2 Navy, check 20 de contraste adequado; gap 8; alvo 48. Ajustar grade à largura. Não persistir aproximações de cores. |
| ConfirmationDialog | Raio 20, padding 16; título e mensagem existentes; cancelar neutro e confirmar destrutivo vermelho quando aplicável. Preservar confirmação e tratamento de exclusão existentes. |

### Relatórios e gerenciamento

| Componente | Contrato visual |
|---|---|
| ReportCard | Branco, raio 20, padding 16, título 18, intervalo entre seções 16. |
| CategoryDonutChart | Diâmetro alvo 200 (180–220 conforme espaço), anel 26, total central 24. Setores proporcionais ao dado real; cores de categorias existentes; total zero sem setores fictícios. |
| ForecastBarChart | Altura alvo 180 (160–200 conforme espaço), barras bidimensionais empilhadas conforme gráfico existente; Cartões Bluefin, Contas Fixas Areia com contorno quando necessário. Escala e alturas baseadas nos dados, sem inversão/segmentos sobrepostos incorretamente. |
| ChartLegend / ReportDetailRow | Legenda 13, marcador 10, valor alinhado à direita, percentual exibido com uma casa decimal quando aplicável. Disponibilizar os valores também em texto. Linhas de referência discretas. |
| BackupPanel | Botão exportar primário, importar complementar. Manter formato JSON e regras reais de backup; verificar a afirmação de armazenamento offline no código. |
| CategoryManager / CategoryListItem | Seletor Despesa/Receita, campo, botão adicionar e listas existentes. Linha min 48, ícone de categoria, texto e exclusão vermelha com alvo 48. |

Não introduzir bibliotecas de gráficos ou novos estados apenas para reproduzir demonstrações. Usar recursos de acessibilidade existentes da plataforma para ler séries, valores, seleção, erros e status.

## 6. Contrato visual das 11 telas

| Tela | Ordem / elementos essenciais |
|---|---|
| Abertura | Fundo artístico opção 1 sem texto, marca oficial aplicada separadamente como na opção 2. Marfim como fallback; sem slogan. Marca centralizada horizontalmente e acima do centro vertical, alvo inicial 33% da altura e largura 62%; ajustar conforme área negativa e proporção. Arte em cover, sem esticar. Não aumentar tempo de carregamento artificialmente. |
| Início | Cabeçalho, seletor de mês, Saldo Realmente Livre + Já Pago/Pendente, grade 2 × 2 de Receita Total, Despesas, Faturas Cartões, Renda Extra, atalhos por categoria, importação de fixas, próximas contas pendentes, FAB e navegação. Sem gráfico, saudação, notificações ou novos atalhos das pranchas rejeitadas. |
| Extrato | Cabeçalho, mês, Clonar fixas do mês anterior, Todos/Receitas/Despesas/Pendentes, lista de movimentações com etiquetas e estado, FAB, navegação. Sem saldo ou gráfico novo. |
| Cartões e Contas | Cabeçalho, mês, Novo Cartão / Conta, Cartões de Crédito, cartões com fatura/limite/status/edição/pagar/ver itens, Contas e Carteira, navegação. Preservar cores personalizadas e ações. |
| Relatórios | Cabeçalho, mês, Despesas por Categoria, Projeção dos Próximos 6 Meses, Dados e Backup (JSON), Gerenciar Categorias, navegação. Preservar rolagem integral; não adicionar dados de exemplo. |
| Nova Despesa | Novo Lançamento, abas Despesa/Receita Fixa/Renda Extra, valor hero, descrição, data, conta/cartão, categoria, parcelamento condicional e previsão da fatura quando existentes, Salvar Lançamento. |
| Receita Fixa | Mesmo formulário, aba Receita Fixa; valor hero, descrição, data, conta/categoria, Já foi recebido?, Receita fixa mensal?, ajuda de recorrência conforme lógica atual, salvar. Captura mostra recebido desligado e recorrente ligado, sem impor defaults novos. |
| Renda Extra | Mesmo formulário, aba Renda Extra; captura mostra recebido e recorrente desligados. Preservar comportamento real de alternância e ajuda. |
| Nova Carteira | Nova Conta / Cartão, Tipo Carteira, Nome, Cor de identificação, Cadastrar. Sem campo de saldo inicial novo. |
| Nova Conta Corrente | Mesmo cadastro, Tipo Conta Corrente. Sem agência, número de conta ou instituição nova. |
| Novo Cartão | Mesmo cadastro, Tipo Cartão, Nome, Limite (moeda compacta), Dia de fechamento e Dia de vencimento lado a lado, Cor, Cadastrar. Preservar campos numéricos, validações e regras de datas. |

A engrenagem Tools nas capturas pode ser uma sobreposição de desenvolvimento do Expo Go. Identificar sua origem antes de alterar: não remover configurações ou controles reais nem criar um menu inexistente por causa de mockup. A ordem e nomenclatura exatas de elementos devem seguir o código em caso de divergência das capturas.

## 7. Estados, responsividade e implementação

- Respeitar área segura, teclado, scroll, orientação suportada, escala de fonte, leitores de tela, movimento reduzido e foco. Usar rótulos acessíveis para ícones, botões de edição/exclusão, mês, status e amostras de cor; expor selected/checked/disabled conforme plataforma.
- Em telas estreitas, deixar rótulos quebrar linha; preservar valores monetários sem truncamento; permitir que grades e grupos se reorganizem se necessário. Ações devem permanecer alcançáveis e o FAB não pode sobrepor elementos importantes. Não definir altura de tela fixa como nas representações esquemáticas.
- Evitar estados pressionados imperceptíveis: contraste, contorno ou opacidade controlada; impedir duplo envio somente conforme mecanismos existentes. Não adicionar delay ou spinner artificial.
- Campos e seletores mantêm sua área de toque mesmo quando o desenho é compacto. Em chips com alvo ampliado, evitar sobreposição entre áreas interativas.
- Não instalar outra biblioteca de ícones se a atual for adequada. Usar traço uniforme, sem misturar estilos decorativos e preenchidos arbitrariamente.
- Não usar cor personalizada como texto de valor, estado de pagamento ou cor do botão; manter identificação separada e contraste verificável.

### Ordem sugerida à IDE

1. Inspecionar a arquitetura, arquivos de tema, dependências, fonte, rotas e testes; identificar cada tela e seus componentes existentes. Registrar um baseline visual.
2. Integrar tokens e Inter; mapear aliases sem introduzir dependência desnecessária. Atualizar componentes compartilhados e testar estados, teclado e acessibilidade.
3. Aplicar Início, Extrato, Cartões e Contas e Relatórios, nessa ordem. Usar os dados reais e conferir regressões.
4. Atualizar os três formulários de lançamento e os três cadastros, reaproveitando o layout existente.
5. Integrar assets oficiais da marca nos lugares aprovados. O caminho de abertura em tokens é relativo à pasta design-system e corresponde à estrutura final do kit; os assets foram posicionados nesses caminhos. Verificar o pipeline e as limitações do splash nativo/ícone adaptativo sem simular atraso.
6. Rodar os testes existentes, revisar capturas comparáveis, listar arquivos alterados e desvios técnicos. Não declarar conformidade integral sem validação real.

## 8. Critérios de aceitação e restrições

- [ ] 11 telas com fluxos, rotas, campos, dados, botões, estados e opções originais.
- [ ] Nenhuma mudança em cálculo, recorrência, limites, faturas, parcelas, datas, validação, categorias, persistência, importação/exportação ou modelos de dados.
- [ ] Tokens centralizados, sem hexadecimais espalhados (exceto dados personalizados e assets).
- [ ] Marca sem slogan; fundo e logotipo da abertura independentes; ícone aprovado; arte ausente nas telas cotidianas.
- [ ] Formatação BRL e dados reais preservados; valores extensos legíveis; gráficos proporcionais, sem dados demonstrativos.
- [ ] Cores personalizadas e categorias preservadas; seleção distinta da semântica financeira.
- [ ] Estado de foco, erro, pressionado, desabilitado e seleção distinguíveis; alvos 48, escala de fonte e leitor de tela testados.
- [ ] Teste em tela estreita, fonte ampliada, teclado aberto, lista longa, estado vazio e valores extremos.
- [ ] Nenhuma funcionalidade criada para imitar protótipos interativos; nenhum teste existente quebrado.

## 9. Decisões técnicas normalizadas nesta consolidação

A direção visual foi aprovada tela por tela; as seguintes escolhas fecham as faixas dimensionais e corrigem inconsistências técnicas para permitir implementação determinística. Não constituem uma nova exploração de marca:

- Valores padrão: campo 52, botão de formulário 56, moeda hero 36, chip visual 40, donut 200/26 e barras 180; permitem crescimento responsivo.
- Bordas decorativas permanecem #DFE4E3. `border.control` #74868B é reforço de contraste novo para limites essenciais. O switch inativo ganha contorno funcional; os demais estados mantêm a linguagem aprovada.
- Fundos semânticos adotam os tons das propostas finais, substituindo os valores preliminares da v1.0. Fundo ativo suave #E6F3F1; Seafoam puro reservado a apoio e contornos. Dourado de gráfico com contorno ocre quando necessário.
- Paleta de categorias é fallback de apresentação, não dados novos. A paleta de contas é aproximação de referência; código prevalece. Status exemplificativos não autorizam novos estados.
- Dimensões da abertura (62% de largura, centro vertical a 33%) são aproximações técnicas da opção 2 e devem ser ajustadas visualmente em aparelhos reais.
- Corrigidos conflitos da v1.0: não há slogan; ícone tem fundo de escamas; abertura abstrata, sem peixe literal; Início sem textura; backup JSON conforme tela aprovada. Nenhum desses pontos reabre a decisão criativa.

O código-fonte do aplicativo não foi inspecionado nesta etapa. As medidas, estilos nativos, suporte a SVG, contraste em todos os estados e regressões precisam ser verificados pela IDE no projeto. O arquivo de identidade v2.0 e a montagem final de assets permanecem etapas distintas do roadmap.
