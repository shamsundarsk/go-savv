import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AnimalAvatar from "@/components/AnimalAvatar";
import EnergyBar from "@/components/EnergyBar";
import SpendGauge from "@/components/SpendGauge";
import AddTransactionSheet from "@/components/AddTransactionSheet";
import TransactionItem from "@/components/TransactionItem";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { avatar, dailySpend, dailyGoal, todayTransactions, addTransaction, deleteTransaction, selectedAnimal } =
    useApp();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  function handleAdd(
    amount: number,
    merchant: string,
    category: string,
    type: "debit" | "credit"
  ) {
    addTransaction({ amount, merchant, category, type, timestamp: Date.now() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  const stateColors: Record<string, string> = {
    EXCELLENT: Colors.dark.excellent,
    GOOD: Colors.dark.good,
    AVERAGE: Colors.dark.average,
    WARNING: Colors.dark.warning,
    CRITICAL: Colors.dark.critical,
  };
  const stateColor = stateColors[avatar.state];

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.greeting}>Good day</Text>
            <Text style={styles.appName}>GoSav</Text>
          </View>
          <View style={[styles.streakBadge, { borderColor: stateColor + "66" }]}>
            <Feather name="zap" size={12} color={stateColor} />
            <Text style={[styles.streakText, { color: stateColor }]}>
              {avatar.stage === 1 ? "Growing" : avatar.stage === 2 ? "Steady" : avatar.stage === 3 ? "Strong" : "Legend"}
            </Text>
          </View>
        </View>

        <View style={styles.avatarSection}>
          <AnimalAvatar avatar={avatar} animal={selectedAnimal} size={150} />
        </View>

        <View style={styles.card}>
          <SpendGauge
            dailySpend={dailySpend}
            dailyGoal={dailyGoal}
            state={avatar.state}
          />
        </View>

        <View style={styles.card}>
          <EnergyBar energy={avatar.energy} state={avatar.state} />
        </View>

        {todayTransactions.length > 0 && (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today</Text>
              <Text style={styles.sectionCount}>{todayTransactions.length} transactions</Text>
            </View>
            {todayTransactions.slice(0, 4).map((tx, i) => (
              <View key={tx.id}>
                {i > 0 && <View style={styles.separator} />}
                <TransactionItem
                  transaction={tx}
                  onDelete={deleteTransaction}
                />
              </View>
            ))}
          </View>
        )}

        {todayTransactions.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="inbox" size={28} color={Colors.dark.textMuted} />
            <Text style={styles.emptyText}>No transactions today</Text>
            <Text style={styles.emptyHint}>Tap + to log a spend</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowAddSheet(true)}
        activeOpacity={0.8}
      >
        <Feather name="plus" size={26} color={Colors.dark.background} />
      </TouchableOpacity>

      <AddTransactionSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        onAdd={handleAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  appName: {
    color: Colors.dark.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: Colors.dark.surface,
    marginTop: 6,
  },
  streakText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 12,
  },
  card: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    color: Colors.dark.text,
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  sectionCount: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  separator: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginHorizontal: -4,
  },
  emptyState: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 32,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  emptyHint: {
    color: Colors.dark.textMuted,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: Platform.OS === "web" ? 100 : 90,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.tint,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.dark.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
