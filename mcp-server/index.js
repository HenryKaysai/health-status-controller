import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readHealthData, writeHealthData } from './store.js';

const server = new Server(
  {
    name: 'health-status-controller',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_health_summary',
      description:
        'Retorna o resumo completo de saúde do usuário (metas, treinos, refeições do dia e água).',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'add_workout',
      description: 'Adiciona um novo exercício pré-definido a um dia da semana.',
      inputSchema: {
        type: 'object',
        properties: {
          dayOfWeek: { type: 'string', description: 'Ex: Segunda, Terça, Quarta...' },
          name: { type: 'string', description: 'Nome do exercício' },
          sets: { type: 'number', description: 'Número de séries' },
          reps: { type: 'string', description: 'Repetições (ex: 10-12)' },
          estimatedCalories: { type: 'number', description: 'Calorias estimadas' },
        },
        required: ['dayOfWeek', 'name', 'sets', 'reps'],
      },
    },
    {
      name: 'update_workout_calories',
      description: 'Atualiza a estimativa de calorias gastas de um treino específico.',
      inputSchema: {
        type: 'object',
        properties: {
          workoutId: { type: 'string' },
          estimatedCalories: { type: 'number' },
        },
        required: ['workoutId', 'estimatedCalories'],
      },
    },
    {
      name: 'update_meal_calories',
      description:
        'Calcula e preenche as calorias de uma refeição inserida pelo usuário.',
      inputSchema: {
        type: 'object',
        properties: {
          mealId: { type: 'string' },
          calories: { type: 'number' },
        },
        required: ['mealId', 'calories'],
      },
    },
    {
      name: 'set_daily_goals',
      description: 'Define as metas diárias de calorias e água (ml).',
      inputSchema: {
        type: 'object',
        properties: {
          dailyCalorieGoal: { type: 'number' },
          dailyWaterGoalMl: { type: 'number' },
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;
  const data = readHealthData();

  if (name === 'get_health_summary') {
    const today = todayStr();
    const todayMeals = data.meals.filter((m) => m.date === today);
    const todayWater = data.waterLogs
      .filter((w) => w.date === today)
      .reduce((acc, w) => acc + w.amountMl, 0);
    const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
    const caloriesBurned = data.workouts
      .flatMap((s) => s.exercises || [])
      .filter((e) => e.completed)
      .reduce((acc, e) => acc + (e.estimatedCalories || 0), 0);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              date: today,
              goals: data.goals,
              caloriesConsumed,
              caloriesBurned,
              netCalories: caloriesConsumed - caloriesBurned,
              todayWaterMl: todayWater,
              workouts: data.workouts,
              todayMeals,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === 'add_workout') {
    const workout = {
      id: `w-${Date.now()}`,
      dayOfWeek: args.dayOfWeek,
      name: args.name,
      sets: args.sets,
      reps: args.reps,
      completed: false,
      estimatedCalories: args.estimatedCalories ?? 0,
    };
    data.workouts.push(workout);
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(workout, null, 2) }] };
  }

  if (name === 'update_workout_calories') {
    let target = null;
    for (const session of data.workouts) {
      const found = (session.exercises || []).find((e) => e.id === args.workoutId);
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
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(meal, null, 2) }] };
  }

  if (name === 'set_daily_goals') {
    if (args.dailyCalorieGoal !== undefined) {
      data.goals.dailyCalorieGoal = args.dailyCalorieGoal;
    }
    if (args.dailyWaterGoalMl !== undefined) {
      data.goals.dailyWaterGoalMl = args.dailyWaterGoalMl;
    }
    writeHealthData(data);
    return { content: [{ type: 'text', text: JSON.stringify(data.goals, null, 2) }] };
  }

  return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
});

const transport = new StdioServerTransport();
await server.connect(transport);
