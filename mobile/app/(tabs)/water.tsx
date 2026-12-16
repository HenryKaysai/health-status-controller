import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHealth } from '@/context/HealthContext';

const AMOUNTS = [200, 350, 500];

export default function WaterScreen() {
  const { data, themeMode, addWater, deleteWater, getWaterGoalMl, todayStr } = useHealth();
  const isDark = themeMode === 'dark';
  const today = todayStr();
  const waterGoal = getWaterGoalMl();
  const todayLogs = data.waterLogs.filter((w) => w.date === today);
  const totalMl = todayLogs.reduce((acc, w) => acc + w.amountMl, 0);
  const progress = Math.min(100, Math.round((totalMl / waterGoal) * 100));

  return (
    <ScrollView
      style={[styles.container, !isDark && { backgroundColor: '#f1f5f9' }]}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.card,
          !isDark && { backgroundColor: '#ffffff', borderColor: '#cbd5e1' },
        ]}
      >
        <Text style={[styles.title, !isDark && { color: '#0f172a' }]}>
          Hidratação de Hoje
        </Text>
        <Text style={styles.value}>
          {totalMl} / {waterGoal} ml ({progress}%)
        </Text>
        <Text style={styles.subtitle}>
          Calculado com base no seu peso ({data.profile.weightKg}kg) e massa muscular ({data.profile.muscleMassKg}kg)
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
            <View key={log.id} style={styles.logRow}>
              <Text style={styles.logItem}>
                {log.time} — {log.amountMl} ml
              </Text>
              <TouchableOpacity onPress={() => deleteWater(log.id)}>
                <Ionicons name="trash" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050507' },
  content: { padding: 16, gap: 16 },
  card: {
    backgroundColor: '#0d1117',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#161b22',
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: '600', color: '#cbd5e1' },
  value: { fontSize: 22, fontWeight: '700', color: '#00d4ff' },
  subtitle: { fontSize: 12, color: '#64748b' },
  progressBg: {
    height: 12,
    backgroundColor: '#161b22',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: { height: '100%', backgroundColor: '#00d4ff' },
  buttonsRow: { flexDirection: 'row', gap: 10 },
  waterButton: {
    flex: 1,
    backgroundColor: '#0099ff',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  waterButtonText: { color: '#f8fafc', fontWeight: '700', fontSize: 15 },
  empty: { color: '#64748b', fontSize: 13 },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  logItem: { color: '#94a3b8', fontSize: 14 },
});
