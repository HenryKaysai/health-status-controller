import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useHealth } from '@/context/HealthContext';

const AMOUNTS = [200, 350, 500];

export default function WaterScreen() {
  const { data, addWater, todayStr } = useHealth();
  const today = todayStr();
  const todayLogs = data.waterLogs.filter((w) => w.date === today);
  const totalMl = todayLogs.reduce((acc, w) => acc + w.amountMl, 0);
  const progress = Math.min(100, Math.round((totalMl / data.goals.dailyWaterGoalMl) * 100));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>Hidratação de Hoje</Text>
        <Text style={styles.value}>
          {totalMl} / {data.goals.dailyWaterGoalMl} ml ({progress}%)
        </Text>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <View style={styles.buttonsRow}>
        {AMOUNTS.map((ml) => (
          <TouchableOpacity
            key={ml}
            style={styles.waterButton}
            onPress={() => addWater(ml)}
          >
            <Text style={styles.waterButtonText}>+{ml} ml</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Histórico de Hoje</Text>
        {todayLogs.length === 0 ? (
          <Text style={styles.empty}>Nenhum registro ainda hoje.</Text>
        ) : (
          todayLogs.map((log) => (
            <Text key={log.id} style={styles.logItem}>
              {log.time} — {log.amountMl} ml
            </Text>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { padding: 16, gap: 16 },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: '600', color: '#cbd5e1' },
  value: { fontSize: 22, fontWeight: '700', color: '#38bdf8' },
  progressBg: {
    height: 12,
    backgroundColor: '#1e293b',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#38bdf8' },
  buttonsRow: { flexDirection: 'row', gap: 10 },
  waterButton: {
    flex: 1,
    backgroundColor: '#0284c7',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  waterButtonText: { color: '#f8fafc', fontWeight: '700', fontSize: 15 },
  empty: { color: '#64748b', fontSize: 13 },
  logItem: { color: '#94a3b8', fontSize: 14 },
});
