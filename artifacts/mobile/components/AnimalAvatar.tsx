import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import Colors from "@/constants/colors";
import type { AvatarData } from "@/context/AppContext";

export type AnimalType = "panda" | "cat" | "dog";

type MoodTier = "happy" | "calm" | "neutral" | "stressed" | "exhausted";

const ANIMAL_IMAGES: Record<AnimalType, Record<MoodTier, any>> = {
  panda: {
    happy: require("@/assets/images/animals/panda_happy_3d.jpg"),
    calm: require("@/assets/images/animals/panda_calm_3d.jpg"),
    neutral: require("@/assets/images/animals/panda_neutral_3d.jpg"),
    stressed: require("@/assets/images/animals/panda_stressed_3d.jpg"),
    exhausted: require("@/assets/images/animals/panda_exhausted_3d.jpg"),
  },
  cat: {
    happy: require("@/assets/images/animals/cat_happy_3d.jpg"),
    calm: require("@/assets/images/animals/cat_calm_3d.jpg"),
    neutral: require("@/assets/images/animals/cat_neutral_3d.jpg"),
    stressed: require("@/assets/images/animals/cat_stressed_3d.jpg"),
    exhausted: require("@/assets/images/animals/cat_exhausted_3d.jpg"),
  },
  dog: {
    happy: require("@/assets/images/animals/dog_happy_3d.jpg"),
    calm: require("@/assets/images/animals/dog_calm_3d.jpg"),
    neutral: require("@/assets/images/animals/dog_neutral_3d.jpg"),
    stressed: require("@/assets/images/animals/dog_stressed_3d.jpg"),
    exhausted: require("@/assets/images/animals/dog_exhausted_3d.jpg"),
  },
};

function getMoodTier(state: AvatarData["state"]): MoodTier {
  if (state === "EXCELLENT") return "happy";
  if (state === "GOOD") return "calm";
  if (state === "AVERAGE") return "neutral";
  if (state === "WARNING") return "stressed";
  return "exhausted";
}

interface Props {
  avatar: AvatarData;
  animal: AnimalType;
  size?: number;
  dailySpend?: number;
}

export default function AnimalAvatar({ avatar, animal, size = 140, dailySpend = 0 }: Props) {
  const moodTier = getMoodTier(avatar.state);
  const image = ANIMAL_IMAGES[animal][moodTier];

  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const prevSpend = useRef(dailySpend);

  useEffect(() => {
    // Trigger spend reaction
    if (dailySpend > prevSpend.current && dailySpend > 0) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 15, duration: 50, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(shakeAnim, { toValue: -15, duration: 50, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: Platform.OS !== "web" }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: Platform.OS !== "web" }),
      ]).start();
    }
    prevSpend.current = dailySpend;
  }, [dailySpend, shakeAnim]);

  useEffect(() => {
    const speed =
      avatar.energyBehavior === "active" ? 1200
        : avatar.energyBehavior === "normal" ? 1800
        : avatar.energyBehavior === "slow" ? 2800
        : 4000;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: moodTier === "exhausted" || moodTier === "stressed" ? 4 : -8,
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
          toValue: moodTier === "exhausted" || moodTier === "stressed" ? 0.96 : 1.04,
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

    bounce.start();
    scale.start();
    return () => { bounce.stop(); scale.stop(); };
  }, [avatar.energyBehavior, moodTier]);

  return (
    <Animated.View
      style={{
        position: "absolute",
        width: "115%",
        height: "115%",
        justifyContent: "center",
        alignItems: "center",
        transform: [
          { translateY: bounceAnim },
          { scale: scaleAnim },
          { translateX: shakeAnim }
        ],
      }}
    >
      <Image
        source={image}
        style={{ width: "100%", height: "100%" }}
        resizeMode="cover"
      />
    </Animated.View>
  );
}
