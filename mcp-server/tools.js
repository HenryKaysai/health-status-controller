import { localTodayStr, readHealthData, writeHealthData } from './store.js';

export const MCP_TOOLS = [
  {
    name: 'get_health_summary',
    description:
      'Retorna o resumo completo de saúde do usuário (perfil, IMC, meta de água, treinos, refeições do dia, água, histórico de peso e métricas do Galaxy Fit3).',
    inputSchema: { type: 'object', properties: {} },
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
    const today = localTodayStr();
    const todayMeals = data.meals.filter((m) => m.date === today);
    const todayWaterMl = data.waterLogs
      .filter((w) => w.date === today)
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
              date: today,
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
