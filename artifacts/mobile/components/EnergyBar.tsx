import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

interface Props {
  energy: number;
  state: AvatarData["state"];
}

export default function EnergyBar({ energy, state }: Props) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const isLow = energy < 40;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: energy / 100,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [energy]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Energy Level</Text>
        <Text style={[styles.value, { color: isLow ? Colors.light.error : Colors.light.secondary }]}>
          {energy}%
        </Text>
      </View>
      <View style={styles.barBg}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: isLow ? Colors.light.error : Colors.light.secondaryFixed,
              width: widthAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", "100%"],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.scaleRow}>
        <Text style={styles.scaleText}>Weak</Text>
        <Text style={styles.scaleText}>Active</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  value: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
  },
  barBg: {
    height: 14,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRightWidth: 2,
    borderRightColor: Colors.light.primary,
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scaleText: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.outline,
  },
});
