import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemeTokens, useHealth } from '@/context/HealthContext';

type Period = 'Diário' | 'Semanal' | 'Mensal';

function BarChart({
  title,
  items,
  color,
  unit,
  styles,
}: {
  title: string;
  items: { label: string; value: number }[];
  color: string;
  unit: string;
  styles: ReturnType<typeof makeStyles>;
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
  const { data, theme, getWaterGoalMl, getBmi, syncWatchMetrics, todayStr } = useHealth();
  const [period, setPeriod] = useState<Period>('Diário');
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const today = todayStr();
  const todayMeals = data.meals.filter((m) => m.date === today);
  const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);

  const allExercises = data.workouts.flatMap((s) => s.exercises);
  const completedExercises = allExercises.filter((e) => e.completed);
  const workoutCaloriesBurned = completedExercises.reduce(
    (acc, e) => acc + (e.estimatedCalories || 0),
    0
  );
  const caloriesBurned = workoutCaloriesBurned + (data.watchMetrics?.activeCalories || 0);
  const remainingCalories = data.profile.dailyCalorieGoal - (caloriesConsumed - caloriesBurned);

  const todayWater = data.waterLogs
    .filter((w) => w.date === today)
    .reduce((acc, w) => acc + w.amountMl, 0);

  const getDateStrOffset = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const sumCaloriesForRange = (startDaysAgo: number, endDaysAgo: number) => {
    const dates = new Set<string>();
    for (let i = endDaysAgo; i <= startDaysAgo; i++) {
      dates.add(getDateStrOffset(i));
    }
    return data.meals
      .filter((m) => dates.has(m.date))
      .reduce((acc, m) => acc + (m.calories || 0), 0);
  };

  const calorieChartData =
    period === 'Diário'
      ? [
          { label: 'Consum.', value: caloriesConsumed },
          { label: 'Gastas', value: caloriesBurned },
          { label: 'Meta', value: data.profile.dailyCalorieGoal },
        ]
      : period === 'Semanal'
      ? [4, 3, 2, 1, 0].map((offset) => {
          const ds = getDateStrOffset(offset);
          const val = data.meals
            .filter((m) => m.date === ds)
            .reduce((acc, m) => acc + (m.calories || 0), 0);
          return { label: offset === 0 ? 'Hoje' : ds.slice(5), value: val };
        })
      : [
          { label: 'Sem -3', value: sumCaloriesForRange(27, 21) },
          { label: 'Sem -2', value: sumCaloriesForRange(20, 14) },
          { label: 'Sem -1', value: sumCaloriesForRange(13, 7) },
          { label: 'Atual', value: sumCaloriesForRange(6, 0) },
        ];

  const weightChartData = data.weightHistory.slice(-5).map((w) => ({
    label: w.date.slice(5),
    value: w.weightKg,
  }));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.heading}>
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
            <Text style={[styles.statValue, { color: theme.water }]}>
              {todayWater}/{getWaterGoalMl()}
            </Text>
            <Text style={styles.statLabel}>Água (ml)</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.accent }]}>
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
        color={theme.accent}
        unit=""
        styles={styles}
      />

      {weightChartData.length > 0 ? (
        <BarChart
          title="Evolução de Peso (kg)"
          items={weightChartData}
          color={theme.water}
          unit="kg"
          styles={styles}
        />
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Galaxy Fit3 (Health Connect)</Text>
        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{data.watchMetrics?.steps ?? 0}</Text>
            <Text style={styles.statLabel}>Passos</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.water }]}>
              {data.watchMetrics?.heartRateBpm ?? '--'} bpm
            </Text>
            <Text style={styles.statLabel}>Batimentos</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{data.watchMetrics?.activeCalories ?? 0}</Text>
            <Text style={styles.statLabel}>kcal Ativas</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.water }]}>
              {data.watchMetrics?.sleepHours !== null && data.watchMetrics?.sleepHours !== undefined
                ? `${data.watchMetrics.sleepHours}h`
                : '--'}
            </Text>
            <Text style={styles.statLabel}>Sono</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.periodBtn, { marginTop: 12, backgroundColor: theme.accent, borderColor: theme.accent }]}
          onPress={syncWatchMetrics}
        >
          <Text style={[styles.periodText, { color: theme.accentText }]}>
            Sincronizar Galaxy Fit3
          </Text>
        </TouchableOpacity>
        {data.watchMetrics?.statusMsg ? (
          <Text style={[styles.statLabel, { marginTop: 8 }]}>
            {data.watchMetrics.statusMsg}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    content: { padding: 16, gap: 14 },
    heading: { fontSize: 24, fontWeight: '800', color: theme.text, letterSpacing: 0.3 },
    periodRow: { flexDirection: 'row', gap: 8 },
    periodBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: theme.card,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    periodBtnActive: { backgroundColor: theme.accent, borderColor: theme.accent },
    periodText: { color: theme.muted, fontWeight: '700', fontSize: 13 },
    periodTextActive: { color: theme.accentText },
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cardTitle: { fontSize: 15, fontWeight: '700', color: theme.text, marginBottom: 12 },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    stat: { alignItems: 'center', width: '47%' },
    statValue: { fontSize: 18, fontWeight: '800', color: theme.accent },
    statLabel: { fontSize: 11, color: theme.muted, marginTop: 4, textAlign: 'center' },
    chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 8 },
    barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
    barValue: { fontSize: 10, color: theme.muted, marginBottom: 4 },
    barTrack: {
      width: '70%',
      height: 85,
      backgroundColor: theme.inputBg,
      borderRadius: 8,
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    barFill: { width: '100%', borderRadius: 8 },
    barLabel: { fontSize: 11, color: theme.text, marginTop: 4 },
  });
}
