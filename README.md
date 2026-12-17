# Health Status Controller

Aplicativo pessoal de controle de saúde para **Android** (React Native / Expo) com **servidor MCP (Model Context Protocol)** para integração com o **Claude Duet** e leitura de métricas do **Samsung Galaxy Fit3** via **Health Connect**.

---

## ✨ Funcionalidades

- **📊 Resumo (Dashboard)**
  - Saldo diário de calorias (consumidas vs. gastas nos treinos + calorias ativas do relógio), meta de hidratação, exercícios concluídos e IMC.
  - Gráficos reais com alternância **Diário / Semanal / Mensal** e evolução de peso.
  - Card **Galaxy Fit3 (Health Connect)** com Passos, Batimentos (bpm), Calorias Ativas e Horas de Sono.
- **🏋️ Treinos**
  - Tela dedicada de **Tipos de Treino** (ex: *Costas*, *Peito & Tríceps*, *Pernas*) com navegação por telas e seta de voltar.
  - Adição rápida de treino ao dia usando **dropdown** dos tipos salvos.
  - Marcação de conclusão por exercício e edição livre de **séries, repetições, peso (kg)** e **calorias** (que também podem ser estimadas pelo Claude Duet via MCP).
- **🍽️ Refeições**
  - Registro simples apenas com **Nome** e **Descrição** — o **Claude Duet** calcula e preenche calorias e macronutrientes (**Proteína, Carboidrato e Gordura**) via MCP.
- **💧 Água**
  - Meta diária calculada automaticamente a partir do seu **peso** e **massa muscular** cadastrados no Perfil.
  - Botões rápidos (`+200 ml`, `+350 ml`, `+500 ml`), barra de progresso e histórico do dia com opção de excluir.
- **👤 Perfil & Aparência**
  - Configuração de nome, peso, altura, massa muscular e meta diária de calorias (com cálculo automático de **IMC** e **meta de água**).
  - Alternância entre **Tema Dark (Verde Tóxico `#39ff14` + Azul Neon `#00d4ff`)** e **Tema Claro**.
  - Persistência local automática no celular (`AsyncStorage`) + configuração e sincronização do servidor MCP.

---

## 📁 Estrutura do Projeto

```text
health-status-controller/
├── mobile/                  # Aplicativo Android (Expo / React Native / TypeScript)
│   ├── app/(tabs)/          # Abas: index (Resumo), workouts, meals, water, profile
│   ├── context/             # HealthContext (estado global, AsyncStorage, tema, Health Connect)
│   └── android/             # Projeto nativo Android (AndroidManifest com Health Connect)
└── mcp-server/              # Servidor MCP local + API HTTP de sincronização
    ├── index.js             # Servidor MCP via stdio (Claude Desktop / Duet no PC)
    ├── sync-api.js          # API HTTP (/api/health-data) + endpoint MCP JSON-RPC (/mcp)
    ├── tools.js             # Ferramentas MCP compartilhadas
    └── store.js             # Persistência JSON normalizada (mcp-server/data/health-data.json)
```

---

## 📱 Tutorial: Rodar 100% no Android via Termux (sem precisar de PC)

Você pode rodar o servidor MCP + API de sincronização diretamente no seu celular Android usando o **Termux**:

### 1. Instalar o Termux
Baixe e instale o **Termux** pela **F-Droid** *(recomendado em vez da Play Store, pois a versão da F-Droid é a oficial atualizada)*.

### 2. Instalar Node.js e Git
Abra o Termux e execute:
```bash
pkg update && pkg upgrade -y
pkg install -y nodejs git
```

### 3. Clonar o repositório e instalar dependências
```bash
git clone https://github.com/HenryKaysai/health-status-controller.git
cd health-status-controller/mcp-server
npm install
```

### 4. Manter o servidor rodando em segundo plano
Para evitar que o Android suspenda o servidor enquanto você usa o aplicativo:
1. Ative o wake-lock no Termux:
   ```bash
   termux-wake-lock
   ```
