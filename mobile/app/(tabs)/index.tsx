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

export default function DashboardScreen() {
  const { data, syncUrl, setSyncUrl, syncWithServer, todayStr } = useHealth();
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const today = todayStr();
  const todayMeals = data.meals.filter((m) => m.date === today);
  const caloriesConsumed = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
  const caloriesBurned = data.workouts
    .filter((w) => w.completed)
    .reduce((acc, w) => acc + (w.estimatedCalories || 0), 0);
  const netCalories = caloriesConsumed - caloriesBurned;
  const remainingCalories = data.goals.dailyCalorieGoal - netCalories;

  const todayWater = data.waterLogs
    .filter((w) => w.date === today)
    .reduce((acc, w) => acc + w.amountMl, 0);
  const completedWorkouts = data.workouts.filter((w) => w.completed).length;

  const handleSync = async () => {
    setSyncStatus('Sincronizando...');
    await syncWithServer();
    setSyncStatus('Sincronizado com o servidor local!');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Resumo de Hoje</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Calorias</Text>
        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{caloriesConsumed}</Text>
            <Text style={styles.statLabel}>Consumidas</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#10b981' }]}>
              -{caloriesBurned}
            </Text>
            <Text style={styles.statLabel}>Gastas (Treino)</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{remainingCalories}</Text>
            <Text style={styles.statLabel}>Restantes (Meta {data.goals.dailyCalorieGoal})</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Treinos & Hidratação</Text>
        <View style={styles.row}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {completedWorkouts}/{data.workouts.length}
            </Text>
            <Text style={styles.statLabel}>Treinos Concluídos</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#38bdf8' }]}>
              {todayWater} ml
            </Text>
            <Text style={styles.statLabel}>Meta: {data.goals.dailyWaterGoalMl} ml</Text>
          </View>
        </View>
      </View>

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
  content: { padding: 16, gap: 16 },
  heading: { fontSize: 24, fontWeight: '700', color: '#f8fafc', marginBottom: 4 },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#cbd5e1', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 20, fontWeight: '700', color: '#f8fafc' },
  statLabel: { fontSize: 12, color: '#94a3b8', marginTop: 4, textAlign: 'center' },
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
