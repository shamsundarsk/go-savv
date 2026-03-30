import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import type { Transaction } from "@/context/AppContext";

interface Props {
  transaction: Transaction;
  onDelete?: (id: string) => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  food: "coffee",
  transport: "navigation",
  shopping: "shopping-bag",
  entertainment: "music",
  health: "heart",
  utilities: "zap",
  other: "circle",
};

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function TransactionItem({ transaction, onDelete }: Props) {
  const isDebit = transaction.type === "debit";
  const icon = (CATEGORY_ICONS[transaction.category ?? "other"] ?? "circle") as any;

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Feather name={icon} size={18} color={Colors.dark.tint} />
      </View>
      <View style={styles.info}>
        <Text style={styles.merchant} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={styles.time}>{formatTime(transaction.timestamp)}</Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isDebit ? Colors.dark.critical : Colors.dark.excellent },
        ]}
      >
        {isDebit ? "-" : "+"}
        {formatCurrency(transaction.amount)}
      </Text>
      {onDelete && (
        <TouchableOpacity
          onPress={() => onDelete(transaction.id)}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="trash-2" size={14} color={Colors.dark.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.dark.tint + "18",
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  merchant: {
    color: Colors.dark.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  time: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  amount: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  deleteBtn: {
    padding: 4,
  },
});
