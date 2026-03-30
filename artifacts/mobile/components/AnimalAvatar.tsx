import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

export type AnimalType = "panda" | "cat" | "dog";

type MoodTier = "happy" | "neutral" | "sad";

const ANIMAL_IMAGES: Record<AnimalType, Record<MoodTier, any>> = {
  panda: {
    happy: require("@/assets/images/animals/panda_happy.png"),
    neutral: require("@/assets/images/animals/panda_neutral.png"),
    sad: require("@/assets/images/animals/panda_sad.png"),
  },
  cat: {
    happy: require("@/assets/images/animals/cat_happy.png"),
    neutral: require("@/assets/images/animals/cat_neutral.png"),
    sad: require("@/assets/images/animals/cat_sad.png"),
  },
  dog: {
    happy: require("@/assets/images/animals/dog_happy.png"),
    neutral: require("@/assets/images/animals/dog_neutral.png"),
    sad: require("@/assets/images/animals/dog_sad.png"),
  },
};

function getMoodTier(state: AvatarData["state"]): MoodTier {
  if (state === "EXCELLENT" || state === "GOOD") return "happy";
  if (state === "AVERAGE") return "neutral";
  return "sad";
}

const STATE_COLORS: Record<AvatarData["state"], string> = {
  EXCELLENT: Colors.dark.excellent,
  GOOD: Colors.dark.good,
  AVERAGE: Colors.dark.average,
  WARNING: Colors.dark.warning,
  CRITICAL: Colors.dark.critical,
};

const STATE_LABELS: Record<AvatarData["state"], string> = {
  EXCELLENT: "Thriving",
  GOOD: "Feeling Good",
  AVERAGE: "Holding On",
  WARNING: "Getting Worried",
  CRITICAL: "Please Help",
};

const ENV_BG: Record<AvatarData["environment"], string> = {
  park: "#0D2B1E",
  room: "#1A1F3A",
  workspace: "#1E1A0D",
  cloudy: "#1A1520",
  storm: "#0D0A0A",
};

const ENV_PARTICLE: Record<AvatarData["environment"], string | null> = {
  park: "🌿",
  room: null,
  workspace: null,
  cloudy: "☁️",
  storm: "⚡",
};

interface Props {
  avatar: AvatarData;
  animal: AnimalType;
  size?: number;
}

export default function AnimalAvatar({ avatar, animal, size = 160 }: Props) {
  const moodTier = getMoodTier(avatar.state);
  const image = ANIMAL_IMAGES[animal][moodTier];
  const color = STATE_COLORS[avatar.state];
  const envBg = ENV_BG[avatar.environment];
  const particle = ENV_PARTICLE[avatar.environment];

  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;
  const particleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const speed =
      avatar.energyBehavior === "active"
        ? 1200
        : avatar.energyBehavior === "normal"
        ? 1800
        : avatar.energyBehavior === "slow"
        ? 2800
        : 4000;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: moodTier === "sad" ? 3 : -10,
          duration: speed * 0.45,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: speed * 0.55,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    const scale = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: moodTier === "sad" ? 0.94 : 1.05,
          duration: speed * 0.5,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(scaleAnim, {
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
          toValue: 0.9,
          duration: speed * 1.2,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: speed * 1.2,
          useNativeDriver: false,
        }),
      ])
    );

    const particle = Animated.loop(
      Animated.sequence([
        Animated.timing(particleAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(particleAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    bounce.start();
    scale.start();
    glow.start();
    particle.start();

    return () => {
      bounce.stop();
      scale.stop();
      glow.stop();
      particle.stop();
    };
  }, [avatar.energyBehavior, moodTier]);

  const stageIndicators = [1, 2, 3, 4];
  const containerSize = size + 80;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.envBubble,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
            backgroundColor: envBg,
            borderColor: color + "55",
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glowRing,
            {
              width: containerSize - 10,
              height: containerSize - 10,
              borderRadius: (containerSize - 10) / 2,
              borderColor: color,
              opacity: glowAnim,
            },
          ]}
        />

        {particle && (
          <Animated.Text
            style={[
              styles.particle,
              {
                opacity: particleAnim.interpolate({
                  inputRange: [0, 0.3, 0.7, 1],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateY: particleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, -60],
                    }),
                  },
                ],
              },
            ]}
          >
            {particle}
          </Animated.Text>
        )}

        <Animated.View
          style={{
            transform: [
              { translateY: bounceAnim },
              { scale: scaleAnim },
            ],
          }}
        >
          <Image
            source={image}
            style={[
              styles.animalImage,
              {
                width: size,
                height: size,
                tintColor: undefined,
              },
            ]}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      <View style={styles.badgeRow}>
        <View
          style={[
            styles.stateBadge,
            { backgroundColor: color + "20", borderColor: color },
          ]}
        >
          <Text style={[styles.stateText, { color }]}>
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
                backgroundColor: s <= avatar.stage ? color : Colors.dark.border,
                width: s === avatar.stage ? 12 : 6,
                height: s === avatar.stage ? 12 : 6,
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
  wrapper: {
    alignItems: "center",
    gap: 14,
  },
  envBubble: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    overflow: "hidden",
  },
  glowRing: {
    position: "absolute",
    borderWidth: 1.5,
  },
  animalImage: {
    borderRadius: 8,
  },
  particle: {
    position: "absolute",
    fontSize: 20,
    top: "50%",
    left: "30%",
  },
  badgeRow: {
    alignItems: "center",
  },
  stateBadge: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 22,
    borderWidth: 1,
  },
  stateText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stageDot: {
    borderRadius: 8,
  },
  stageLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginLeft: 4,
  },
});
