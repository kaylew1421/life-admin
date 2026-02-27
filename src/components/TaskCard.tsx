import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { Task } from "../types/models";

type Props = {
  task: Task;
  onPress: () => void;
  onLongPress?: () => void;
};

export function TaskCard({ task, onPress, onLongPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress} onLongPress={onLongPress}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, task.completed && styles.done]}>
          {task.title}
        </Text>

        <Text style={styles.meta}>
          {task.category}
          {task.dueDateISO ? ` • Due ${new Date(task.dueDateISO).toLocaleString()}` : ""}
          {task.reminderEnabled && task.reminderAtISO
            ? ` • Remind ${new Date(task.reminderAtISO).toLocaleString()}`
            : ""}
        </Text>
      </View>

      <Text style={styles.check}>{task.completed ? "✅" : "⬜️"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 10,
    backgroundColor: "white",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E9EEF6",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  title: { fontSize: 15, fontWeight: "900" },
  meta: { marginTop: 6, fontSize: 12, opacity: 0.6, fontWeight: "700" },
  check: { fontSize: 20 },
  done: { textDecorationLine: "line-through", opacity: 0.5 },
});
