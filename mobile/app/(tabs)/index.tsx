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
  const { data, theme, themeMode, getWaterGoalMl, getBmi, todayStr } = useHealth();
  const [period, setPeriod] = useState<Period>('Diário');
  const isDark = themeMode === 'dark';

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

  return (
    <ScrollView
      style={[styles.container, !isDark && { backgroundColor: '#f1f5f9' }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, !isDark && { color: '#0f172a' }]}>
        Olá, {data.profile.name}
      </Text>

      <View style={styles.periodRow}>
        {(['Diário', 'Semanal', 'Mensal'] as Period[]).map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.periodBtn,
              { backgroundColor: theme.card, borderColor: theme.border },
              period === p && { backgroundColor: theme.accent, borderColor: theme.accent },
            ]}
            onPress={() => setPeriod(p)}
          >
            <Text
              style={[
                styles.periodText,
                { color: theme.muted },
                period === p && { color: theme.accentText },
              ]}
            >
              {p}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Resumo de Hoje</Text>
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
        color="#39ff14"
        unit=""
      />

      {weightChartData.length > 0 ? (
        <BarChart
          title="Evolução de Peso (kg)"
          items={weightChartData}
          color="#00d4ff"
          unit="kg"
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050507' },
  content: { padding: 16, gap: 14 },
  heading: { fontSize: 24, fontWeight: '800', color: '#f8fafc', letterSpacing: 0.3 },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#0d1117',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1b2420',
  },
  periodBtnActive: { backgroundColor: '#39ff14', borderColor: '#39ff14' },
  periodText: { color: '#8b949e', fontWeight: '700', fontSize: 13 },
  periodTextActive: { color: '#050507' },
  card: {
    backgroundColor: '#0d1117',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1b2420',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#e2e8f0', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800', color: '#39ff14' },
  statLabel: { fontSize: 11, color: '#8b949e', marginTop: 4, textAlign: 'center' },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { fontSize: 10, color: '#8b949e', marginBottom: 4 },
  barTrack: {
    width: '70%',
    height: 85,
    backgroundColor: '#161b22',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 8 },
  barLabel: { fontSize: 11, color: '#cbd5e1', marginTop: 4 },
  input: {
    backgroundColor: '#161b22',
    color: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#39ff14',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#050507', fontWeight: '800' },
  statusText: { color: '#8b949e', fontSize: 12, marginTop: 8, textAlign: 'center' },
});
