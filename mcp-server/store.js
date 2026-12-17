import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'health-data.json');

export function localTodayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEFAULT_DATA = {
  profile: {
    name: 'Atleta',
    weightKg: 78,
    heightCm: 175,
    muscleMassKg: 35,
    dailyCalorieGoal: 2400,
  },
  workoutTemplates: [
    {
      id: 'tpl-1',
      name: 'Costas',
      exercises: [
        { name: 'Puxada Frontal', sets: 4, reps: '10-12', weightKg: 50, estimatedCalories: 110 },
        { name: 'Remada Curvada', sets: 4, reps: '8-10', weightKg: 60, estimatedCalories: 130 },
      ],
    },
    {
      id: 'tpl-2',
      name: 'Peito & Tríceps',
      exercises: [
        { name: 'Supino Reto', sets: 4, reps: '10-12', weightKg: 60, estimatedCalories: 120 },
        { name: 'Tríceps Corda', sets: 3, reps: '12-15', weightKg: 25, estimatedCalories: 80 },
      ],
    },
  ],
  workouts: [
    {
      id: 'ws-1',
      dayOfWeek: 'Segunda',
      title: 'Treino A - Peito & Tríceps',
      exercises: [
        {
          id: 'ex-1',
          name: 'Supino Reto',
          sets: 4,
          reps: '10-12',
          weightKg: 60,
          estimatedCalories: 120,
          completed: false,
        },
        {
          id: 'ex-2',
          name: 'Tríceps Corda',
          sets: 3,
          reps: '12-15',
          weightKg: 25,
          estimatedCalories: 80,
          completed: false,
        },
      ],
    },
    {
      id: 'ws-2',
      dayOfWeek: 'Quarta',
      title: 'Treino B - Pernas',
      exercises: [
        {
          id: 'ex-3',
          name: 'Agachamento Livre',
          sets: 4,
          reps: '8-10',
          weightKg: 80,
          estimatedCalories: 180,
          completed: false,
        },
      ],
    },
  ],
  meals: [],
  waterLogs: [],
  weightHistory: [{ date: localTodayStr(), weightKg: 78.0 }],
  watchMetrics: {
    steps: 0,
    activeCalories: 0,
    heartRateBpm: null,
    sleepHours: null,
    lastSync: null,
    statusMsg: null,
  },
};

export function normalizeHealthData(raw) {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_DATA);
  }
  const profile = {
    ...DEFAULT_DATA.profile,
    ...(raw.profile && typeof raw.profile === 'object' ? raw.profile : {}),
  };
  if (raw.goals?.dailyCalorieGoal && !raw.profile?.dailyCalorieGoal) {
    profile.dailyCalorieGoal = Number(raw.goals.dailyCalorieGoal) || DEFAULT_DATA.profile.dailyCalorieGoal;
  }
  const workouts = Array.isArray(raw.workouts)
    ? raw.workouts.filter((w) => w && Array.isArray(w.exercises))
    : structuredClone(DEFAULT_DATA.workouts);

  return {
    profile,
    workoutTemplates: Array.isArray(raw.workoutTemplates)
      ? raw.workoutTemplates
      : structuredClone(DEFAULT_DATA.workoutTemplates),
    workouts,
    meals: Array.isArray(raw.meals) ? raw.meals : [],
    waterLogs: Array.isArray(raw.waterLogs) ? raw.waterLogs : [],
    weightHistory: Array.isArray(raw.weightHistory) ? raw.weightHistory : [],
    watchMetrics: raw.watchMetrics || structuredClone(DEFAULT_DATA.watchMetrics),
  };
}

export function readHealthData() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf-8');
    return structuredClone(DEFAULT_DATA);
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return normalizeHealthData(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

export function writeHealthData(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const normalized = normalizeHealthData(data);
  fs.writeFileSync(DATA_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
  return normalized;
}
