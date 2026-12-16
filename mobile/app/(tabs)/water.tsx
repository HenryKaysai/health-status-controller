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
  const { data, theme, addWater, deleteWater, getWaterGoalMl, todayStr } = useHealth();
  const today = todayStr();
  const waterGoal = getWaterGoalMl();
  const todayLogs = data.waterLogs.filter((w) => w.date === today);
  const totalMl = todayLogs.reduce((acc, w) => acc + w.amountMl, 0);
  const progress = Math.min(100, Math.round((totalMl / waterGoal) * 100));

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>
          Hidratação de Hoje
        </Text>
        <Text style={[styles.value, { color: theme.water }]}>
          {totalMl} / {waterGoal} ml ({progress}%)
        </Text>
        <Text style={[styles.subtitle, { color: theme.muted }]}>
          Calculado com base no seu peso ({data.profile.weightKg}kg) e massa muscular ({data.profile.muscleMassKg}kg)
        </Text>
        <View style={[styles.progressBg, { backgroundColor: theme.inputBg }]}>
          <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.water }]} />
        </View>
      </View>

      <View style={styles.buttonsRow}>
        {AMOUNTS.map((ml) => (
          <TouchableOpacity
            key={ml}
            style={[styles.waterButton, { backgroundColor: theme.waterBtn }]}
            onPress={() => addWater(ml)}
          >
            <Text style={styles.waterButtonText}>+{ml} ml</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.title, { color: theme.text }]}>Histórico de Hoje</Text>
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
