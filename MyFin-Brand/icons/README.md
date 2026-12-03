# MyFin | Ícone Bluefin Scales

Versão de produção aprovada visualmente. O símbolo utiliza os dois caminhos Bézier de `../symbols/symbol.svg`, sem mudanças na geometria; somente cores e escala foram adaptadas. O fundo foi composto a partir de um recorte sem símbolo da ilustração de escamas gerada nesta etapa, com ajuste de contraste. Não é uma reprodução pixel a pixel do mockup.

## Arquivos (1024 × 1024 px)
- `app-icon.png`: composição RGB opaca, quadrada, sem moldura, sombras externas ou cantos pré-arredondados.
- `adaptive-foreground.png`: símbolo em RGBA transparente, centralizado com margem para máscaras Android.
- `adaptive-background.png`: pintura de escamas RGB opaca, sem símbolo.
- `adaptive-monochrome.png`: máscara branca em RGBA transparente para ícones temáticos Android (opcional).

## Expo / React Native
Exemplo de configuração `app.json`, supondo que a pasta MyFin-Brand esteja na raiz. Mesclar com a configuração existente; não substituir os outros campos. Ajustar caminhos conforme a localização real dos assets.

```json
{
  "expo": {
    "icon": "./MyFin-Brand/icons/app-icon.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./MyFin-Brand/icons/adaptive-foreground.png",
        "backgroundImage": "./MyFin-Brand/icons/adaptive-background.png",
        "backgroundColor": "#0B2B4F",
        "monochromeImage": "./MyFin-Brand/icons/adaptive-monochrome.png"
      }
    }
  }
}
```

Verificar compatibilidade dos campos com a versão de Expo instalada. O ícone do launcher exige build nativo para validação, não apenas atualização de JS no Expo Go. Máscaras do launcher na prancha são simulações; testar em dispositivos reais. Não incluir slogan ou texto no ícone.
