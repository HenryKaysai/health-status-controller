import { localTodayStr, readHealthData, writeHealthData } from './store.js';

function localNowTimeStr() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function localDateOffsetStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const MCP_TOOLS = [
  {
    name: 'get_health_summary',
    description:
      'Retorna o resumo completo de saúde do usuário (perfil, IMC, meta de água, treinos, refeições do dia, água, histórico de peso e métricas do Galaxy Fit3). Aceita date opcional (YYYY-MM-DD) para consultar um dia específico.',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'Data opcional no formato YYYY-MM-DD (padrão: hoje)' },
      },
    },
  },
  {
    name: 'get_health_history',
    description:
      'Retorna o histórico consolidado por período (refeições, calorias, macros, água e peso agrupados por dia). Ideal para consultar dias anteriores.',
    inputSchema: {
      type: 'object',
      properties: {
        startDate: { type: 'string', description: 'Data inicial YYYY-MM-DD (opcional)' },
        endDate: { type: 'string', description: 'Data final YYYY-MM-DD (padrão: hoje)' },
        days: { type: 'number', description: 'Número de dias para trás se startDate não for informada (padrão: 7)' },
      },
    },
  },
  {
    name: 'add_meal',
    description:
      'Cria e registra uma nova refeição (com calorias e macros opcionais). Aceita date opcional (YYYY-MM-DD) para registrar dias anteriores.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Nome da refeição (ex: Almoço, Café da manhã)' },
        description: { type: 'string', description: 'Descrição dos alimentos' },
        calories: { type: 'number', description: 'Calorias (kcal)' },
        proteinG: { type: 'number', description: 'Proteínas em gramas' },
        carbsG: { type: 'number', description: 'Carboidratos em gramas' },
        fatG: { type: 'number', description: 'Gorduras em gramas' },
        date: { type: 'string', description: 'Data YYYY-MM-DD (padrão: hoje)' },
        time: { type: 'string', description: 'Horário HH:MM (padrão: agora)' },
      },
      required: ['name'],
    },
  },
  {
    name: 'log_water',
    description:
      'Registra uma ingestão de água em ml. Aceita date opcional (YYYY-MM-DD) para registrar dias anteriores.',
    inputSchema: {
      type: 'object',
      properties: {
        amountMl: { type: 'number', description: 'Quantidade de água em ml (ex: 500, 2000)' },
        date: { type: 'string', description: 'Data YYYY-MM-DD (padrão: hoje)' },
        time: { type: 'string', description: 'Horário HH:MM (padrão: agora)' },
      },
      required: ['amountMl'],
    },
  },
  {
    name: 'log_weight',
    description:
      'Registra o peso corporal (kg) em uma data no histórico de peso (e atualiza o peso do perfil se for a data mais recente).',
    inputSchema: {
      type: 'object',
      properties: {
        weightKg: { type: 'number', description: 'Peso em kg (ex: 95.0)' },
        date: { type: 'string', description: 'Data YYYY-MM-DD (padrão: hoje)' },
      },
      required: ['weightKg'],
    },
  },
  {
    name: 'add_workout',
    description: 'Adiciona um exercício a uma sessão de treino de um dia da semana (cria a sessão se não existir).',
    inputSchema: {
      type: 'object',
      properties: {
        dayOfWeek: { type: 'string', description: 'Ex: Segunda, Terça, Quarta...' },
        sessionTitle: { type: 'string', description: 'Nome do treino (ex: Costas)' },
        name: { type: 'string', description: 'Nome do exercício' },
        sets: { type: 'number', description: 'Número de séries' },
        reps: { type: 'string', description: 'Repetições (ex: 10-12)' },
        weightKg: { type: 'number', description: 'Peso em kg' },
        estimatedCalories: { type: 'number', description: 'Calorias estimadas' },
      },
      required: ['dayOfWeek', 'name', 'sets', 'reps'],
    },
  },
  {
    name: 'update_workout_calories',
    description: 'Atualiza a estimativa de calorias gastas de um exercício específico.',
    inputSchema: {
      type: 'object',
      properties: {
        exerciseId: { type: 'string', description: 'ID do exercício (ex: ex-1)' },
        workoutId: { type: 'string', description: 'Alias para exerciseId' },
        estimatedCalories: { type: 'number' },
      },
      required: ['estimatedCalories'],
    },
  },
  {
    name: 'update_meal_calories',
    description:
      'Calcula e preenche as calorias e macronutrientes (proteína, carboidrato, gordura) de uma refeição inserida pelo usuário.',
    inputSchema: {
      type: 'object',
      properties: {
        mealId: { type: 'string' },
        calories: { type: 'number' },
        proteinG: { type: 'number', description: 'Proteínas em gramas' },
        carbsG: { type: 'number', description: 'Carboidratos em gramas' },
        fatG: { type: 'number', description: 'Gorduras em gramas' },
      },
      required: ['mealId', 'calories'],
    },
  },
  {
    name: 'set_daily_goals',
    description: 'Atualiza o perfil e meta diária de calorias do usuário.',
    inputSchema: {
      type: 'object',
      properties: {
        dailyCalorieGoal: { type: 'number' },
        weightKg: { type: 'number' },
        heightCm: { type: 'number' },
        muscleMassKg: { type: 'number' },
      },
    },
  },
];

