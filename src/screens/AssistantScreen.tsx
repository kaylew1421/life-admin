import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
} from "react-native";

type SyncItem = {
  key: string;
  title: string;
  subtitle: string;
  status: "active" | "setup";
  icon: string; // emoji for MVP (we can swap to icons later)
};

export function AssistantScreen() {
  const items: SyncItem[] = useMemo(
    () => [
      {
        key: "gmail",
        title: "Gmail",
        subtitle: "ACTIVE • 15 MINUTES AGO",
        status: "active",
        icon: "✉️",
      },
      {
        key: "applecal",
        title: "Apple Calendar",
        subtitle: "ACTIVE • ABOUT 2 HOURS AGO",
        status: "active",
        icon: "📅",
      },
      {
        key: "outlook",
        title: "Outlook",
        subtitle: "SETUP REQUIRED",
        status: "setup",
        icon: "📨",
      },
    ],
    []
  );

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header row */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.boltCircle}>
              <Text style={styles.bolt}>⚡</Text>
            </View>
            <View>
              <Text style={styles.title}>Sync Center</Text>
              <Text style={styles.pillSub}>PRIVACY-FIRST AI</Text>
            </View>
          </View>

          <Pressable style={styles.syncButton} onPress={() => {}}>
            <Text style={styles.syncButtonText}>Sync Now</Text>
          </Pressable>
        </View>

        {/* Sync cards (horizontal) */}
        <View style={styles.cardsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {items.map((it) => (
              <View
                key={it.key}
                style={[
                  styles.syncCard,
                  it.status === "setup" && styles.syncCardMuted,
                ]}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.cardIconCircle}>
                    <Text style={styles.cardIcon}>{it.icon}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusDot,
                      it.status === "active" ? styles.dotActive : styles.dotMuted,
                    ]}
                  />
                </View>

                <Text style={styles.cardTitle}>{it.title}</Text>
                <Text
                  style={[
                    styles.cardSubtitle,
                    it.status === "setup" && styles.cardSubtitleMuted,
                  ]}
                >
                  {it.subtitle}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Assistant message card */}
        <View style={styles.messageCard}>
          <View style={styles.messageHeader}>
            <View style={styles.sparkCircle}>
              <Text style={styles.spark}>✨</Text>
            </View>
            <Text style={styles.messageLabel}>ASSISTANT</Text>
          </View>

          <Text style={styles.messageText}>
            Welcome to the Sync Hub. I’m connected to your Gmail and Apple
            Calendar. I’ve detected some new responsibilities that haven’t been
            added to your command center yet.
          </Text>
        </View>

        {/* Spacer so input bar doesn't overlap content */}
        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Bottom input bar */}
      <View style={styles.inputBar}>
        <View style={styles.inputPill}>
          <TextInput
            placeholder="Type naturally to orchestrate life admin..."
            placeholderTextColor="rgba(0,0,0,0.35)"
            style={styles.input}
            editable={false} // UI-first MVP
          />
          <Pressable style={styles.plusBtn} onPress={() => {}}>
            <Text style={styles.plus}>＋</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/* ───────── styles ───────── */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F9FAFC" },
  container: { padding: 16, paddingTop: 14 },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },

  boltCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EDEBFF",
    alignItems: "center",
    justifyContent: "center",
  },
  bolt: { fontSize: 18 },

  title: { fontSize: 22, fontWeight: "900" },
  pillSub: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#6B6E7A",
  },

  syncButton: {
    backgroundColor: "#111",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  syncButtonText: { color: "white", fontWeight: "800" },

  cardsWrap: { marginTop: 14 },

  syncCard: {
    width: 170,
    borderRadius: 18,
    padding: 14,
    marginRight: 12,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  syncCardMuted: { opacity: 0.55 },

  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  cardIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#F2F5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  cardIcon: { fontSize: 16 },

  statusDot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: "#2ECC71" },
  dotMuted: { backgroundColor: "#C9CED8" },

  cardTitle: { fontSize: 14, fontWeight: "900" },
  cardSubtitle: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.6,
    color: "#1E7A3A",
  },
  cardSubtitleMuted: { color: "#7C8797" },

  messageCard: {
    marginTop: 16,
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  messageHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  sparkCircle: {
    width: 30,
    height: 30,
    borderRadius: 12,
    backgroundColor: "#F1ECFF",
    alignItems: "center",
    justifyContent: "center",
  },
  spark: { fontSize: 14 },
  messageLabel: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#6B6E7A",
  },
  messageText: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: "#1C2430",
    opacity: 0.9,
  },

  inputBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 18 : 12,
    backgroundColor: "rgba(249,250,252,0.98)",
    borderTopWidth: 1,
    borderTopColor: "#EEF2F7",
  },

  inputPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "white",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    paddingLeft: 14,
    paddingVertical: 10,
  },
  input: { flex: 1, fontSize: 14 },

  plusBtn: {
    marginRight: 8,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },
  plus: { color: "white", fontSize: 20, fontWeight: "900" },
});
