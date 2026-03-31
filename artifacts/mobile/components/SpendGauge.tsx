import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

interface Props {
  dailySpend: number;
  dailyGoal: number;
  state: AvatarData["state"];
}

const SEGMENT_COUNT = 8;

function fmtCurrency(amount: number): string {
  if (amount >= 100000) return `$${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
  return `$${amount.toFixed(0)}`;
}

export default function SpendGauge({ dailySpend, dailyGoal, state }: Props) {
  const ratio = dailyGoal > 0 ? dailySpend / dailyGoal : 0;
  const filledSegments = Math.min(Math.round(ratio * SEGMENT_COUNT), SEGMENT_COUNT);
  const remaining = Math.max(0, dailyGoal - dailySpend);
  const isOver = ratio > 1;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Spending vs Goal</Text>
          <Text style={styles.limit}>Daily Limit: {fmtCurrency(dailyGoal)}</Text>
        </View>
        <View style={styles.spentBlock}>
          <Text style={styles.spentAmount}>{fmtCurrency(dailySpend)}</Text>
          <Text style={styles.spentLabel}>Spent Today</Text>
        </View>
      </View>

      <View style={styles.segmentRow}>
        {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.segment,
              i < filledSegments
                ? { backgroundColor: isOver ? Colors.light.error : Colors.light.secondary }
                : { backgroundColor: Colors.light.surfaceContainerHighest },
              i === 0 && { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
              i === SEGMENT_COUNT - 1 && { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
            ]}
          />
        ))}
      </View>

      <View style={styles.pctRow}>
        <Text style={styles.pctText}>$0</Text>
        <Text style={[styles.pctText, { color: isOver ? Colors.light.error : Colors.light.secondary }]}>
          {Math.round(ratio * 100)}% of goal
        </Text>
        <Text style={styles.pctText}>{fmtCurrency(dailyGoal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: -0.2,
  },
  limit: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_500Medium",
    color: "rgba(0,0,0,0.4)",
    marginTop: 2,
  },
  spentBlock: { alignItems: "flex-end" },
  spentAmount: {
    fontSize: 20,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.secondary,
  },
  spentLabel: {
    fontSize: 9,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.outline,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 4,
    height: 24,
  },
  segment: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    borderRadius: 4,
  },
  pctRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  pctText: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_500Medium",
    color: Colors.light.outline,
  },
});
