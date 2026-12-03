# MyFin-Brand | Kit oficial 2.0.0

**Entrega final da identidade visual aprovada em 02/12/2026.** Este kit reúne os arquivos de produção, a documentação e as referências do redesign das 11 telas. A implementação no aplicativo e os testes em dispositivos reais não fazem parte desta entrega.

> A arte chama a atenção quando o usuário entra, mas a organização financeira permanece como protagonista durante o uso.

## Comece aqui

1. Extraia a pasta `MyFin-Brand/` na raiz do repositório (ou adapte os caminhos à arquitetura existente).
2. Leia a [Diretriz de identidade v2.0](docs/MYFIN_IDENTIDADE_VISUAL.md) e o [Design System](design-system/DESIGN_SYSTEM.md).
3. Use [tokens.json](design-system/tokens.json) como fonte de verdade visual; se não houver resolvedor de aliases, importe [tokens.resolved.json](design-system/tokens.resolved.json). Não edite o derivado independentemente.
4. Faça inventário dos estilos, componentes e testes atuais. Aplique a identidade primeiro à tela Início, depois às demais telas e formulários. Integre o ícone e a abertura conforme o pipeline existente. Valide cada etapa.
5. Use o [relatório de contraste](design-system/CONTRASTE.md) e os critérios de aceitação da diretriz. Não confunda aprovação de protótipos com validação do aplicativo real.

## Inventário e finalidade

| Arquivo | Uso |
|---|---|
| [logos/logo-primary.svg](logos/logo-primary.svg) | Marca principal, degradês discretos; abertura e materiais institucionais |
| [logos/logo-light.svg](logos/logo-light.svg) | Marca plana para fundos claros |
| [logos/logo-dark.svg](logos/logo-dark.svg) | Marca clara para fundos escuros |
| [logos/logo-monochrome.svg](logos/logo-monochrome.svg) | Marca em Navy |
| [symbols/symbol.svg](symbols/symbol.svg) | Nadadeiras em cores |
| [symbols/symbol-monochrome.svg](symbols/symbol-monochrome.svg) | Nadadeiras em Navy |
| [icons/app-icon.png](icons/app-icon.png) | Ícone quadrado opaco 1024 × 1024 |
| [icons/adaptive-background.png](icons/adaptive-background.png) | Fundo de escamas do ícone adaptativo |
| [icons/adaptive-foreground.png](icons/adaptive-foreground.png) | Símbolo transparente do ícone adaptativo |
| [icons/adaptive-monochrome.png](icons/adaptive-monochrome.png) | Máscara opcional para ícones temáticos |
| [icons/README.md](icons/README.md) | Instruções de integração nativa, exemplo Expo condicional |
| [artwork/splash-background.png](artwork/splash-background.png) | Opção 1 aprovada: fundo sem texto, 941 × 1672 |
| [artwork/bluefin-scales.webp](artwork/bluefin-scales.webp) | Textura independente, 1448 × 1086; não é tile |
| [references/identidade-aprovada.png](references/identidade-aprovada.png) | Prancha de identidade aprovada |
| [references/conceito-b-aprovado.png](references/conceito-b-aprovado.png) | Prancha de refinamento; somente conceito B foi escolhido |
| [references/previa-logotipos.png](references/previa-logotipos.png) | Prancha da vetorização aprovada |
| [references/previa-icone.png](references/previa-icone.png) | Última prévia aprovada do ícone |
| [references/splash-preview.png](references/splash-preview.png) | Opção 2 aprovada: referência da composição final |
| [references/splash-preview-implementation.png](references/splash-preview-implementation.png) | Prévia técnica derivada do SVG e do fundo oficiais; não é novo conceito |
| [design-system/DESIGN_SYSTEM.md](design-system/DESIGN_SYSTEM.md) | Componentes, estados e especificações das 11 telas |
| [design-system/tokens.json](design-system/tokens.json) | Tokens oficiais com aliases |
| [design-system/tokens.resolved.json](design-system/tokens.resolved.json) | Tokens com aliases resolvidos |
| [design-system/CONTRASTE.md](design-system/CONTRASTE.md) | Verificação cromática selecionada |
| [docs/MYFIN_IDENTIDADE_VISUAL.md](docs/MYFIN_IDENTIDADE_VISUAL.md) | Diretriz oficial de identidade 2.0 |
| [SHA256SUMS.txt](SHA256SUMS.txt) | Integridade dos arquivos do kit |

