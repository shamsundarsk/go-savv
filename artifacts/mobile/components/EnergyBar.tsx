import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

interface Props {
  energy: number;
  state: AvatarData["state"];
}

const STATE_COLORS: Record<AvatarData["state"], string> = {
  EXCELLENT: Colors.dark.excellent,
  GOOD: Colors.dark.good,
  AVERAGE: Colors.dark.average,
  WARNING: Colors.dark.warning,
  CRITICAL: Colors.dark.critical,
};

export default function EnergyBar({ energy, state }: Props) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const color = STATE_COLORS[state];

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: energy / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [energy]);

  const segments = [20, 40, 60, 80, 100];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Energy</Text>
        <Text style={[styles.value, { color }]}>{energy}%</Text>
      </View>
      <View style={styles.barBg}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: color,
              width: widthAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
        {segments.map((seg) => (
          <View
            key={seg}
            style={[styles.tick, { left: `${seg}%` as any }]}
          />
        ))}
      </View>
      <View style={styles.scaleRow}>
        <Text style={styles.scaleText}>Weak</Text>
        <Text style={styles.scaleText}>Active</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  value: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  barBg: {
    height: 10,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 6,
    overflow: "hidden",
    position: "relative",
  },
  barFill: {
    height: "100%",
    borderRadius: 6,
  },
  tick: {
    position: "absolute",
    top: 0,
    width: 1,
    height: "100%",
    backgroundColor: Colors.dark.background + "88",
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scaleText: {
    color: Colors.dark.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
