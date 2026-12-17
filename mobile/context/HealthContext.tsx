import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_DATA_KEY = '@health_status_data_v1';
const STORAGE_THEME_KEY = '@health_status_theme_v1';
const STORAGE_SYNC_URL_KEY = '@health_status_sync_url_v1';
const STORAGE_SYNC_TOKEN_KEY = '@health_status_sync_token_v1';

export interface UserProfile {
  name: string;
  weightKg: number;
  heightCm: number;
  muscleMassKg: number;
  dailyCalorieGoal: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weightKg: number;
  estimatedCalories: number;
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  dayOfWeek: string;
  title: string;
  exercises: Exercise[];
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises: Omit<Exercise, 'id' | 'completed'>[];
}

export interface Meal {
  id: string;
  date: string;
  name: string;
  description: string;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  time: string;
}

export interface WaterLog {
  id: string;
  date: string;
  amountMl: number;
  time: string;
}

export interface WeightLog {
  date: string;
  weightKg: number;
}

export interface WatchMetrics {
  steps: number;
  activeCalories: number;
  heartRateBpm: number | null;
  sleepHours: number | null;
  lastSync: string | null;
  statusMsg: string | null;
}

export interface HealthData {
  profile: UserProfile;
  workoutTemplates: WorkoutTemplate[];
  workouts: WorkoutSession[];
  meals: Meal[];
  waterLogs: WaterLog[];
  weightHistory: WeightLog[];
  watchMetrics?: WatchMetrics;
}

export interface ThemeTokens {
  bg: string;
  card: string;
  border: string;
  inputBg: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  water: string;
  waterBtn: string;
}

interface HealthContextValue {
  data: HealthData;
  themeMode: 'dark' | 'light';
  theme: ThemeTokens;
  toggleTheme: () => void;
  syncUrl: string;
  setSyncUrl: (url: string) => void;
  syncToken: string;
  setSyncToken: (token: string) => void;
  syncWithServer: () => Promise<boolean>;
  pushToServer: (nextData?: HealthData) => Promise<void>;
  updateProfile: (profile: UserProfile) => void;
  getBmi: () => number;
  getWaterGoalMl: () => number;
  addWorkoutTemplate: (tpl: Omit<WorkoutTemplate, 'id'>) => void;
  updateWorkoutTemplate: (tpl: WorkoutTemplate) => void;
  deleteWorkoutTemplate: (id: string) => void;
  addWorkoutSessionFromTemplate: (dayOfWeek: string, templateId: string) => void;
  addWorkoutSession: (dayOfWeek: string, title: string) => void;
  updateWorkoutSession: (sessionId: string, dayOfWeek: string, title: string) => void;
  deleteWorkoutSession: (sessionId: string) => void;
  addExercise: (sessionId: string, ex: Omit<Exercise, 'id' | 'completed'>) => void;
  updateExercise: (sessionId: string, ex: Exercise) => void;
  deleteExercise: (sessionId: string, exerciseId: string) => void;
  toggleExercise: (sessionId: string, exerciseId: string) => void;
  addMeal: (meal: Omit<Meal, 'id' | 'date' | 'time'>) => void;
  updateMeal: (meal: Meal) => void;
  deleteMeal: (mealId: string) => void;
  addWater: (amountMl: number) => void;
  deleteWater: (id: string) => void;
  syncWatchMetrics: () => Promise<void>;
  todayStr: () => string;
}

const DEFAULT_DATA: HealthData = {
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
  weightHistory: [
    { date: '2026-12-10', weightKg: 79.2 },
    { date: '2026-12-13', weightKg: 78.6 },
    { date: '2026-12-16', weightKg: 78.0 },
  ],
};

