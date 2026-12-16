import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Meal, ThemeTokens, useHealth } from '@/context/HealthContext';

export default function MealsScreen() {
  const { data, theme, addMeal, updateMeal, deleteMeal, todayStr } = useHealth();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Meal | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const today = todayStr();
  const todayMeals = data.meals.filter((m) => m.date === today);
  const totalCalories = todayMeals.reduce((acc, m) => acc + (m.calories || 0), 0);
  const totalProtein = todayMeals.reduce((acc, m) => acc + (m.proteinG || 0), 0);
  const totalCarbs = todayMeals.reduce((acc, m) => acc + (m.carbsG || 0), 0);
  const totalFat = todayMeals.reduce((acc, m) => acc + (m.fatG || 0), 0);

  const openNew = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setModalOpen(true);
  };

  const openEdit = (m: Meal) => {
    setEditing(m);
    setName(m.name);
    setDescription(m.description);
    setCalories(m.calories !== null ? String(m.calories) : '');
    setProtein(m.proteinG !== null ? String(m.proteinG) : '');
    setCarbs(m.carbsG !== null ? String(m.carbsG) : '');
    setFat(m.fatG !== null ? String(m.fatG) : '');
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      description: description.trim(),
      calories: calories.trim() ? Number(calories) : null,
      proteinG: protein.trim() ? Number(protein) : null,
      carbsG: carbs.trim() ? Number(carbs) : null,
      fatG: fat.trim() ? Number(fat) : null,
    };
    if (editing) {
      updateMeal({ ...editing, ...payload });
    } else {
      addMeal(payload);
    }
    setModalOpen(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.summaryTitle, { color: theme.muted }]}>Consumo de Hoje</Text>
          <Text style={[styles.summaryValue, { color: theme.text }]}>
            {totalCalories} / {data.profile.dailyCalorieGoal} kcal
          </Text>
          <View style={styles.macrosRow}>
            <View style={styles.macroBox}>
              <Text style={[styles.macroVal, { color: theme.accent }]}>{totalProtein}g</Text>
              <Text style={[styles.macroLbl, { color: theme.muted }]}>Proteína</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={[styles.macroVal, { color: theme.accent }]}>{totalCarbs}g</Text>
              <Text style={[styles.macroLbl, { color: theme.muted }]}>Carbo</Text>
            </View>
            <View style={styles.macroBox}>
              <Text style={[styles.macroVal, { color: theme.accent }]}>{totalFat}g</Text>
              <Text style={[styles.macroLbl, { color: theme.muted }]}>Gordura</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.accent }]}
          onPress={openNew}
        >
          <Ionicons name="add-circle" size={20} color={theme.accentText} />
          <Text style={[styles.addBtnText, { color: theme.accentText }]}>Nova Refeição</Text>
        </TouchableOpacity>

        {todayMeals.map((m) => (
          <View key={m.id} style={styles.mealCard}>
            <View style={styles.mealHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.mealName}>
                  {m.name} ({m.time})
                </Text>
                <Text style={styles.mealCalories}>
                  {m.calories !== null ? `${m.calories} kcal` : 'Aguardando Duet'}
                </Text>
              </View>
              <View style={styles.iconRow}>
                <TouchableOpacity onPress={() => openEdit(m)}>
                  <Ionicons name="pencil" size={18} color="#94a3b8" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteMeal(m.id)}>
                  <Ionicons name="trash" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
            {m.description ? <Text style={styles.mealDesc}>{m.description}</Text> : null}
            <Text style={styles.mealMacros}>
              P: {m.proteinG ?? '-'}g • C: {m.carbsG ?? '-'}g • G: {m.fatG ?? '-'}g
            </Text>
          </View>
        ))}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editing ? 'Editar Refeição' : 'Nova Refeição'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Nome (ex: Almoço)"
              placeholderTextColor="#64748b"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={[styles.input, { minHeight: 56 }]}
              placeholder="Descrição (ex: 150g frango, 200g arroz)"
              placeholderTextColor="#64748b"
              multiline
              value={description}
              onChangeText={setDescription}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function makeStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    content: { padding: 16, gap: 12 },
    summaryCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    summaryTitle: { fontSize: 13, color: theme.muted },
    summaryValue: { fontSize: 22, fontWeight: '700', color: theme.text, marginVertical: 4 },
    macrosRow: { flexDirection: 'row', marginTop: 10 },
    macroBox: { flex: 1, alignItems: 'center' },
    macroVal: { fontSize: 16, fontWeight: '700', color: theme.accent },
    macroLbl: { fontSize: 12, color: theme.muted },
    addBtn: {
      flexDirection: 'row',
      backgroundColor: theme.accent,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    addBtnText: { color: theme.accentText, fontWeight: '700', fontSize: 15 },
    mealCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 6,
    },
    mealHeader: { flexDirection: 'row', alignItems: 'center' },
    mealName: { fontSize: 15, fontWeight: '700', color: theme.text },
    mealCalories: { fontSize: 13, fontWeight: '600', color: theme.accent },
    iconRow: { flexDirection: 'row', gap: 12 },
    mealDesc: { fontSize: 13, color: theme.muted },
    mealMacros: { fontSize: 12, color: theme.muted },
    modalBg: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'center', padding: 20 },
    modalCard: {
      backgroundColor: theme.card,
      borderRadius: 14,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: theme.text },
    input: { backgroundColor: theme.inputBg, color: theme.text, borderRadius: 8, padding: 10 },
    row: { flexDirection: 'row', gap: 8 },
    half: { flex: 1 },
    modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
    cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
    cancelText: { color: theme.muted, fontWeight: '600' },
    saveBtn: {
      backgroundColor: theme.accent,
      paddingVertical: 10,
      paddingHorizontal: 18,
      borderRadius: 8,
    },
    saveText: { color: theme.accentText, fontWeight: '700' },
  });
}
