import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemeTokens, useHealth } from '@/context/HealthContext';

function getBmiLabel(bmi: number) {
  if (bmi < 18.5) return 'Abaixo do peso';
  if (bmi < 25) return 'Peso normal';
  if (bmi < 30) return 'Sobrepeso';
  return 'Obesidade';
}

export default function ProfileScreen() {
  const {
    data,
    theme,
    themeMode,
    toggleTheme,
    updateProfile,
    getBmi,
    getWaterGoalMl,
    syncUrl,
    setSyncUrl,
    syncToken,
    setSyncToken,
    syncWithServer,
  } = useHealth();
  const [name, setName] = useState(data.profile.name);
  const [weightKg, setWeightKg] = useState(String(data.profile.weightKg));
  const [heightCm, setHeightCm] = useState(String(data.profile.heightCm));
  const [muscleMassKg, setMuscleMassKg] = useState(String(data.profile.muscleMassKg));
  const [calorieGoal, setCalorieGoal] = useState(String(data.profile.dailyCalorieGoal));
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  useEffect(() => {
    setName(data.profile.name);
    setWeightKg(String(data.profile.weightKg));
    setHeightCm(String(data.profile.heightCm));
    setMuscleMassKg(String(data.profile.muscleMassKg));
    setCalorieGoal(String(data.profile.dailyCalorieGoal));
  }, [data.profile]);

  const bmi = getBmi();
  const waterGoal = getWaterGoalMl();

  const handleSave = () => {
    updateProfile({
      name: name.trim() || 'Atleta',
      weightKg: Number(weightKg) || data.profile.weightKg,
      heightCm: Number(heightCm) || data.profile.heightCm,
      muscleMassKg: Number(muscleMassKg) || data.profile.muscleMassKg,
      dailyCalorieGoal: Number(calorieGoal) || data.profile.dailyCalorieGoal,
    });
    setSavedMsg('Perfil atualizado! Metas e IMC recalculados.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleSync = async () => {
    setSyncStatus('Sincronizando...');
    const ok = await syncWithServer();
    setSyncStatus(
      ok
        ? 'Sincronizado com o servidor MCP!'
        : 'Falha ao conectar. Verifique se o servidor está rodando.'
    );
  };

  const cleanSyncUrl = syncUrl.replace(/\/+$/, '');
  const trimmedToken = syncToken.trim();
  const mcpDuetConfig = JSON.stringify(
    {
      mcpServers: {
        'health-status-controller': {
          url: `${cleanSyncUrl}/mcp`,
          ...(trimmedToken
            ? { headers: { Authorization: `Bearer ${trimmedToken}` } }
            : {}),
        },
      },
    },
    null,
    2
  );

  const isDark = themeMode === 'dark';
  const styles = useMemo(() => makeStyles(theme), [theme]);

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
        <Text style={[styles.cardTitle, !isDark && { color: '#0f172a' }]}>
          Aparência do Aplicativo
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.accent }]}
          onPress={toggleTheme}
        >
          <Text style={[styles.buttonText, { color: theme.accentText }]}>
            {isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Dark (Verde Tóxico)'}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.metricsCard}>
        <View style={styles.metricBox}>
          <Text style={styles.metricValue}>{bmi}</Text>
          <Text style={styles.metricLabel}>IMC ({getBmiLabel(bmi)})</Text>
        </View>
        <View style={styles.metricBox}>
          <Text style={[styles.metricValue, { color: theme.water }]}>{waterGoal} ml</Text>
          <Text style={styles.metricLabel}>Meta de Água Calculada</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dados Pessoais & Metas</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Peso (kg)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={weightKg}
              onChangeText={setWeightKg}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Altura (cm)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={heightCm}
              onChangeText={setHeightCm}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Massa Muscular (kg)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={muscleMassKg}
              onChangeText={setMuscleMassKg}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Meta Calorias (kcal)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={calorieGoal}
              onChangeText={setCalorieGoal}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Salvar Perfil</Text>
        </TouchableOpacity>
        {savedMsg ? <Text style={styles.saved}>{savedMsg}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sincronização MCP (Claude Duet)</Text>
        <Text style={styles.label}>Endereço do Servidor (URL)</Text>
        <TextInput
          style={styles.input}
          value={syncUrl}
          onChangeText={setSyncUrl}
          placeholder="https://seu-dominio.com"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={styles.label}>Token de Acesso (MCP_API_KEY)</Text>
        <TextInput
          style={styles.input}
          value={syncToken}
          onChangeText={setSyncToken}
          placeholder="Opcional (Bearer token)"
          placeholderTextColor="#64748b"
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
        />
        <TouchableOpacity style={styles.button} onPress={handleSync}>
          <Text style={styles.buttonText}>Sincronizar Agora</Text>
        </TouchableOpacity>
        {syncStatus ? <Text style={styles.saved}>{syncStatus}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Configurar MCP no Claude Duet (Celular)</Text>
        <Text style={styles.label}>
          Cole esta configuração nas configurações de MCP do Claude Duet no seu celular:
        </Text>
        <TextInput
          style={[styles.input, { fontFamily: 'monospace', fontSize: 12, minHeight: 110 }]}
          multiline
          editable={false}
          selectTextOnFocus
          value={mcpDuetConfig}
        />
      </View>
    </ScrollView>
  );
}

function makeStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.bg },
    content: { padding: 16, gap: 16 },
    metricsCard: {
      flexDirection: 'row',
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    metricBox: { flex: 1, alignItems: 'center' },
    metricValue: { fontSize: 22, fontWeight: '800', color: theme.accent },
    metricLabel: { fontSize: 12, color: theme.muted, marginTop: 4, textAlign: 'center' },
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    cardTitle: { fontSize: 16, fontWeight: '700', color: theme.text, marginBottom: 4 },
    label: { fontSize: 12, color: theme.muted, marginBottom: 4 },
    input: {
      backgroundColor: theme.inputBg,
      color: theme.text,
      borderRadius: 10,
      padding: 10,
    },
    row: { flexDirection: 'row', gap: 10 },
    half: { flex: 1 },
    button: {
      backgroundColor: theme.accent,
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      marginTop: 6,
    },
    buttonText: { color: theme.accentText, fontWeight: '800' },
    saved: { color: theme.accent, fontSize: 12, textAlign: 'center', marginTop: 4 },
  });
}
