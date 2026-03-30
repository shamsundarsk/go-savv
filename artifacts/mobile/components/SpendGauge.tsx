import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

interface Props {
  dailySpend: number;
  dailyGoal: number;
  state: AvatarData["state"];
}

const STATE_COLORS: Record<AvatarData["state"], string> = {
  EXCELLENT: Colors.dark.excellent,
  GOOD: Colors.dark.good,
  AVERAGE: Colors.dark.average,
  WARNING: Colors.dark.warning,
  CRITICAL: Colors.dark.critical,
};

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export default function SpendGauge({ dailySpend, dailyGoal, state }: Props) {
  const ratio = dailyGoal > 0 ? dailySpend / dailyGoal : 0;
  const pct = Math.min(ratio, 1);
  const color = STATE_COLORS[state];
  const remaining = Math.max(0, dailyGoal - dailySpend);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Spent Today</Text>
          <Text style={[styles.metricValue, { color }]}>
            {formatCurrency(dailySpend)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Daily Goal</Text>
          <Text style={styles.metricValue}>
            {formatCurrency(dailyGoal)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>Remaining</Text>
          <Text
            style={[
              styles.metricValue,
              { color: remaining > 0 ? Colors.dark.excellent : Colors.dark.critical },
            ]}
          >
            {remaining > 0 ? formatCurrency(remaining) : "Over!"}
          </Text>
        </View>
      </View>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            { width: `${pct * 100}%` as any, backgroundColor: color },
          ]}
        />
        <View style={[styles.goalMarker, { left: "100%" as any }]} />
      </View>

      <View style={styles.progressLabels}>
        <Text style={styles.progressLabelText}>₹0</Text>
        <Text style={[styles.progressLabelText, { color }]}>
          {Math.round(ratio * 100)}% of goal
        </Text>
        <Text style={styles.progressLabelText}>{formatCurrency(dailyGoal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  metric: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  metricLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricValue: {
    color: Colors.dark.text,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.border,
  },
  progressBg: {
    height: 8,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 4,
    overflow: "hidden",
    position: "relative",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  goalMarker: {
    position: "absolute",
    top: -2,
    width: 2,
    height: 12,
    backgroundColor: Colors.dark.textMuted,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressLabelText: {
    color: Colors.dark.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