export function executeMcpTool(name, args = {}) {
  const data = readHealthData();

  if (name === 'get_health_summary') {
    const targetDate = args.date || localTodayStr();
    const todayMeals = data.meals.filter((m) => m.date === targetDate);
    const todayWaterMl = data.waterLogs
      .filter((w) => w.date === targetDate)
      .reduce((acc, w) => acc + (w.amountMl || 0), 0);
    const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
    const workoutCaloriesBurned = data.workouts
      .flatMap((s) => s.exercises || [])
      .filter((e) => e.completed)
      .reduce((acc, e) => acc + (e.estimatedCalories || 0), 0);
    const watchActiveCalories = data.watchMetrics?.activeCalories || 0;
    const h = (data.profile.heightCm || 175) / 100;
    const bmi = h > 0 ? Number((data.profile.weightKg / (h * h)).toFixed(1)) : 0;
    const waterGoalMl =
      Math.round(
        (data.profile.weightKg * 35 + Math.max(0, data.profile.muscleMassKg - 30) * 15) / 50
      ) * 50;

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              date: targetDate,
              profile: data.profile,
              bmi,
              waterGoalMl,
              caloriesConsumed,
              workoutCaloriesBurned,
              watchActiveCalories,
              totalCaloriesBurned: workoutCaloriesBurned + watchActiveCalories,
              netCalories: caloriesConsumed - (workoutCaloriesBurned + watchActiveCalories),
              todayWaterMl,
              watchMetrics: data.watchMetrics,
              workouts: data.workouts,
              todayMeals,
              weightHistory: data.weightHistory,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'get_health_history') {
    const endDate = args.endDate || localTodayStr();
    const daysBack = Math.max(1, Number(args.days) || 7);
    const startDate = args.startDate || localDateOffsetStr(daysBack - 1);

    const mealsInRange = data.meals.filter((m) => m.date >= startDate && m.date <= endDate);
    const waterInRange = data.waterLogs.filter((w) => w.date >= startDate && w.date <= endDate);
    const weightsInRange = data.weightHistory.filter((w) => w.date >= startDate && w.date <= endDate);

    const allDates = new Set([
      ...mealsInRange.map((m) => m.date),
      ...waterInRange.map((w) => w.date),
      ...weightsInRange.map((w) => w.date),
    ]);

    const daysSummary = Array.from(allDates)
      .sort()
      .map((date) => {
        const dayMeals = mealsInRange.filter((m) => m.date === date);
        const dayWater = waterInRange.filter((w) => w.date === date);
        const dayWeight = weightsInRange.find((w) => w.date === date);
        return {
          date,
          caloriesConsumed: dayMeals.reduce((acc, m) => acc + (m.calories || 0), 0),
          proteinG: dayMeals.reduce((acc, m) => acc + (m.proteinG || 0), 0),
          carbsG: dayMeals.reduce((acc, m) => acc + (m.carbsG || 0), 0),
          fatG: dayMeals.reduce((acc, m) => acc + (m.fatG || 0), 0),
          totalWaterMl: dayWater.reduce((acc, w) => acc + (w.amountMl || 0), 0),
          weightKg: dayWeight ? dayWeight.weightKg : null,
          meals: dayMeals,
          waterLogs: dayWater,
        };
      });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              range: { startDate, endDate },
              profile: data.profile,
              totalDaysWithRecords: daysSummary.length,
              daysSummary,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'add_meal') {
    const meal = {
      id: `meal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: args.date || localTodayStr(),
      name: args.name,
      description: args.description || '',
      calories: args.calories ?? null,
      proteinG: args.proteinG ?? null,
      carbsG: args.carbsG ?? null,
      fatG: args.fatG ?? null,
      time: args.time || localNowTimeStr(),
    };
    data.meals.push(meal);
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(meal, null, 2) }] };
  }

  if (name === 'log_water') {
    const amountMl = Number(args.amountMl);
    if (!Number.isFinite(amountMl) || amountMl <= 0) {
      return { content: [{ type: 'text', text: 'amountMl deve ser um número positivo.' }], isError: true };
    }
    const date = args.date || localTodayStr();
    const entry = {
      id: `water-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date,
      amountMl,
      time: args.time || localNowTimeStr(),
    };
    data.waterLogs.push(entry);
    writeHealthData(data);
    const totalWaterMlForDate = data.waterLogs
      .filter((w) => w.date === date)
      .reduce((acc, w) => acc + (w.amountMl || 0), 0);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ entry, date, totalWaterMlForDate }, null, 2),
        },
      ],
    };
  }

  if (name === 'log_weight') {
    const weightKg = Number(args.weightKg);
    if (!Number.isFinite(weightKg) || weightKg <= 0) {
      return { content: [{ type: 'text', text: 'weightKg deve ser um número positivo.' }], isError: true };
    }
    const date = args.date || localTodayStr();
    const entry = { date, weightKg };
    data.weightHistory = [
      ...data.weightHistory.filter((w) => w.date !== date),
      entry,
    ].sort((a, b) => a.date.localeCompare(b.date));

    const latestEntry = data.weightHistory[data.weightHistory.length - 1];
    if (!latestEntry || latestEntry.date === date) {
      data.profile.weightKg = weightKg;
    }
    writeHealthData(data);
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              entry,
              currentProfileWeightKg: data.profile.weightKg,
              weightHistory: data.weightHistory,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'add_workout') {
    const title = args.sessionTitle || `Treino de ${args.dayOfWeek}`;
    let session = data.workouts.find(
      (s) => s.dayOfWeek === args.dayOfWeek && s.title === title
    );
    if (!session) {
      session = {
        id: `ws-${Date.now()}`,
        dayOfWeek: args.dayOfWeek,
        title,
        exercises: [],
      };
      data.workouts.push(session);
    }
    const exercise = {
      id: `ex-${Date.now()}`,
      name: args.name,
      sets: args.sets,
      reps: args.reps,
      weightKg: args.weightKg ?? 0,
      estimatedCalories: args.estimatedCalories ?? 0,
      completed: false,
    };
    session.exercises.push(exercise);
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(session, null, 2) }] };
  }

  if (name === 'update_workout_calories') {
    const targetId = args.exerciseId || args.workoutId;
    let target = null;
    for (const session of data.workouts) {
      const found = (session.exercises || []).find((e) => e.id === targetId);
      if (found) {
        target = found;
        break;
      }
    }
    if (!target) {
      return { content: [{ type: 'text', text: 'Exercício não encontrado.' }], isError: true };
    }
    target.estimatedCalories = args.estimatedCalories;
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(target, null, 2) }] };
  }

  if (name === 'update_meal_calories') {
    const meal = data.meals.find((m) => m.id === args.mealId);
    if (!meal) {
      return { content: [{ type: 'text', text: 'Refeição não encontrada.' }], isError: true };
    }
    meal.calories = args.calories;
    if (args.proteinG !== undefined) meal.proteinG = args.proteinG;
    if (args.carbsG !== undefined) meal.carbsG = args.carbsG;
    if (args.fatG !== undefined) meal.fatG = args.fatG;
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(meal, null, 2) }] };
  }

  if (name === 'set_daily_goals') {
    if (args.dailyCalorieGoal !== undefined) {
      data.profile.dailyCalorieGoal = args.dailyCalorieGoal;
    }
    if (args.weightKg !== undefined) {
      data.profile.weightKg = args.weightKg;
    }
    if (args.heightCm !== undefined) {
      data.profile.heightCm = args.heightCm;
    }
    if (args.muscleMassKg !== undefined) {
      data.profile.muscleMassKg = args.muscleMassKg;
    }
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(data.profile, null, 2) }] };
  }

  return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
}
