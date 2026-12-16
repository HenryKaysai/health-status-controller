import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'health-data.json');

const DEFAULT_DATA = {
  goals: {
    dailyCalorieGoal: 2200,
    dailyWaterGoalMl: 2500,
  },
  workouts: [
    {
      id: 'w-1',
      dayOfWeek: 'Segunda',
      name: 'Supino Reto',
      sets: 4,
      reps: '10-12',
      completed: false,
      estimatedCalories: 120,
    },
    {
      id: 'w-2',
      dayOfWeek: 'Segunda',
      name: 'Tríceps Corda',
      sets: 3,
      reps: '12-15',
      completed: false,
      estimatedCalories: 80,
    },
    {
      id: 'w-3',
      dayOfWeek: 'Quarta',
      name: 'Agachamento Livre',
      sets: 4,
      reps: '8-10',
      completed: false,
      estimatedCalories: 180,
    },
  ],
  meals: [],
  waterLogs: [],
};

export function readHealthData() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2), 'utf-8');
    return structuredClone(DEFAULT_DATA);
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

export function writeHealthData(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  return data;
}
