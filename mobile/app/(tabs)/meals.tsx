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

export default function MealsScreen() {
  const { data, addMeal, todayStr } = useHealth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const today = todayStr();
  const todayMeals = data.meals.filter((m) => m.date === today);
  const totalCalories = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);

  const handleAdd = () => {
    if (!name.trim()) return;
    addMeal(name.trim(), description.trim());
    setName('');
    setDescription('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Calorias de Hoje</Text>
        <Text style={styles.summaryValue}>
          {totalCalories} / {data.goals.dailyCalorieGoal} kcal
        </Text>
        <Text style={styles.summaryHint}>
          Insira suas refeições abaixo. O Claude Duet calcula as calorias via MCP.
        </Text>
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>Nova Refeição</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Almoço"
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={[styles.input, { minHeight: 60 }]}
          placeholder="O que você comeu? (ex: 150g frango grelhado, arroz, salada)"
          placeholderTextColor="#64748b"
          multiline
          value={description}
          onChangeText={setDescription}
        />
        <TouchableOpacity style={styles.button} onPress={handleAdd}>
          <Text style={styles.buttonText}>Registrar Refeição</Text>
        </TouchableOpacity>
      </View>

      {todayMeals.map((m) => (
        <View key={m.id} style={styles.mealCard}>
          <View style={styles.mealHeader}>
            <Text style={styles.mealName}>
              {m.name} ({m.time})
            </Text>
            <Text style={styles.mealCalories}>
              {m.calories !== null ? `${m.calories} kcal` : 'Aguardando Duet'}
            </Text>
          </View>
          {m.description ? <Text style={styles.mealDesc}>{m.description}</Text> : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { padding: 16, gap: 12 },
  summaryCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  summaryTitle: { fontSize: 14, color: '#94a3b8' },
  summaryValue: { fontSize: 22, fontWeight: '700', color: '#f8fafc', marginVertical: 4 },
  summaryHint: { fontSize: 12, color: '#64748b' },
  formCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 10,
  },
  formTitle: { fontSize: 16, fontWeight: '600', color: '#cbd5e1' },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderRadius: 8,
    padding: 10,
  },
  button: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#020617', fontWeight: '700' },
  mealCard: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    gap: 4,
  },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  mealName: { fontSize: 15, fontWeight: '700', color: '#f8fafc' },
  mealCalories: { fontSize: 14, fontWeight: '600', color: '#10b981' },
  mealDesc: { fontSize: 13, color: '#94a3b8' },
});
