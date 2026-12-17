# Session Handoff — Health Status Controller

Resumo técnico para continuar o desenvolvimento em outro computador sem perder contexto.

## O que já está pronto (branch `main`)

### 1. App Mobile (`mobile/` — Expo SDK 58 / React Native 0.88.2 / TypeScript)
- **Navegação em 5 abas** (`mobile/app/(tabs)/_layout.tsx`, ícones `@expo/vector-icons`):
  - `index.tsx` (**Resumo**): Grade 2x2 (kcal restantes, água, exercícios, IMC), gráficos reais (**Diário / Semanal / Mensal**) e evolução de peso + card **Galaxy Fit3 (Health Connect)** (passos, batimentos, calorias ativas, sono).
  - `workouts.tsx` (**Treinos**): Gerenciamento de **Tipos de Treino** em telas separadas com seta de voltar (`←`), criação de treino no dia via **dropdown**, marcação de conclusão e edição de séries, repetições, peso (kg) e calorias.
  - `meals.tsx` (**Refeições**): Formulário simples (**Nome** e **Descrição**); exibe calorias e macros (**Proteína, Carbo, Gordura**) preenchidos pelo Claude Duet via MCP.
  - `water.tsx` (**Água**): Meta calculada automaticamente pelo peso + massa muscular do Perfil, botões rápidos (`+200`, `+350`, `+500 ml`) e histórico do dia com exclusão.
  - `profile.tsx` (**Perfil**): Dados pessoais, cálculo de IMC e meta de água, alternância **Tema Dark (Verde Tóxico `#39ff14` + Azul Neon `#00d4ff`) / Tema Claro**, sincronização MCP e JSON pronto para o Claude Duet.
- **Persistência local**: `@react-native-async-storage/async-storage` em `mobile/context/HealthContext.tsx` (salva `data`, `themeMode` e `syncUrl`).
- **Android nativo (`mobile/android/`)**:
  - `minSdkVersion 26` (exigido pelo Health Connect).
  - `react-native-health-connect@5.2.0` (fixado nessa versão por compatibilidade com RN 0.88.2).
  - `AndroidManifest.xml` configurado com permissões do Health Connect (`READ_STEPS`, `READ_ACTIVE_CALORIES_BURNED`, `READ_HEART_RATE`, `READ_SLEEP`), `<queries>` do Health Connect, `ACTION_SHOW_PERMISSIONS_RATIONALE` e `usesCleartextTraffic="true"`.
  - APK release já compilado com sucesso (94 MB).

### 2. Servidor MCP & API (`mcp-server/`)
- `store.js`: Schema unificado e normalizado (`profile`, `workoutTemplates`, `workouts`, `meals`, `waterLogs`, `weightHistory`, `watchMetrics`) com fuso local (`localTodayStr()`).
- `tools.js`: Ferramentas MCP (`get_health_summary`, `add_workout`, `update_workout_calories`, `update_meal_calories` com macros, `set_daily_goals`).
- `index.js`: Servidor MCP via `stdio` (PC).
- `sync-api.js`: API Express (`/api/health`, `/api/health-data` validado) + endpoint HTTP JSON-RPC **`POST /mcp`** + autenticação opcional via variável `MCP_API_KEY` (`Authorization: Bearer <token>` ou `?token=<token>`).
- `render.yaml`: Blueprint pronto na raiz do repositório para deploy gratuito no **Render** com HTTPS nativo.

---

## Onde paramos / Próximos passos

1. **Deploy no Render (HTTPS para o Claude Duet no celular):**
   - O Claude Duet exige HTTPS público (túnel SSH no Termux ficou lento sem plano pago).
   - Próximo passo é subir `mcp-server/` no **Render** usando o `render.yaml` já no repositório.
2. **Campo de Token (`MCP_API_KEY`) no App Mobile (opcional, recomendado):**
   - Hoje `sync-api.js` protege `/mcp` e `/api/health-data` quando `MCP_API_KEY` está definida, mas o app mobile ainda não tem o campo de token na aba **Perfil** para enviar `Authorization: Bearer <token>`.
   - Se o usuário ativar `MCP_API_KEY` no Render, adicionar o campo de token em `HealthContext.tsx` + `profile.tsx` e gerar um novo APK.
