import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export type ViewMode = "list" | "day" | "week" | "month";

type Props = {
  title?: string;
  viewMode: ViewMode;

  // match your TasksFlow usage:
  onChangeViewMode: (next: ViewMode) => void;

  // search props (since you're passing these too)
  query: string;
  onChangeQuery: (next: string) => void;
};

const TOGGLES: { key: ViewMode; label: string; enabled?: boolean }[] = [
  { key: "list", label: "≡", enabled: true },
  { key: "day", label: "▦", enabled: true },
  { key: "week", label: "▥", enabled: false },
  { key: "month", label: "▧", enabled: false },
];

export function TaskHeader({
  title = "Command Center",
  viewMode,
  onChangeViewMode,
  query,
  onChangeQuery,
}: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <Text style={styles.title}>{title}</Text>

        <View style={styles.togglePill}>
          {TOGGLES.map((t) => {
            const selected = t.key === viewMode;
            return (
              <Pressable
                key={t.key}
                onPress={() => t.enabled && onChangeViewMode(t.key)}
                style={[
                  styles.toggleBtn,
                  selected && styles.toggleBtnSelected,
                  t.enabled === false && { opacity: 0.35 },
                ]}
              >
                <Text
                  style={[
                    styles.toggleIcon,
                    selected && styles.toggleIconSelected,
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchPill}>
        <Text style={styles.searchIcon}>🔍</Text>
        <Text
          style={{ display: "none" }}
          // (keeps TS from complaining if you remove TextInput elsewhere)
        />
        {/* Keep TextInput in TasksFlow if you prefer;
            if TaskHeader handles it, uncomment below and remove from TasksFlow */}
        {/* <TextInput
          value={query}
          onChangeText={onChangeQuery}
          placeholder="Search priorities..."
          placeholderTextColor="rgba(0,0,0,0.35)"
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
        /> */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 10 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: { fontSize: 22, fontWeight: "900" },

  togglePill: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9EEF6",
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    width: 34,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtnSelected: { backgroundColor: "#F0F3FA" },
  toggleIcon: { fontSize: 16, opacity: 0.75, fontWeight: "900" },
  toggleIconSelected: { opacity: 1 },

  searchPill: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9EEF6",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchIcon: { fontSize: 14, opacity: 0.6 },
  searchInput: { flex: 1, fontSize: 14 },
});