## Regras essenciais

- A marca é MyFin, sem slogan. O logotipo Conceito B é um desenho vetorial, não texto em Inter. Não recriá-lo, deformá-lo, ou adicionar sombras ou contornos. Larguras iniciais mínimas: 120 para marca e 24 para símbolo, em unidades de exibição; testar leitura real. Área de proteção inicial: 1/4 da altura do corpo das letras.
- A abertura combina `artwork/splash-background.png` e `logos/logo-primary.svg`, separados no código. Usar fundo em cover, sem deformar; largura inicial da marca 62% da tela, centro x=50%, y=33%, ajustar ao espaço negativo e às áreas seguras. A opção 2 orienta a composição; não usar como fundo junto com outro logotipo. A opção 3 não faz parte do kit. Fallback técnico Marfim, sem atraso artificial.
- Os PNGs do ícone são de produção; não aplicar cantos arredondados ou molduras antecipadamente. Verificar máscaras e builds nativos. A textura independente não substitui os fundos já aprovados.
- Inter é a tipografia de interface. Não há arquivos de fonte no kit; use a integração de fontes existente ou obtenha Inter de sua distribuição oficial conforme a arquitetura e licença aplicáveis.
- As telas cotidianas são lisas, sem pintura, escamas, logotipos ornamentais ou peixe literal. Preserve o tema escuro existente, se houver; esta especificação define o tema claro.
- Preserve os dados, cálculos, regras de negócio, validações, recorrências, parcelamentos, faturas, backups, persistência, navegação e personalizações. Não reproduza valores de exemplo nem crie funções a partir de mockups. O código existente prevalece para comportamento.
- Referências são pranchas visuais, não assets a embutir no aplicativo. As propostas das 11 telas estão descritas nos documentos; não há arquivos de interface editáveis nem um projeto implementado neste kit. Capturas originais com dados financeiros pessoais não foram duplicadas aqui.

## Prompt inicial para a IDE

Leia integralmente `MyFin-Brand/README.md`, `MyFin-Brand/docs/MYFIN_IDENTIDADE_VISUAL.md`, `MyFin-Brand/design-system/DESIGN_SYSTEM.md`, `MyFin-Brand/design-system/tokens.json`, `MyFin-Brand/design-system/tokens.resolved.json`, `MyFin-Brand/design-system/CONTRASTE.md` e `MyFin-Brand/icons/README.md`. Inspecione a arquitetura real e os testes antes de modificar o código. Apresente um plano de implementação incremental, centralizando o tema e reutilizando componentes. Aplique primeiro à tela Início e valide antes de estender às demais telas. Utilize os assets aprovados, mantenha as regras financeiras e os fluxos intactos e documente os testes e desvios necessários. Não instale dependências desnecessárias nem adicione novas funcionalidades. Em caso de conflito, preserve a usabilidade, a acessibilidade e o comportamento existente.

## Validação do pacote

Arquivos de marca e tokens preservados; JSON analisado e aliases resolvidos e comparados com o derivado; SVGs analisados e rasterizados para verificação de leitura técnica; imagens decodificadas e conferidas em dimensões e transparência; links relativos, caminhos de assets e integridade do ZIP verificados. SHA-256 permite conferir a integridade após extração (por exemplo, `sha256sum -c SHA256SUMS.txt` na raiz do kit). A prévia técnica da abertura não é uma captura do aplicativo real. A implantação, a conformidade integral de acessibilidade e os testes em dispositivos continuam pendentes.
