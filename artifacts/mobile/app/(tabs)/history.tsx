import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddTransactionSheet from "@/components/AddTransactionSheet";
import TransactionItem from "@/components/TransactionItem";
import Colors from "@/constants/colors";
import { Transaction, useApp } from "@/context/AppContext";

type FilterType = "all" | "debit" | "credit";

function groupByDate(txs: Transaction[]): { date: string; label: string; items: Transaction[] }[] {
  const map = new Map<string, { label: string; items: Transaction[] }>();
  for (const tx of txs) {
    const d = new Date(tx.timestamp);
    const key = d.toISOString().split("T")[0];
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    let label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    if (d.toDateString() === today.toDateString()) {
      label = `Today — ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
    } else if (d.toDateString() === yesterday.toDateString()) {
      label = `Yesterday — ${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
    }
    if (!map.has(key)) map.set(key, { label, items: [] });
    map.get(key)!.items.push(tx);
  }
  return Array.from(map.entries()).map(([date, { label, items }]) => ({ date, label, items }));
}

function fmtCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { transactions, deleteTransaction, addTransaction } = useApp();
  const [filter, setFilter] = useState<FilterType>("all");
  const [showAdd, setShowAdd] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const filtered = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const grouped = useMemo(() => groupByDate(filtered), [filtered]);

  function handleDelete(id: string) {
    Alert.alert("Delete", "Remove this transaction?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          deleteTransaction(id);
        },
      },
    ]);
  }

  function handleAdd(amount: number, merchant: string, category: string, type: "debit" | "credit") {
    addTransaction({ amount, merchant, category, type, timestamp: Date.now() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>GoSav</Text>
        <TouchableOpacity onPress={() => setShowAdd(true)} style={styles.addBtn}>
          <Feather name="plus" size={18} color={Colors.light.onPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.titleSection}>
        <Text style={styles.pageTitle}>History</Text>
        <View style={styles.titleUnderline} />
        <View style={styles.filterBadge}>
          <Text style={styles.filterBadgeText}>
            {filter === "all" ? "All" : filter === "debit" ? "Expenses" : "Income"}
          </Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(["all", "debit", "credit"] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === "all" ? "All" : f === "debit" ? "Expenses" : "Income"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {grouped.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>📭</Text>
          <Text style={styles.emptyText}>No transactions yet</Text>
          <Text style={styles.emptyHint}>Log your first transaction to get started</Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(item) => item.date}
          contentContainerStyle={{ paddingBottom: bottomPadding + 120, paddingHorizontal: 20, gap: 20 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View>
              <Text style={styles.dateLabel}>{item.label}</Text>
              <View style={styles.groupCard}>
                {item.items.map((tx, i) => (
                  <View key={tx.id}>
                    {i > 0 && <View style={styles.sep} />}
                    <TransactionItem transaction={tx} onDelete={handleDelete} />
                  </View>
                ))}
              </View>
            </View>
          )}
        />
      )}

      <AddTransactionSheet
        visible={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={handleAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  logo: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: Colors.light.primaryContainer,
  },
  titleSection: {
    paddingHorizontal: 20,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexWrap: "wrap",
  },
  pageTitle: {
    fontSize: 36,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: -1,
  },
  titleUnderline: {
    position: "absolute",
    bottom: -2,
    left: 20,
    width: 40,
    height: 3,
    backgroundColor: Colors.light.secondary,
  },
  filterBadge: {
    backgroundColor: Colors.light.secondaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    marginLeft: "auto",
  },
  filterBadgeText: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSecondaryContainer,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    backgroundColor: Colors.light.surfaceContainerLow,
  },
  filterBtnActive: {
    backgroundColor: Colors.light.secondaryContainer,
    borderColor: Colors.light.primary,
  },
  filterText: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  filterTextActive: {
    color: Colors.light.onSecondaryContainer,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  emptyEmoji: { fontSize: 40 },
  emptyText: {
    fontSize: 18,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurfaceVariant,
  },
  emptyHint: {
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.outline,
    textAlign: "center",
    paddingHorizontal: 40,
  },
  dateLabel: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.tertiary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  groupCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    paddingHorizontal: 16,
  },
  sep: {
    height: 1,
    backgroundColor: Colors.light.surfaceContainerHighest,
  },
});
