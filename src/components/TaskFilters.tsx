import React from "react";
import { View, Text, Pressable, StyleSheet, FlatList } from "react-native";
import type { TaskCategory } from "../types/models";

export type FilterKey = "All" | TaskCategory;

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Appointments", label: "Appointments" },
  { key: "Bills", label: "Bills" },
  { key: "Home", label: "Home" },
  { key: "Kids", label: "Kids" },
  { key: "Health", label: "Health" },
  { key: "Work", label: "Work" },
  { key: "Other", label: "Other" },
];

type Props = {
  filter: FilterKey;
  onChangeFilter: (next: FilterKey) => void;
};

export function TaskFilters({ filter, onChangeFilter }: Props) {
  return (
    <View style={styles.wrap}>
      <FlatList
        data={FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(x) => x.key}
        contentContainerStyle={styles.bar}
        renderItem={({ item }) => {
          const selected = item.key === filter;
          return (
            <Pressable
              onPress={() => onChangeFilter(item.key)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={[styles.text, selected && styles.textSelected]}>
                {item.label.toUpperCase()}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 6 },
  bar: { paddingHorizontal: 18, gap: 10, alignItems: "center", paddingBottom: 4 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E9EEF6",
  },
  chipSelected: { backgroundColor: "#4B3DF0", borderColor: "#4B3DF0" },
  text: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.7,
    opacity: 0.75,
  },
  textSelected: { color: "white", opacity: 1 },
});
