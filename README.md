# Health Status Controller

Aplicativo pessoal de controle de saúde (Android / Expo React Native) com servidor **MCP (Model Context Protocol)** local para integração com o **Claude Duet**.

## Estrutura do Projeto

- `mobile/` — Aplicativo React Native (Expo) com navegação por abas:
  - **Resumo (Dashboard)**: Visão geral diária de calorias (consumidas vs. gastas), meta diária, hidratação e histórico.
  - **Treinos**: Treinos por dia da semana com séries, repetições, marcação de conclusão e estimativa de calorias gastas.
  - **Refeições**: Registro de refeições para que o Claude Duet calcule as calorias e acompanhe a meta diária.
  - **Água**: Controle de ingestão diária de água (ml / copos).
- `mcp-server/` — Servidor MCP local + API HTTP de sincronização para o celular na mesma rede local.

## Como usar

### 1. Servidor MCP e API de Sincronização
```bash
cd mcp-server
npm install
npm run sync-api   # Inicia a API HTTP local (porta 3333) para o app mobile
```
Configure o `mcp-server/index.js` no seu **Claude Duet** para que ele possa ler e atualizar seus treinos, refeições e hidratação.

### 2. Aplicativo Mobile (Expo)
```bash
cd mobile
npm install
npx expo start
```
Escaneie o QR Code com o aplicativo **Expo Go** no seu Android.
