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
import {
  Exercise,
  ThemeTokens,
  useHealth,
  WorkoutSession,
  WorkoutTemplate,
} from '@/context/HealthContext';

const DAYS = ['Todos', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

export default function WorkoutsScreen() {
  const {
    data,
    theme,
    addWorkoutTemplate,
    updateWorkoutTemplate,
    deleteWorkoutTemplate,
    addWorkoutSessionFromTemplate,
    addWorkoutSession,
    updateWorkoutSession,
    deleteWorkoutSession,
    addExercise,
    updateExercise,
    deleteExercise,
    toggleExercise,
  } = useHealth();

  const [selectedDay, setSelectedDay] = useState('Todos');

  // New/Edit Session modal
  const [sessionModal, setSessionModal] = useState(false);
  const [editingSession, setEditingSession] = useState<WorkoutSession | null>(null);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDay, setSessionDay] = useState('Segunda');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    data.workoutTemplates[0]?.id ?? ''
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Templates manager modal
  const [tplManagerOpen, setTplManagerOpen] = useState(false);
  const [tplScreen, setTplScreen] = useState<'list' | 'template' | 'exercise'>('list');
  const [editingTpl, setEditingTpl] = useState<WorkoutTemplate | null>(null);
  const [tplName, setTplName] = useState('');
  const [tplExName, setTplExName] = useState('');
  const [tplExSets, setTplExSets] = useState('4');
  const [tplExReps, setTplExReps] = useState('10-12');
  const [tplExWeight, setTplExWeight] = useState('40');
  const [tplExercises, setTplExercises] = useState<Omit<Exercise, 'id' | 'completed'>[]>([]);
  const [editingTplExIdx, setEditingTplExIdx] = useState<number | null>(null);

  // Exercise modal state
  const [exModal, setExModal] = useState(false);
  const [targetSessionId, setTargetSessionId] = useState<string | null>(null);
  const [editingEx, setEditingEx] = useState<Exercise | null>(null);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('4');
  const [exReps, setExReps] = useState('10-12');
  const [exWeight, setExWeight] = useState('20');
  const [exCalories, setExCalories] = useState('100');

  const filtered =
    selectedDay === 'Todos'
      ? data.workouts
      : data.workouts.filter((w) => w.dayOfWeek === selectedDay);

  const openNewSession = () => {
    setEditingSession(null);
    setSessionTitle('');
    setSessionDay(selectedDay === 'Todos' ? 'Segunda' : selectedDay);
    setSelectedTemplateId(data.workoutTemplates[0]?.id ?? '');
    setDropdownOpen(false);
    setSessionModal(true);
  };

  const openEditSession = (s: WorkoutSession) => {
    setEditingSession(s);
    setSessionTitle(s.title);
    setSessionDay(s.dayOfWeek);
    setSessionModal(true);
  };

  const saveSession = () => {
    if (editingSession) {
      if (!sessionTitle.trim()) return;
      updateWorkoutSession(editingSession.id, sessionDay, sessionTitle.trim());
    } else if (selectedTemplateId) {
      addWorkoutSessionFromTemplate(sessionDay, selectedTemplateId);
    } else if (sessionTitle.trim()) {
      addWorkoutSession(sessionDay, sessionTitle.trim());
    }
    setSessionModal(false);
  };

  const startNewTemplate = () => {
    setEditingTpl(null);
    setTplName('');
    setTplExercises([]);
    setEditingTplExIdx(null);
    setTplExName('');
    setTplScreen('template');
  };

  const startEditTemplate = (tpl: WorkoutTemplate) => {
    setEditingTpl(tpl);
    setTplName(tpl.name);
    setTplExercises([...tpl.exercises]);
    setEditingTplExIdx(null);
    setTplExName('');
    setTplScreen('template');
  };

  const addExToTemplate = () => {
    if (!tplExName.trim()) return;
    const item = {
      name: tplExName.trim(),
      sets: Number(tplExSets) || 3,
      reps: tplExReps.trim() || '10-12',
      weightKg: Number(tplExWeight) || 0,
      estimatedCalories: 100,
    };
    if (editingTplExIdx !== null) {
      setTplExercises((prev) => prev.map((e, i) => (i === editingTplExIdx ? item : e)));
      setEditingTplExIdx(null);
    } else {
      setTplExercises((prev) => [...prev, item]);
    }
    setTplExName('');
    setTplScreen('template');
  };

  const openNewTplExercise = () => {
    setEditingTplExIdx(null);
    setTplExName('');
    setTplExSets('4');
    setTplExReps('10-12');
    setTplExWeight('40');
    setTplScreen('exercise');
  };

  const editTplExercise = (idx: number) => {
    const ex = tplExercises[idx];
    setEditingTplExIdx(idx);
    setTplExName(ex.name);
    setTplExSets(String(ex.sets));
    setTplExReps(ex.reps);
    setTplExWeight(String(ex.weightKg));
    setTplScreen('exercise');
  };

  const deleteTplExercise = (idx: number) => {
    setTplExercises((prev) => prev.filter((_, i) => i !== idx));
    if (editingTplExIdx === idx) {
      setEditingTplExIdx(null);
      setTplExName('');
    }
  };

  const saveTemplate = () => {
    if (!tplName.trim()) return;
    if (editingTpl) {
      updateWorkoutTemplate({
        id: editingTpl.id,
        name: tplName.trim(),
        exercises: tplExercises,
      });
    } else {
      addWorkoutTemplate({ name: tplName.trim(), exercises: tplExercises });
    }
    setTplScreen('list');
  };

  const openNewExercise = (sessionId: string) => {
    setTargetSessionId(sessionId);
    setEditingEx(null);
    setExName('');
    setExSets('4');
    setExReps('10-12');
    setExWeight('20');
    setExCalories('100');
    setExModal(true);
  };

  const openEditExercise = (sessionId: string, ex: Exercise) => {
    setTargetSessionId(sessionId);
    setEditingEx(ex);
    setExName(ex.name);
    setExSets(String(ex.sets));
    setExReps(ex.reps);
    setExWeight(String(ex.weightKg));
    setExCalories(String(ex.estimatedCalories));
    setExModal(true);
  };

  const saveExercise = () => {
    if (!targetSessionId || !exName.trim()) return;
    const payload = {
      name: exName.trim(),
      sets: Number(exSets) || 3,
      reps: exReps.trim() || '10-12',
      weightKg: Number(exWeight) || 0,
      estimatedCalories: Number(exCalories) || 0,
    };
    if (editingEx) {
      updateExercise(targetSessionId, { ...editingEx, ...payload });
    } else {
      addExercise(targetSessionId, payload);
    }
    setExModal(false);
  };

  const selectedTplName =
    data.workoutTemplates.find((t) => t.id === selectedTemplateId)?.name ??
    'Selecione um tipo de treino';

  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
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

        <View style={styles.topActions}>
          <TouchableOpacity style={styles.addSessionBtn} onPress={openNewSession}>
            <Ionicons name="add-circle" size={18} color={theme.accentText} />
            <Text style={styles.addSessionText}>Novo Treino no Dia</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tplBtn}
            onPress={() => {
              setTplScreen('list');
              setTplManagerOpen(true);
            }}
          >
            <Ionicons name="settings-outline" size={18} color={theme.text} />
            <Text style={styles.tplBtnText}>Tipos de Treino</Text>
          </TouchableOpacity>
        </View>

        {filtered.map((session) => (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.sessionHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sessionDay}>{session.dayOfWeek}</Text>
                <Text style={styles.sessionTitle}>{session.title}</Text>
              </View>
              <View style={styles.iconRow}>
                <TouchableOpacity onPress={() => openEditSession(session)}>
                  <Ionicons name="pencil" size={18} color="#94a3b8" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteWorkoutSession(session.id)}>
                  <Ionicons name="trash" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>

            {session.exercises.map((ex) => (
              <View key={ex.id} style={[styles.exRow, ex.completed && styles.exRowDone]}>
                <TouchableOpacity
                  style={styles.exCheck}
                  onPress={() => toggleExercise(session.id, ex.id)}
                >
                  <Ionicons
                    name={ex.completed ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={ex.completed ? theme.accent : theme.muted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.exMeta}>
                      {ex.sets} séries x {ex.reps} • {ex.weightKg} kg • {ex.estimatedCalories} kcal
                    </Text>
                  </View>
                </TouchableOpacity>
                <View style={styles.iconRow}>
                  <TouchableOpacity onPress={() => openEditExercise(session.id, ex)}>
                    <Ionicons name="pencil" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteExercise(session.id, ex.id)}>
                    <Ionicons name="trash" size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={styles.addExBtn}
              onPress={() => openNewExercise(session.id)}
            >
              <Ionicons name="add" size={18} color={theme.accent} />
              <Text style={styles.addExText}>Adicionar Exercício</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {/* Modal Novo/Editar Treino do Dia */}
      <Modal visible={sessionModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingSession ? 'Editar Treino' : 'Adicionar Treino ao Dia'}
            </Text>
            {editingSession ? (
              <TextInput
                style={styles.input}
                placeholder="Nome do treino"
                placeholderTextColor="#64748b"
                value={sessionTitle}
                onChangeText={setSessionTitle}
              />
            ) : (
              <View>
                <TouchableOpacity
                  style={styles.dropdownBtn}
                  onPress={() => setDropdownOpen(!dropdownOpen)}
                >
                  <Text style={{ color: theme.text }}>{selectedTplName}</Text>
                  <Ionicons
                    name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={theme.muted}
                  />
                </TouchableOpacity>
                {dropdownOpen ? (
                  <View style={styles.dropdownList}>
                    {data.workoutTemplates.map((tpl) => (
                      <TouchableOpacity
                        key={tpl.id}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setSelectedTemplateId(tpl.id);
                          setDropdownOpen(false);
                        }}
                      >
                        <Text style={{ color: theme.text, fontWeight: '600' }}>
                          {tpl.name} ({tpl.exercises.length} exerc.)
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            )}
            <TextInput
              style={styles.input}
              placeholder="Dia da semana (ex: Segunda)"
              placeholderTextColor="#64748b"
              value={sessionDay}
              onChangeText={setSessionDay}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setSessionModal(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveSession}>
                <Text style={styles.saveText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Gerenciar Tipos de Treino (Navegação por Telas) */}
      <Modal
        visible={tplManagerOpen}
        animationType="slide"
        onRequestClose={() => {
          if (tplScreen === 'exercise') setTplScreen('template');
          else if (tplScreen === 'template') setTplScreen('list');
          else setTplManagerOpen(false);
        }}
      >
        <View style={styles.fullModal}>
          <View style={styles.fullModalHeader}>
            {tplScreen !== 'list' ? (
              <TouchableOpacity
                onPress={() =>
                  setTplScreen(tplScreen === 'exercise' ? 'template' : 'list')
                }
              >
                <Ionicons name="arrow-back" size={24} color={theme.text} />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 24 }} />
            )}
            <Text style={styles.modalTitle}>
              {tplScreen === 'list'
                ? 'Tipos de Treino'
                : tplScreen === 'template'
                ? editingTpl
                  ? editingTpl.name
                  : 'Novo Tipo de Treino'
                : editingTplExIdx !== null
                ? 'Editar Exercício'
                : 'Novo Exercício'}
            </Text>
            <TouchableOpacity onPress={() => setTplManagerOpen(false)}>
              <Ionicons name="close" size={26} color={theme.text} />
            </TouchableOpacity>
          </View>

          {tplScreen === 'list' ? (
            <ScrollView contentContainerStyle={styles.content}>
              <TouchableOpacity style={styles.addSessionBtn} onPress={startNewTemplate}>
                <Ionicons name="add-circle" size={18} color={theme.accentText} />
                <Text style={styles.addSessionText}>Novo Tipo de Treino</Text>
              </TouchableOpacity>
              {data.workoutTemplates.map((tpl) => (
                <TouchableOpacity
                  key={tpl.id}
                  style={styles.tplItem}
                  onPress={() => startEditTemplate(tpl)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exName}>{tpl.name}</Text>
                    <Text style={styles.exMeta}>{tpl.exercises.length} exercícios</Text>
                  </View>
                  <View style={styles.iconRow}>
                    <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
                    <TouchableOpacity onPress={() => deleteWorkoutTemplate(tpl.id)}>
                      <Ionicons name="trash" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : tplScreen === 'template' ? (
            <ScrollView contentContainerStyle={styles.content}>
              <TextInput
                style={styles.input}
                placeholder="Nome do tipo (ex: Costas)"
                placeholderTextColor="#64748b"
                value={tplName}
                onChangeText={setTplName}
              />
              <TouchableOpacity style={styles.addExBtn} onPress={openNewTplExercise}>
                <Ionicons name="add" size={18} color={theme.accent} />
                <Text style={styles.addExText}>Adicionar Exercício</Text>
              </TouchableOpacity>
              {tplExercises.map((e, i) => (
                <TouchableOpacity
                  key={`${e.name}-${i}`}
                  style={styles.exRow}
                  onPress={() => editTplExercise(i)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.exName}>{e.name}</Text>
                    <Text style={styles.exMeta}>
                      {e.sets} séries x {e.reps} • {e.weightKg} kg
                    </Text>
                  </View>
                  <View style={styles.iconRow}>
                    <Ionicons name="pencil" size={16} color="#94a3b8" />
                    <TouchableOpacity onPress={() => deleteTplExercise(i)}>
                      <Ionicons name="trash" size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.saveBtn} onPress={saveTemplate}>
                <Text style={[styles.saveText, { textAlign: 'center' }]}>
                  Salvar Tipo de Treino
                </Text>
              </TouchableOpacity>
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={styles.content}>
              <Text style={styles.fieldLabel}>Nome do Exercício</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Puxada Frontal"
                placeholderTextColor="#64748b"
                value={tplExName}
                onChangeText={setTplExName}
              />
              <View style={styles.row}>
                <View style={styles.half}>
                  <Text style={styles.fieldLabel}>Séries</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="4"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={tplExSets}
                    onChangeText={setTplExSets}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.fieldLabel}>Repetições</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="10-12"
                    placeholderTextColor="#64748b"
                    value={tplExReps}
                    onChangeText={setTplExReps}
                  />
                </View>
                <View style={styles.half}>
                  <Text style={styles.fieldLabel}>Peso (kg)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="40"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={tplExWeight}
                    onChangeText={setTplExWeight}
                  />
                </View>
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={addExToTemplate}>
                <Text style={[styles.saveText, { textAlign: 'center' }]}>
                  Confirmar Exercício
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </Modal>

      {/* Modal Editar/Novo Exercício do Dia */}
      <Modal visible={exModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingEx ? 'Editar Exercício' : 'Novo Exercício'}
            </Text>
            <Text style={styles.fieldLabel}>Nome do Exercício</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do exercício"
              placeholderTextColor="#64748b"
              value={exName}
              onChangeText={setExName}
            />
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Séries</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Séries"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={exSets}
                  onChangeText={setExSets}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Repetições</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Reps (ex: 10-12)"
                  placeholderTextColor="#64748b"
                  value={exReps}
                  onChangeText={setExReps}
                />
              </View>
            </View>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Peso (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Peso (kg)"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={exWeight}
                  onChangeText={setExWeight}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.fieldLabel}>Calorias (kcal)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Calorias (kcal)"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={exCalories}
                  onChangeText={setExCalories}
                />
              </View>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setExModal(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveExercise}>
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
    daysRow: { flexDirection: 'row', marginBottom: 4 },
    dayChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.card,
      marginRight: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dayChipActive: { backgroundColor: theme.accent, borderColor: theme.accent },
    dayText: { color: theme.muted, fontWeight: '600' },
    dayTextActive: { color: theme.accentText },
    topActions: { flexDirection: 'row', gap: 8 },
    addSessionBtn: {
      flex: 1,
      flexDirection: 'row',
      backgroundColor: theme.accent,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    addSessionText: { color: theme.accentText, fontWeight: '700', fontSize: 13 },
    tplBtn: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: theme.border,
    },
    tplBtnText: { color: theme.text, fontWeight: '600', fontSize: 13 },
    sessionCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    sessionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sessionDay: { fontSize: 12, color: theme.accent, fontWeight: '700' },
    sessionTitle: { fontSize: 17, color: theme.text, fontWeight: '700' },
    iconRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    exRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.inputBg,
      borderRadius: 8,
      padding: 10,
      gap: 8,
    },
    exRowDone: { borderColor: theme.accent, borderWidth: 1 },
    exCheck: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    exName: { fontSize: 14, fontWeight: '600', color: theme.text },
    exMeta: { fontSize: 12, color: theme.muted },
    addExBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      gap: 4,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    addExText: { color: theme.accent, fontWeight: '600', fontSize: 13 },
    modalBg: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'center', padding: 20 },
    fullModal: { flex: 1, backgroundColor: theme.bg },
    fullModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      backgroundColor: theme.card,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    modalCard: {
      backgroundColor: theme.card,
      borderRadius: 14,
      padding: 18,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    modalTitle: { fontSize: 18, fontWeight: '700', color: theme.text },
    fieldLabel: { fontSize: 12, color: theme.muted, marginBottom: 4, fontWeight: '600' },
    input: { backgroundColor: theme.inputBg, color: theme.text, borderRadius: 8, padding: 10 },
    row: { flexDirection: 'row', gap: 8 },
    half: { flex: 1 },
    dropdownBtn: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.inputBg,
      borderRadius: 8,
      padding: 12,
    },
    dropdownList: {
      backgroundColor: theme.inputBg,
      borderRadius: 8,
      marginTop: 4,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: theme.border },
    tplItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.card,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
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
