import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import type { Task } from "../types/models";
import { getAllTasks, toggleComplete, updateTask } from "../storage/TasksRepo";
import { cancelReminder } from "../services/notifications";
import { addDays, endOfToday, startOfToday } from "../utils/dates";

export function TodayScreen() {
  // If you have a typed navigation param list, import and use it here:
  // import type { RootStackParamList } from '../navigation/types';
  // const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Otherwise, use 'any' as a workaround:
  const navigation = useNavigation<any>();
  const [tasks, setTasks] = useState<Task[]>([]);

  const refresh = useCallback(async () => {
    const all = await getAllTasks();
    setTasks(all.filter((t) => !t.completed));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const start = startOfToday();
  const end = endOfToday();
  const next7 = addDays(end, 7);

  const overdue = useMemo(
    () => tasks.filter((t) => t.dueDateISO && new Date(t.dueDateISO) < start),
    [tasks]
  );

  const today = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.dueDateISO &&
          new Date(t.dueDateISO) >= start &&
          new Date(t.dueDateISO) <= end
      ),
    [tasks]
  );

  async function onToggle(taskId: string) {
    const updated = await toggleComplete(taskId);

    if (updated?.completed && updated.notificationId) {
      await cancelReminder(updated.notificationId);
      await updateTask(taskId, {
        notificationId: undefined,
        reminderEnabled: false,
        reminderAtISO: undefined,
      });
    }

    refresh();
  }

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good Morning";
    if (h < 18) return "Good Afternoon";
    return "Good Evening";
  }, []);

  const isCleanSlate = overdue.length === 0 && today.length === 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.systems}>● SYSTEMS ONLINE</Text>
        <Text style={styles.title}>{greeting},</Text>
        <Text style={styles.subtitle}>
          {isCleanSlate ? "You're all clear." : "Here's what's active today."}
        </Text>
      </View>

      {/* Status Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>OVERDUE</Text>
          <Text style={styles.statValue}>{overdue.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>SYNCED</Text>
          <Text style={styles.statValue}>0</Text>
        </View>
      </View>

      {/* Agenda */}
      <Text style={styles.sectionTitle}>TODAY’S AGENDA</Text>

      {isCleanSlate ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🏆</Text>
          <Text style={styles.emptyTitle}>Clean Slate.</Text>
          <Text style={styles.emptyText}>
            Everything is caught up. Your life logistics are in perfect order.
          </Text>
        </View>
      ) : (
        <FlatList
          data={[...overdue, ...today]}
          keyExtractor={(t) => t.id}
          contentContainerStyle={{ paddingBottom: 120 }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.taskRow}
              onPress={() => onToggle(item.id)}
            >
              <Text style={styles.taskTitle}>{item.title}</Text>
            </Pressable>
          )}
        />
      )}

      {/* Floating Add */}
      <Pressable
        style={styles.fab}
        onPress={() =>
          navigation.navigate("Tasks", {
            screen: "AddTask",
          })
        }
      >
        <Text style={styles.fabText}>＋</Text>
      </Pressable>
    </View>
  );
}

/* ───────── styles ───────── */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F9FAFC",
  },

  header: { marginBottom: 16 },
  systems: {
    fontSize: 12,
    letterSpacing: 1,
    color: "#4CAF50",
    fontWeight: "700",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 6,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    fontWeight: "700",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    opacity: 0.6,
    marginBottom: 10,
  },

  emptyCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
  },
  emptyIcon: { fontSize: 36, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: "800" },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    opacity: 0.7,
    textAlign: "center",
  },

  taskRow: {
    backgroundColor: "white",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  taskTitle: { fontSize: 16, fontWeight: "600" },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 30,
    backgroundColor: "#111",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  fabText: {
    color: "white",
    fontSize: 30,
    lineHeight: 30,
  },
});
