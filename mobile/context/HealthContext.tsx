import React, { createContext, useContext, useState } from 'react';

export interface Workout {
  id: string;
  dayOfWeek: string;
  name: string;
  sets: number;
  reps: string;
  completed: boolean;
  estimatedCalories: number;
}

export interface Meal {
  id: string;
  date: string;
  name: string;
  description: string;
  calories: number | null;
  time: string;
}

export interface WaterLog {
  id: string;
  date: string;
  amountMl: number;
  time: string;
}

export interface HealthData {
  goals: {
    dailyCalorieGoal: number;
    dailyWaterGoalMl: number;
  };
  workouts: Workout[];
  meals: Meal[];
  waterLogs: WaterLog[];
}

interface HealthContextValue {
  data: HealthData;
  syncUrl: string;
  setSyncUrl: (url: string) => void;
  syncWithServer: () => Promise<void>;
  pushToServer: (nextData?: HealthData) => Promise<void>;
  toggleWorkout: (id: string) => void;
  addWorkout: (w: Omit<Workout, 'id' | 'completed'>) => void;
  addMeal: (name: string, description: string) => void;
  addWater: (amountMl: number) => void;
  todayStr: () => string;
}

const DEFAULT_DATA: HealthData = {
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

const HealthContext = createContext<HealthContextValue | null>(null);

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<HealthData>(DEFAULT_DATA);
  const [syncUrl, setSyncUrl] = useState('http://192.168.1.100:3333');

  const todayStr = () => new Date().toISOString().slice(0, 10);

  const pushToServer = async (nextData: HealthData = data) => {
    try {
      await fetch(`${syncUrl}/api/health-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextData),
      });
    } catch {
      // Offline-first: keep local state even if PC sync server is unreachable
    }
  };

  const syncWithServer = async () => {
    try {
      const res = await fetch(`${syncUrl}/api/health-data`);
      if (res.ok) {
        const remote = (await res.json()) as HealthData;
        setData(remote);
      }
    } catch {
      // Ignore if offline
    }
  };

  const toggleWorkout = (id: string) => {
    const next: HealthData = {
      ...data,
      workouts: data.workouts.map((w) =>
        w.id === id ? { ...w, completed: !w.completed } : w
      ),
    };
    setData(next);
    void pushToServer(next);
  };

  const addWorkout = (w: Omit<Workout, 'id' | 'completed'>) => {
    const next: HealthData = {
      ...data,
      workouts: [
        ...data.workouts,
        { ...w, id: `w-${Date.now()}`, completed: false },
      ],
    };
    setData(next);
    void pushToServer(next);
  };

  const addMeal = (name: string, description: string) => {
    const now = new Date();
    const next: HealthData = {
      ...data,
      meals: [
        ...data.meals,
        {
          id: `m-${Date.now()}`,
          date: todayStr(),
          name,
          description,
          calories: null, // Claude Duet calcula via MCP
          time: now.toTimeString().slice(0, 5),
        },
      ],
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

  return (
    <HealthContext.Provider
      value={{
        data,
        syncUrl,
        setSyncUrl,
        syncWithServer,
        pushToServer,
        toggleWorkout,
        addWorkout,
        addMeal,
        addWater,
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
