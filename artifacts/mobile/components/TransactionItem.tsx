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

const CATEGORY_ICONS: Record<string, { icon: string; bg: string }> = {
  food: { icon: "coffee", bg: Colors.light.secondaryContainer },
  transport: { icon: "navigation", bg: Colors.light.surfaceContainerHigh },
  shopping: { icon: "shopping-bag", bg: Colors.light.surfaceContainerHigh },
  entertainment: { icon: "music", bg: Colors.light.surfaceContainerHigh },
  health: { icon: "heart", bg: "#FFE4E4" },
  utilities: { icon: "zap", bg: Colors.light.surfaceContainerHighest },
  other: { icon: "circle", bg: Colors.light.surfaceContainerHigh },
};

function fmtCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function TransactionItem({ transaction, onDelete }: Props) {
  const isDebit = transaction.type === "debit";
  const cat = CATEGORY_ICONS[transaction.category ?? "other"] ?? CATEGORY_ICONS.other;
  const icon = cat.icon as any;

  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { backgroundColor: cat.bg }]}>
        <Feather name={icon} size={18} color={Colors.light.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.merchant} numberOfLines={1}>
          {transaction.merchant}
        </Text>
        <Text style={styles.time}>{fmtTime(transaction.timestamp)}</Text>
      </View>
      <Text style={[styles.amount, { color: isDebit ? Colors.light.error : Colors.light.secondary }]}>
        {isDebit ? "-" : "+"}{fmtCurrency(transaction.amount)}
      </Text>
      {onDelete && (
        <TouchableOpacity
          onPress={() => onDelete(transaction.id)}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="trash-2" size={13} color={Colors.light.outlineVariant} />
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
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  merchant: {
    color: Colors.light.onSurface,
    fontSize: 15,
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: -0.2,
  },
  time: {
    color: Colors.light.onSurfaceVariant,
    fontSize: 12,
    fontFamily: "SpaceGrotesk_500Medium",
  },
  amount: {
    fontSize: 18,
    fontFamily: "SpaceGrotesk_700Bold",
  },
  deleteBtn: {
    padding: 4,
  },
});
