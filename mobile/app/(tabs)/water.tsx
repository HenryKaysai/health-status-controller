import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeTokens, useHealth } from '@/context/HealthContext';

const AMOUNTS = [200, 350, 500];

export default function WaterScreen() {
  const { data, theme, addWater, deleteWater, getWaterGoalMl, todayStr } = useHealth();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const today = todayStr();
  const waterGoal = getWaterGoalMl();
  const todayLogs = data.waterLogs.filter((w) => w.date === today);
  const totalMl = todayLogs.reduce((acc, w) => acc + w.amountMl, 0);
  const progress = Math.min(100, Math.round((totalMl / waterGoal) * 100));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title}>Hidratação de Hoje</Text>
        <Text style={styles.value}>
          {totalMl} / {waterGoal} ml ({progress}%)
        </Text>
        <Text style={styles.subtitle}>
          Calculado com base no seu peso ({data.profile.weightKg}kg) e massa muscular (
          {data.profile.muscleMassKg}kg)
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

function makeStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    content: { padding: 16, gap: 16 },
    card: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 8,
    },
    title: { fontSize: 16, fontWeight: '600', color: theme.text },
    value: { fontSize: 22, fontWeight: '700', color: theme.water },
    subtitle: { fontSize: 12, color: theme.muted },
    progressBg: {
      height: 12,
      backgroundColor: theme.inputBg,
      borderRadius: 6,
      overflow: 'hidden',
      marginTop: 4,
    },
    progressFill: { height: '100%', backgroundColor: theme.water },
    buttonsRow: { flexDirection: 'row', gap: 10 },
    waterButton: {
      flex: 1,
      backgroundColor: theme.waterBtn,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
    },
    waterButtonText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
    empty: { color: theme.muted, fontSize: 13 },
    logRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 4,
    },
    logItem: { color: theme.text, fontSize: 14 },
  });
}
