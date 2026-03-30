import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

interface Props {
  avatar: AvatarData;
  size?: number;
}

const MOOD_FACES: Record<AvatarData["mood"], { eyes: string; mouth: string; color: string }> = {
  HAPPY: { eyes: "^  ^", mouth: "◡◡◡", color: Colors.dark.excellent },
  CALM: { eyes: "–  –", mouth: "◡◡", color: Colors.dark.good },
  NEUTRAL: { eyes: "○  ○", mouth: "—", color: Colors.dark.average },
  STRESSED: { eyes: ">  <", mouth: "◠◠", color: Colors.dark.warning },
  EXHAUSTED: { eyes: "×  ×", mouth: "◠", color: Colors.dark.critical },
};

const ENV_COLORS: Record<AvatarData["environment"], { bg: string; accent: string }> = {
  park: { bg: Colors.dark.park, accent: "#1A5C3A" },
  room: { bg: Colors.dark.room, accent: "#1E2A4A" },
  workspace: { bg: Colors.dark.workspace, accent: "#3A3010" },
  cloudy: { bg: Colors.dark.cloudy, accent: "#2A1A30" },
  storm: { bg: Colors.dark.storm, accent: "#1A0A0A" },
};

const STATE_LABELS: Record<AvatarData["state"], string> = {
  EXCELLENT: "Thriving",
  GOOD: "Calm",
  AVERAGE: "Steady",
  WARNING: "Strained",
  CRITICAL: "Exhausted",
};

export default function AvatarDisplay({ avatar, size = 160 }: Props) {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  const face = MOOD_FACES[avatar.mood];
  const envColor = ENV_COLORS[avatar.environment];

  useEffect(() => {
    const speed =
      avatar.energyBehavior === "active"
        ? 1000
        : avatar.energyBehavior === "normal"
        ? 1600
        : avatar.energyBehavior === "slow"
        ? 2400
        : 3600;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -8,
          duration: speed * 0.4,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: speed * 0.6,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: avatar.energyBehavior === "weak" ? 0.92 : 1.04,
          duration: speed * 0.5,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: speed * 0.5,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.8,
          duration: speed,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: speed,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );

    bounce.start();
    pulse.start();
    glow.start();

    return () => {
      bounce.stop();
      pulse.stop();
      glow.stop();
    };
  }, [avatar.energyBehavior, avatar.mood]);

  const stageIndicators = Array.from({ length: 4 }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.environment,
          {
            backgroundColor: envColor.bg,
            width: size + 80,
            height: size + 80,
            borderRadius: (size + 80) / 2,
            borderColor: envColor.accent,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glowRing,
            {
              width: size + 40,
              height: size + 40,
              borderRadius: (size + 40) / 2,
              borderColor: face.color,
              opacity: glowAnim,
            },
          ]}
        />

        <Animated.View
          style={[
            styles.avatarBody,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: face.color + "22",
              borderColor: face.color,
              transform: [
                { translateY: bounceAnim },
                { scale: pulseAnim },
              ],
            },
          ]}
        >
          <Text style={[styles.eyesText, { fontSize: size * 0.18 }]}>
            {face.eyes}
          </Text>
          <Text style={[styles.mouthText, { fontSize: size * 0.16 }]}>
            {face.mouth}
          </Text>
        </Animated.View>
      </View>

      <View style={styles.stateRow}>
        <View style={[styles.stateBadge, { backgroundColor: face.color + "22", borderColor: face.color }]}>
          <Text style={[styles.stateLabel, { color: face.color }]}>
            {STATE_LABELS[avatar.state]}
          </Text>
        </View>
      </View>

      <View style={styles.stageRow}>
        {stageIndicators.map((s) => (
          <View
            key={s}
            style={[
              styles.stageDot,
              {
                backgroundColor:
                  s <= avatar.stage ? face.color : Colors.dark.border,
                width: s === avatar.stage ? 10 : 6,
                height: s === avatar.stage ? 10 : 6,
              },
            ]}
          />
        ))}
        <Text style={styles.stageLabel}>Stage {avatar.stage}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 16,
  },
  environment: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    position: "relative",
  },
  glowRing: {
    position: "absolute",
    borderWidth: 2,
  },
  avatarBody: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    gap: 4,
  },
  eyesText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    letterSpacing: 4,
  },
  mouthText: {
    color: "#FFFFFF",
    fontFamily: "Inter_500Medium",
    letterSpacing: 2,
  },
  stateRow: {
    alignItems: "center",
  },
  stateBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  stateLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
  },
  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stageDot: {
    borderRadius: 10,
  },
  stageLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
  },
});
