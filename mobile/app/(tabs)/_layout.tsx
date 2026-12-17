import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useHealth } from '@/context/HealthContext';

export default function TabLayout() {
  const { themeMode } = useHealth();
  const isDark = themeMode === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark ? '#39ff14' : '#16a34a',
        tabBarInactiveTintColor: isDark ? '#6b7280' : '#64748b',
        headerStyle: {
          backgroundColor: isDark ? '#050507' : '#ffffff',
          borderBottomColor: isDark ? '#1b2420' : '#e2e8f0',
          borderBottomWidth: 1,
        },
        headerTintColor: isDark ? '#f8fafc' : '#0f172a',
        tabBarStyle: {
          backgroundColor: isDark ? '#050507' : '#ffffff',
          borderTopColor: isDark ? '#1b2420' : '#e2e8f0',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Resumo',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="stats-chart" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="barbell" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="meals"
        options={{
          title: 'Refeições',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="water"
        options={{
          title: 'Água',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="water" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={typeof color === 'string' ? color : undefined} />
          ),
        }}
      />
    </Tabs>
  );
}
