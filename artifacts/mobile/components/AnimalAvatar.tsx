import React, { useEffect, useRef } from "react";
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

interface Props {
  avatar: AvatarData;
  animal: AnimalType;
  size?: number;
}

export default function AnimalAvatar({ avatar, animal, size = 140 }: Props) {
  const moodTier = getMoodTier(avatar.state);
  const image = ANIMAL_IMAGES[animal][moodTier];

  const bounceAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const speed =
      avatar.energyBehavior === "active" ? 1200
        : avatar.energyBehavior === "normal" ? 1800
        : avatar.energyBehavior === "slow" ? 2800
        : 4000;

    const bounce = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: moodTier === "sad" ? 4 : -8,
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
          toValue: moodTier === "sad" ? 0.96 : 1.04,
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
        transform: [{ translateY: bounceAnim }, { scale: scaleAnim }],
      }}
    >
      <Image
        source={image}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
    </Animated.View>
  );
}