2. Vá em **Configurações do Android → Apps → Termux → Bateria** e selecione **Sem restrições**.
3. Inicie o servidor em segundo plano:
   ```bash
   nohup npm run sync-api > ~/mcp.log 2>&1 &
   ```
4. Verifique se subiu corretamente:
   ```bash
   cat ~/mcp.log
   ```
   Deve exibir: `Health Status Sync + MCP API running on http://0.0.0.0:3333`.

> **Importante:** Apenas **minimize** o Termux (não arraste para fechar nos apps recentes), caso contrário o Android encerra o processo do Node.js.

### 5. Atualizar o servidor no Termux no futuro
Sempre que houver atualizações no GitHub:
```bash
cd ~/health-status-controller
git pull
pkill -f sync-api.js
cd mcp-server && npm install
nohup npm run sync-api > ~/mcp.log 2>&1 &
```

### 6. Conectar o App Mobile ao Termux
1. Abra o **Health Status Controller** no celular.
2. Vá na aba **Perfil** → **Sincronização MCP (Claude Duet)**.
3. Informe o endereço:
   ```text
   http://localhost:3333
   ```
4. Toque em **Sincronizar Agora**.

---

## 🤖 Conectar ao Claude Duet (MCP)

### No Celular (via HTTP `/mcp`)
Na aba **Perfil** do aplicativo, copie o JSON exibido no card **Configurar MCP no Claude Duet (Celular)** e cole nas configurações de MCP do Claude Duet:
```json
{
  "mcpServers": {
    "health-status-controller": {
      "url": "http://localhost:3333/mcp"
    }
  }
}
```
*(Se o servidor estiver rodando no seu PC na mesma rede Wi-Fi, troque `localhost` pelo IP local do PC, ex: `http://192.168.1.100:3333/mcp`.)*

### No PC (via `stdio`)
```json
{
  "mcpServers": {
    "health-status-controller": {
      "command": "node",
      "args": ["/caminho/para/health-status-controller/mcp-server/index.js"]
    }
  }
}
```

### Ferramentas MCP disponíveis
| Ferramenta | Descrição |
|---|---|
| `get_health_summary` | Retorna perfil, IMC, meta de água, calorias (consumidas, treinos e relógio), água, treinos, refeições do dia, peso e dados do Galaxy Fit3. |
| `add_workout` | Adiciona um exercício a uma sessão de treino de um dia da semana. |
| `update_workout_calories` | Atualiza a estimativa de calorias gastas de um exercício (`exerciseId`). |
| `update_meal_calories` | Preenche calorias e macronutrientes (`proteinG`, `carbsG`, `fatG`) de uma refeição (`mealId`). |
| `set_daily_goals` | Atualiza meta diária de calorias, peso, altura e massa muscular. |

---

## ⌚ Conectar Samsung Galaxy Fit3 (Health Connect)

1. Certifique-se de que o **Health Connect** está instalado/ativo no seu Android (nativo no Android 14+ ou via Play Store).
2. Abra o **Samsung Health** → **Configurações** → **Health Connect** e ative o compartilhamento de **Passos, Calorias ativas, Frequência cardíaca e Sono**.
3. No **Health Status Controller**, vá na aba **Resumo** e toque em **Sincronizar Galaxy Fit3** para conceder as permissões de leitura.

---

## 🛠️ Desenvolvimento e Build do APK

### Rodar em modo desenvolvimento (Expo)
```bash
cd mobile
npm install
npx expo start
```

### Gerar APK Release localmente (Android)
Requisitos: **JDK 17** e **Android SDK** (`minSdkVersion 26`).
```bash
cd mobile/android
./gradlew assembleRelease
```
O APK gerado ficará em:
`mobile/android/app/build/outputs/apk/release/app-release.apk`
