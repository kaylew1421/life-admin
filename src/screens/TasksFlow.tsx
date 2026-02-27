import React, { useCallback, useMemo, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
  ScrollView,
  TextInput,
} from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";

import type { Task, TaskCategory } from "../types/models";
import {
  getAllTasks,
  toggleComplete,
  updateTask,
  createTask,
  getTaskById,
  deleteTask,
} from "../storage/TasksRepo";
import { cancelReminder } from "../services/notifications";

import { TaskHeader, ViewMode } from "../components/TaskHeader";
import { TaskFilters, FilterKey } from "../components/TaskFilters";
import { TaskCard } from "../components/TaskCard";

/* =========================
   HELPERS
========================= */

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function addDays(d: Date, days: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return startOfDay(x);
}

/* =========================
   TASKS (COMMAND CENTER)
========================= */

export function TasksScreen() {
  const navigation = useNavigation<any>();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date()));

  const refresh = useCallback(async () => {
    const all = await getAllTasks();
    setTasks(all);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function onComplete(taskId: string) {
    const updated = await toggleComplete(taskId);

    // cancel reminder if task completed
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return tasks.filter((t) => {
      const matchFilter = filter === "All" ? true : t.category === filter;
      const matchQuery =
        q.length === 0 ||
        (t.title ?? "").toLowerCase().includes(q) ||
        (t.notes ?? "").toLowerCase().includes(q);

      return matchFilter && matchQuery;
    });
  }, [tasks, query, filter]);

  const dayTasks = useMemo(() => {
    if (viewMode !== "day") return visible;
    return visible.filter(
      (t) => !!t.dueDateISO && isSameDay(new Date(t.dueDateISO as string), selectedDate)
    );
  }, [visible, viewMode, selectedDate]);

  function onFabPress() {
    if (viewMode === "day") {
      const d = new Date(selectedDate);
      d.setHours(12, 0, 0, 0); // safer for timezone edges
      navigation.navigate("AddTask", { prefillDateISO: d.toISOString() });
      return;
    }
    navigation.navigate("AddTask");
  }

  return (
    <View style={styles.root}>
      {/* Header card */}
      <TaskHeader
        title="Command Center"
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        query={query}
        onChangeQuery={setQuery}
      />

      {/* Filters row */}
      <TaskFilters filter={filter} onChangeFilter={setFilter} />

      {/* Optional day nav row */}
      {viewMode === "day" && (
        <View style={styles.dayNavRow}>
          <Pressable style={styles.dayNavBtn} onPress={() => setSelectedDate((d) => addDays(d, -1))}>
            <Text style={styles.dayNavText}>‹</Text>
          </Pressable>

          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={styles.dayTitle}>
              {selectedDate.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </Text>
            <Text style={styles.dayHint}>Due this day</Text>
          </View>

          <Pressable style={styles.dayNavBtn} onPress={() => setSelectedDate((d) => addDays(d, 1))}>
            <Text style={styles.dayNavText}>›</Text>
          </Pressable>
        </View>
      )}

      {/* List */}
      <FlatList
        data={viewMode === "day" ? dayTasks : visible}
        keyExtractor={(t) => t.id}
        contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No tasks found matching your filters.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => navigation.navigate("EditTask", { taskId: item.id })}
            onLongPress={() => onComplete(item.id)}
          />
        )}
      />

      {/* FAB */}
      <Pressable style={styles.fab} onPress={onFabPress}>
        <Text style={styles.fabText}>＋</Text>
      </Pressable>
    </View>
  );
}

/* =========================
   ADD TASK (still inside file)
========================= */

export function AddTaskScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const prefillDateISO = route.params?.prefillDateISO as string | undefined;

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Other");
  const [dueDate, setDueDate] = useState<Date | null>(
    prefillDateISO ? new Date(prefillDateISO) : null
  );

  async function onSave() {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    await createTask({
      title: title.trim(),
      category,
      dueDateISO: dueDate?.toISOString(),
    });

    navigation.goBack();
  }

  return (
    <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
      <Text style={styles.formTitle}>Add Task</Text>

      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="e.g., Pay electric bill"
        placeholderTextColor="rgba(0,0,0,0.35)"
        style={styles.input}
      />

      <Text style={[styles.label, { marginTop: 16 }]}>Category</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(["Appointments","Bills","Home","Kids","Health","Work","Other"] as TaskCategory[]).map((c) => {
          const selected = c === category;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.formChip, selected && styles.formChipSelected]}
            >
              <Text style={[styles.formChipText, selected && styles.formChipTextSelected]}>
                {c}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.primaryBtn} onPress={onSave}>
        <Text style={styles.primaryBtnText}>Save Task</Text>
      </Pressable>

      <Pressable style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.secondaryBtnText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

