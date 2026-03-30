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

function groupByDate(txs: Transaction[]): { date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const tx of txs) {
    const key = new Date(tx.timestamp).toLocaleDateString("en-IN", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(tx);
  }
  return Array.from(map.entries()).map(([date, items]) => ({ date, items }));
}

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { transactions, deleteTransaction, addTransaction } = useApp();
  const [filter, setFilter] = useState<FilterType>("all");
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(() => {
    if (filter === "all") return transactions;
    return transactions.filter((t) => t.type === filter);
  }, [transactions, filter]);

  const grouped = useMemo(() => groupByDate(filtered), [filtered]);

  const totalDebit = useMemo(
    () => transactions.filter((t) => t.type === "debit").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const totalCredit = useMemo(
    () => transactions.filter((t) => t.type === "credit").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );

  function handleDelete(id: string) {
    Alert.alert("Delete Transaction", "Remove this transaction?", [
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

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setShowAdd(true)}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={18} color={Colors.dark.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Spent</Text>
          <Text style={[styles.summaryValue, { color: Colors.dark.critical }]}>
            {formatCurrency(totalDebit)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Income</Text>
          <Text style={[styles.summaryValue, { color: Colors.dark.excellent }]}>
            {formatCurrency(totalCredit)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>All Time</Text>
          <Text style={styles.summaryValue}>{transactions.length} txns</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(["all", "debit", "credit"] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              filter === f && {
                backgroundColor: Colors.dark.tint + "22",
                borderColor: Colors.dark.tint,
              },
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && { color: Colors.dark.tint },
              ]}
            >
              {f === "all" ? "All" : f === "debit" ? "Expenses" : "Income"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {grouped.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="clock" size={32} color={Colors.dark.textMuted} />
          <Text style={styles.emptyText}>No transactions yet</Text>
          <Text style={styles.emptyHint}>Log your first transaction to get started</Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(item) => item.date}
          contentContainerStyle={{ paddingBottom: bottomPadding + 120, paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.dateGroup}>
              <View style={styles.dateHeaderRow}>
                <Text style={styles.dateHeader}>{item.date}</Text>
                <Text style={styles.dateSub}>
                  {formatCurrency(item.items.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0))} spent
                </Text>
              </View>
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
    backgroundColor: Colors.dark.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.dark.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryRow: {
    flexDirection: "row",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  summaryLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryValue: {
    color: Colors.dark.text,
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.dark.border,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.surface,
  },
  filterText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyText: {
    color: Colors.dark.textSecondary,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptyHint: {
    color: Colors.dark.textMuted,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  dateGroup: {
    marginBottom: 20,
    gap: 8,
  },
  dateHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateHeader: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  dateSub: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  groupCard: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  sep: {
    height: 1,
    backgroundColor: Colors.dark.border,
  },
});