const HealthContext = createContext<HealthContextValue | null>(null);

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<HealthData>(DEFAULT_DATA);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [syncUrl, setSyncUrlState] = useState('http://localhost:3333');
  const [syncToken, setSyncTokenState] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [savedData, savedTheme, savedUrl, savedToken] = await Promise.all([
          AsyncStorage.getItem(STORAGE_DATA_KEY),
          AsyncStorage.getItem(STORAGE_THEME_KEY),
          AsyncStorage.getItem(STORAGE_SYNC_URL_KEY),
          AsyncStorage.getItem(STORAGE_SYNC_TOKEN_KEY),
        ]);
        if (savedData) {
          const parsed = JSON.parse(savedData) as Partial<HealthData>;
          if (parsed && parsed.profile && Array.isArray(parsed.workouts)) {
            setData({ ...DEFAULT_DATA, ...parsed });
          }
        }
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setThemeMode(savedTheme);
        }
        if (savedUrl) {
          setSyncUrlState(savedUrl);
        }
        if (savedToken) {
          setSyncTokenState(savedToken);
        }
      } catch {
        // Fallback to defaults
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void AsyncStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  const setSyncUrl = (url: string) => {
    setSyncUrlState(url);
    void AsyncStorage.setItem(STORAGE_SYNC_URL_KEY, url);
  };

  const setSyncToken = (token: string) => {
    setSyncTokenState(token);
    void AsyncStorage.setItem(STORAGE_SYNC_TOKEN_KEY, token);
  };

  const toggleTheme = () =>
    setThemeMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      void AsyncStorage.setItem(STORAGE_THEME_KEY, next);
      return next;
    });

  const theme: ThemeTokens =
    themeMode === 'dark'
      ? {
          bg: '#050507',
          card: '#0d1117',
          border: '#1b2420',
          inputBg: '#161b22',
          text: '#f8fafc',
          muted: '#8b949e',
          accent: '#39ff14',
          accentText: '#050507',
          water: '#00d4ff',
          waterBtn: '#0099ff',
        }
      : {
          bg: '#f1f5f9',
          card: '#ffffff',
          border: '#cbd5e1',
          inputBg: '#e2e8f0',
          text: '#0f172a',
          muted: '#475569',
          accent: '#16a34a',
          accentText: '#ffffff',
          water: '#0284c7',
          waterBtn: '#0ea5e9',
        };

  const todayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const buildSyncHeaders = (includeContentType = false): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (includeContentType) {
      headers['Content-Type'] = 'application/json';
    }
    const trimmedToken = syncToken.trim();
    if (trimmedToken) {
      headers.Authorization = `Bearer ${trimmedToken}`;
    }
    return headers;
  };

  const pushToServer = async (nextData: HealthData = data) => {
    try {
      await fetch(`${syncUrl.replace(/\/+$/, '')}/api/health-data`, {
        method: 'POST',
        headers: buildSyncHeaders(true),
        body: JSON.stringify(nextData),
      });
    } catch {
      // Offline-first
    }
  };

  const syncWithServer = async (): Promise<boolean> => {
    try {
      const res = await fetch(`${syncUrl.replace(/\/+$/, '')}/api/health-data`, {
        headers: buildSyncHeaders(false),
      });
      if (!res.ok) return false;
      const remote = (await res.json()) as Partial<HealthData>;
      if (!remote || !remote.profile || !Array.isArray(remote.workouts)) {
        return false;
      }
      setData({ ...DEFAULT_DATA, ...remote });
      return true;
    } catch {
      return false;
    }
  };

  const getBmi = () => {
    const h = data.profile.heightCm / 100;
    if (h <= 0) return 0;
    return Number((data.profile.weightKg / (h * h)).toFixed(1));
  };

  const getWaterGoalMl = () => {
    // 35ml/kg base + 10ml per kg of muscle mass above 30kg
    const base = data.profile.weightKg * 35;
    const muscleBonus = Math.max(0, data.profile.muscleMassKg - 30) * 15;
    return Math.round((base + muscleBonus) / 50) * 50;
  };

  const updateProfile = (profile: UserProfile) => {
    const today = todayStr();
    const filteredHistory = data.weightHistory.filter((w) => w.date !== today);
    const next: HealthData = {
      ...data,
      profile,
      weightHistory: [...filteredHistory, { date: today, weightKg: profile.weightKg }],
    };
    setData(next);
    void pushToServer(next);
  };

  const addWorkoutTemplate = (tpl: Omit<WorkoutTemplate, 'id'>) => {
    const next: HealthData = {
      ...data,
      workoutTemplates: [...data.workoutTemplates, { ...tpl, id: `tpl-${Date.now()}` }],
    };
    setData(next);
    void pushToServer(next);
  };

  const updateWorkoutTemplate = (tpl: WorkoutTemplate) => {
    const next: HealthData = {
      ...data,
      workoutTemplates: data.workoutTemplates.map((t) => (t.id === tpl.id ? tpl : t)),
    };
    setData(next);
    void pushToServer(next);
  };

  const deleteWorkoutTemplate = (id: string) => {
    const next: HealthData = {
      ...data,
      workoutTemplates: data.workoutTemplates.filter((t) => t.id !== id),
    };
    setData(next);
    void pushToServer(next);
  };

  const addWorkoutSessionFromTemplate = (dayOfWeek: string, templateId: string) => {
    const tpl = data.workoutTemplates.find((t) => t.id === templateId);
    if (!tpl) return;
    const next: HealthData = {
      ...data,
      workouts: [
        ...data.workouts,
        {
          id: `ws-${Date.now()}`,
          dayOfWeek,
          title: tpl.name,
          exercises: tpl.exercises.map((ex, idx) => ({
            ...ex,
            id: `ex-${Date.now()}-${idx}`,
            completed: false,
          })),
        },
      ],
    };
    setData(next);
    void pushToServer(next);
  };

  const addWorkoutSession = (dayOfWeek: string, title: string) => {
    const next: HealthData = {
      ...data,
      workouts: [
        ...data.workouts,
        { id: `ws-${Date.now()}`, dayOfWeek, title, exercises: [] },
      ],
    };
    setData(next);
    void pushToServer(next);
  };

  const updateWorkoutSession = (sessionId: string, dayOfWeek: string, title: string) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((s) =>
        s.id === sessionId ? { ...s, dayOfWeek, title } : s
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const deleteWorkoutSession = (sessionId: string) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.filter((s) => s.id !== sessionId),
    };
    setData(next);
    void pushToServer(next);
  };

  const addExercise = (sessionId: string, ex: Omit<Exercise, 'id' | 'completed'>) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              exercises: [
                ...s.exercises,
                { ...ex, id: `ex-${Date.now()}`, completed: false },
              ],
            }
          : s
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const updateExercise = (sessionId: string, ex: Exercise) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((s) =>
        s.id === sessionId
          ? { ...s, exercises: s.exercises.map((e) => (e.id === ex.id ? ex : e)) }
          : s
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const deleteExercise = (sessionId: string, exerciseId: string) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((s) =>
        s.id === sessionId
          ? { ...s, exercises: s.exercises.filter((e) => e.id !== exerciseId) }
          : s
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const toggleExercise = (sessionId: string, exerciseId: string) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              exercises: s.exercises.map((e) =>
                e.id === exerciseId ? { ...e, completed: !e.completed } : e
              ),
            }
          : s
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const addMeal = (meal: Omit<Meal, 'id' | 'date' | 'time'>) => {
    const now = new Date();
    const next: HealthData = {
      ...data,
      meals: [
        ...data.meals,
        {
          ...meal,
          id: `m-${Date.now()}`,
          date: todayStr(),
          time: now.toTimeString().slice(0, 5),
        },
      ],
    };
    setData(next);
    void pushToServer(next);
  };

  const updateMeal = (meal: Meal) => {
    const next: HealthData = {
      ...data,
      meals: data.meals.map((m) => (m.id === meal.id ? meal : m)),
    };
    setData(next);
    void pushToServer(next);
  };

  const deleteMeal = (mealId: string) => {
    const next: HealthData = {
      ...data,
      meals: data.meals.filter((m) => m.id !== mealId),
    };
    setData(next);
    void pushToServer(next);
  };

  const addWater = (amountMl: number) => {
    const now = new Date();
    const next: HealthData = {
      ...data,
      waterLogs: [
        ...data.waterLogs,
        {
          id: `water-${Date.now()}`,
          date: todayStr(),
          amountMl,
          time: now.toTimeString().slice(0, 5),
        },
      ],
    };
    setData(next);
    void pushToServer(next);
  };

  const deleteWater = (id: string) => {
    const next: HealthData = {
      ...data,
      waterLogs: data.waterLogs.filter((w) => w.id !== id),
    };
    setData(next);
    void pushToServer(next);
  };

  const syncWatchMetrics = async () => {
    try {
      const hc = await import('react-native-health-connect');
      const initialized = await hc.initialize();
      if (!initialized) {
        setData((prev) => ({
          ...prev,
          watchMetrics: {
            steps: prev.watchMetrics?.steps ?? 0,
            activeCalories: prev.watchMetrics?.activeCalories ?? 0,
            heartRateBpm: prev.watchMetrics?.heartRateBpm ?? null,
            sleepHours: prev.watchMetrics?.sleepHours ?? null,
            lastSync: prev.watchMetrics?.lastSync ?? null,
            statusMsg: 'Health Connect não disponível neste dispositivo.',
          },
        }));
        return;
      }
      await hc.requestPermission([
        { accessType: 'read', recordType: 'Steps' },
        { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
        { accessType: 'read', recordType: 'HeartRate' },
        { accessType: 'read', recordType: 'SleepSession' },
      ]);

      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      const timeRangeFilter = {
        operator: 'between' as const,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      };

      const stepsRes = await hc.readRecords('Steps', { timeRangeFilter });
      const steps = stepsRes.records.reduce((acc, r) => acc + (r.count || 0), 0);

      const calRes = await hc.readRecords('ActiveCaloriesBurned', { timeRangeFilter });
      const activeCalories = Math.round(
        calRes.records.reduce((acc, r) => acc + (r.energy?.inKilocalories || 0), 0)
      );

      const hrRes = await hc.readRecords('HeartRate', { timeRangeFilter });
      const lastSample = hrRes.records.at(-1)?.samples?.at(-1);
      const heartRateBpm = lastSample ? Math.round(lastSample.beatsPerMinute) : null;

      const sleepStart = new Date();
      sleepStart.setDate(sleepStart.getDate() - 1);
      sleepStart.setHours(18, 0, 0, 0);
      const sleepRes = await hc.readRecords('SleepSession', {
        timeRangeFilter: {
          operator: 'between' as const,
          startTime: sleepStart.toISOString(),
          endTime: end.toISOString(),
        },
      });
      const totalSleepMs = sleepRes.records.reduce((acc, r) => {
        const s = new Date(r.startTime).getTime();
        const e = new Date(r.endTime).getTime();
        return acc + Math.max(0, e - s);
      }, 0);
      const sleepHours =
        totalSleepMs > 0 ? Number((totalSleepMs / 3600000).toFixed(1)) : null;

      const watchMetrics: WatchMetrics = {
        steps,
        activeCalories,
        heartRateBpm,
        sleepHours,
        lastSync: new Date().toTimeString().slice(0, 5),
        statusMsg: 'Sincronizado com Galaxy Fit3 (Health Connect)!',
      };
      setData((prev) => {
        const next: HealthData = { ...prev, watchMetrics };
        void pushToServer(next);
        return next;
      });
    } catch {
      setData((prev) => ({
        ...prev,
        watchMetrics: {
          steps: prev.watchMetrics?.steps ?? 0,
          activeCalories: prev.watchMetrics?.activeCalories ?? 0,
          heartRateBpm: prev.watchMetrics?.heartRateBpm ?? null,
          sleepHours: prev.watchMetrics?.sleepHours ?? null,
          lastSync: prev.watchMetrics?.lastSync ?? null,
          statusMsg: 'Instale/ative o Health Connect e o Samsung Health no Android.',
        },
      }));
    }
  };

  return (
    <HealthContext.Provider
      value={{
        data,
        themeMode,
        theme,
        toggleTheme,
        syncUrl,
        setSyncUrl,
        syncToken,
        setSyncToken,
        syncWithServer,
        pushToServer,
        updateProfile,
        getBmi,
        getWaterGoalMl,
        addWorkoutTemplate,
        updateWorkoutTemplate,
        deleteWorkoutTemplate,
        addWorkoutSessionFromTemplate,
        addWorkoutSession,
        updateWorkoutSession,
        deleteWorkoutSession,
        addExercise,
        updateExercise,
        deleteExercise,
        toggleExercise,
        addMeal,
        updateMeal,
        deleteMeal,
        addWater,
        deleteWater,
        syncWatchMetrics,
        todayStr,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const ctx = useContext(HealthContext);
  if (!ctx) throw new Error('useHealth must be used inside HealthProvider');
  return ctx;
}