/* =========================
   EDIT TASK (still inside file)
========================= */

export function EditTaskScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { taskId } = route.params as { taskId: string };

  const [task, setTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Other");

  useEffect(() => {
    (async () => {
      const t = await getTaskById(taskId);
      if (!t) {
        Alert.alert("Not found", "That task no longer exists.");
        navigation.goBack();
        return;
      }
      setTask(t);
      setTitle(t.title ?? "");
      setCategory(t.category ?? "Other");
    })();
  }, [taskId, navigation]);

  async function onSave() {
    if (!task) return;

    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter a task title.");
      return;
    }

    await updateTask(task.id, { title: title.trim(), category });
    navigation.goBack();
  }

  async function onDelete() {
    if (!task) return;

    Alert.alert("Delete task?", "This will permanently remove it.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTask(task.id);
          navigation.goBack();
        },
      },
    ]);
  }

  if (!task) return <View style={styles.root} />;

  return (
    <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
      <Text style={styles.formTitle}>Edit Task</Text>

      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Task title"
        placeholderTextColor="rgba(0,0,0,0.35)"
        style={styles.input}
      />

      <Text style={[styles.label, { marginTop: 16 }]}>Category</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(["Appointments","Bills","Home","Kids","Health","Work","Other"] as TaskCategory[]).map((c) => {
          const selected = c === category;
          return (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.formChip, selected && styles.formChipSelected]}
            >
              <Text style={[styles.formChipText, selected && styles.formChipTextSelected]}>
                {c}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.primaryBtn} onPress={onSave}>
        <Text style={styles.primaryBtnText}>Save Changes</Text>
      </Pressable>

      <Pressable style={styles.dangerBtn} onPress={onDelete}>
        <Text style={styles.dangerBtnText}>Delete Task</Text>
      </Pressable>

      <Pressable style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.secondaryBtnText}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F6F8FC" },

  dayNavRow: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#F6F8FC",
  },
  dayNavBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E9EEF6",
    alignItems: "center",
    justifyContent: "center",
  },
  dayNavText: { fontSize: 22, fontWeight: "900", opacity: 0.6 },
  dayTitle: { fontSize: 14, fontWeight: "900" },
  dayHint: { marginTop: 4, fontSize: 12, opacity: 0.55, fontWeight: "700" },

  listContent: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 120 },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  emptyText: { fontSize: 13, opacity: 0.55, fontWeight: "700", textAlign: "center" },

  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabText: { color: "white", fontSize: 28, fontWeight: "900", marginTop: -2 },

  form: { padding: 16, paddingBottom: 28 },
  formTitle: { fontSize: 24, fontWeight: "900", marginBottom: 10 },

  label: { fontSize: 13, fontWeight: "800", opacity: 0.7, marginBottom: 8 },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E9EEF6",
    borderRadius: 14,
    padding: 12,
    fontSize: 15,
    fontWeight: "700",
  },

  formChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E9EEF6",
  },
  formChipSelected: { backgroundColor: "#111", borderColor: "#111" },
  formChipText: { fontSize: 13, fontWeight: "800", opacity: 0.8 },
  formChipTextSelected: { color: "white", opacity: 1 },

  primaryBtn: {
    marginTop: 22,
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "white", fontSize: 16, fontWeight: "900" },

  dangerBtn: {
    marginTop: 12,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "rgba(255,0,0,0.25)",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  dangerBtnText: { color: "#B00020", fontSize: 15, fontWeight: "900" },

  secondaryBtn: { marginTop: 12, alignItems: "center", paddingVertical: 10 },
  secondaryBtnText: { fontSize: 14, fontWeight: "900", opacity: 0.6 },
});
