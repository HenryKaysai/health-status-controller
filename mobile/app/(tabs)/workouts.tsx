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

const DAYS = ['Todos', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export default function WorkoutsScreen() {
  const { data, toggleWorkout, addWorkout } = useHealth();
  const [selectedDay, setSelectedDay] = useState('Todos');
  const [name, setName] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('Segunda');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('10-12');

  const filtered =
    selectedDay === 'Todos'
      ? data.workouts
      : data.workouts.filter((w) => w.dayOfWeek === selectedDay);

  const handleAdd = () => {
    if (!name.trim()) return;
    addWorkout({
      dayOfWeek,
      name: name.trim(),
      sets: Number(sets) || 3,
      reps: reps.trim() || '10-12',
      estimatedCalories: 0,
    });
    setName('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysRow}>
        {DAYS.map((day) => (
          <TouchableOpacity
            key={day}
            style={[styles.dayChip, selectedDay === day && styles.dayChipActive]}
            onPress={() => setSelectedDay(day)}
          >
            <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>
              {day}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.map((w) => (
        <TouchableOpacity
          key={w.id}
          style={[styles.workoutCard, w.completed && styles.workoutCompleted]}
          onPress={() => toggleWorkout(w.id)}
        >
          <View style={styles.workoutInfo}>
            <Text style={styles.workoutName}>
              {w.completed ? '✓ ' : '○ '}
              {w.name}
            </Text>
            <Text style={styles.workoutMeta}>
              {w.dayOfWeek} • {w.sets} séries x {w.reps} reps • {w.estimatedCalories} kcal
            </Text>
          </View>
        </TouchableOpacity>
      ))}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Adicionar Treino</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome do exercício (ex: Remada Curvada)"
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
        />
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.half]}
            placeholder="Dia (ex: Segunda)"
            placeholderTextColor="#64748b"
            value={dayOfWeek}
            onChangeText={setDayOfWeek}
          />
          <TextInput
            style={[styles.input, styles.quarter]}
            placeholder="Séries"
            placeholderTextColor="#64748b"
            keyboardType="numeric"
            value={sets}
            onChangeText={setSets}
          />
          <TextInput
            style={[styles.input, styles.quarter]}
            placeholder="Reps"
            placeholderTextColor="#64748b"
            value={reps}
            onChangeText={setReps}
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleAdd}>
          <Text style={styles.buttonText}>Salvar Treino</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { padding: 16, gap: 12 },
  daysRow: { flexDirection: 'row', marginBottom: 4 },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#0f172a',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  dayChipActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  dayText: { color: '#94a3b8', fontWeight: '600' },
  dayTextActive: { color: '#020617' },
  workoutCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  workoutCompleted: { borderColor: '#10b981', backgroundColor: '#064e3b33' },
  workoutInfo: { gap: 4 },
  workoutName: { fontSize: 16, fontWeight: '700', color: '#f8fafc' },
  workoutMeta: { fontSize: 13, color: '#94a3b8' },
  formCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginTop: 8,
    gap: 10,
  },
  formTitle: { fontSize: 16, fontWeight: '600', color: '#cbd5e1' },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderRadius: 8,
    padding: 10,
  },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 2 },
  quarter: { flex: 1 },
  button: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#020617', fontWeight: '700' },
});
