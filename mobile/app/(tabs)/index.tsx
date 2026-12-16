import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useHealth } from '@/context/HealthContext';

type Period = 'Diário' | 'Semanal' | 'Mensal';

function BarChart({
  title,
  items,
  color,
  unit,
}: {
  title: string;
  items: { label: string; value: number }[];
  color: string;
  unit: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.chartRow}>
        {items.map((item) => {
          const pct = Math.round((item.value / max) * 100);
          return (
            <View key={item.label} style={styles.barCol}>
              <Text style={styles.barValue}>
                {item.value}
                {unit}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${Math.max(6, pct)}%`, backgroundColor: color },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{item.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const { data, syncUrl, setSyncUrl, syncWithServer, getWaterGoalMl, getBmi, todayStr } =
    useHealth();
  const [period, setPeriod] = useState<Period>('Diário');
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const today = todayStr();
  const todayMeals = data.meals.filter((m) => m.date === today);
  const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);

  const allExercises = data.workouts.flatMap((s) => s.exercises);
  const completedExercises = allExercises.filter((e) => e.completed);
  const caloriesBurned = completedExercises.reduce(
    (acc, e) => acc + (e.estimatedCalories || 0),
    0
  );
  const remainingCalories = data.profile.dailyCalorieGoal - (caloriesConsumed - caloriesBurned);

  const todayWater = data.waterLogs
    .filter((w) => w.date === today)
    .reduce((acc, w) => acc + w.amountMl, 0);

  const calorieChartData =
    period === 'Diário'
      ? [
          { label: 'Consum.', value: caloriesConsumed },
          { label: 'Gastas', value: caloriesBurned },
          { label: 'Meta', value: data.profile.dailyCalorieGoal },
        ]
      : period === 'Semanal'
      ? [
          { label: 'Seg', value: 2100 },
          { label: 'Ter', value: 2350 },
          { label: 'Qua', value: 1980 },
          { label: 'Qui', value: 2200 },
          { label: 'Hoje', value: caloriesConsumed },
        ]
      : [
          { label: 'Sem 1', value: 14800 },
          { label: 'Sem 2', value: 15200 },
          { label: 'Sem 3', value: 14500 },
          { label: 'Atual', value: caloriesConsumed },
        ];

  const weightChartData = data.weightHistory.slice(-5).map((w) => ({
    label: w.date.slice(5),
    value: w.weightKg,
  }));

  const handleSync = async () => {
    setSyncStatus('Sincronizando...');
    await syncWithServer();
    setSyncStatus('Sincronizado com o servidor local!');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Olá, {data.profile.name}</Text>

      <View style={styles.periodRow}>
        {(['Diário', 'Semanal', 'Mensal'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
              {p}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Resumo de Hoje</Text>
        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{remainingCalories}</Text>
            <Text style={styles.statLabel}>kcal Restantes</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#38bdf8' }]}>
              {todayWater}/{getWaterGoalMl()}
            </Text>
            <Text style={styles.statLabel}>Água (ml)</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#10b981' }]}>
              {completedExercises.length}/{allExercises.length}
            </Text>
            <Text style={styles.statLabel}>Exercícios</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{getBmi()}</Text>
            <Text style={styles.statLabel}>IMC</Text>
          </View>
        </View>
      </View>

      <BarChart
        title={`Calorias (${period})`}
        items={calorieChartData}
        color="#10b981"
        unit=""
      />

      {weightChartData.length > 0 ? (
        <BarChart
          title="Evolução de Peso (kg)"
          items={weightChartData}
          color="#38bdf8"
          unit="kg"
        />
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sincronização MCP (Claude Duet)</Text>
        <TextInput
          style={styles.input}
          value={syncUrl}
          onChangeText={setSyncUrl}
          placeholder="http://192.168.1.100:3333"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={handleSync}>
          <Text style={styles.buttonText}>Sincronizar com PC</Text>
        </TouchableOpacity>
        {syncStatus ? <Text style={styles.statusText}>{syncStatus}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { padding: 16, gap: 14 },
  heading: { fontSize: 22, fontWeight: '700', color: '#f8fafc' },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  periodBtnActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  periodText: { color: '#94a3b8', fontWeight: '600', fontSize: 13 },
  periodTextActive: { color: '#020617' },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#cbd5e1', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '700', color: '#f8fafc' },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 4, textAlign: 'center' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { fontSize: 10, color: '#94a3b8', marginBottom: 4 },
  barTrack: {
    width: '70%',
    height: 85,
    backgroundColor: '#1e293b',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 6 },
  barLabel: { fontSize: 11, color: '#cbd5e1', marginTop: 4 },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#020617', fontWeight: '700' },
  statusText: { color: '#94a3b8', fontSize: 12, marginTop: 8, textAlign: 'center' },
});
