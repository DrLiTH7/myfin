# MyFin — Finanças Domésticas (Android / Offline-First)

Aplicativo móvel Android de controle financeiro doméstico 100% offline (SQLite local via `expo-sqlite`), com controle de Saldo Realmente Livre, contas fixas clonáveis, cartões de crédito com motor de fechamento e parcelamento, relatórios gráficos e backup via Export/Import JSON.

## Requisitos

- Node.js (v20+ recomendado)
- Expo Go no celular Android (ou emulador Android)

## Como executar em desenvolvimento

```bash
npm install
npx expo start
```

Escaneie o QR Code com o aplicativo **Expo Go** no Android (ou pressione `a` para abrir no emulador).

> **Windows (PowerShell):** caso a política de execução bloqueie `npm.ps1`, utilize `npm.cmd` e `npx.cmd`.

## Validação e testes

```bash
# Verificação de tipos TypeScript
npx tsc --noEmit

# Testes unitários das regras puras (parcelas, fechamento de fatura, datas e BRL)
npm test
```

## Gerar APK Android via EAS Build

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Ao finalizar, o EAS fornecerá o link e QR Code para baixar e instalar o `.apk` diretamente no dispositivo Android.

## Estrutura de planejamento

A pasta `planejamento/` (contendo especificações e roadmap de próximas etapas) é mantida localmente e listada no `.gitignore` para não ser versionada no repositório.
