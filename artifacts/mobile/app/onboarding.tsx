import React, { useRef, useState } from "react";
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const STEPS = [
  {
    title: "Meet your avatar",
    subtitle: "Your spending habits come to life",
    body: "GoSav creates a virtual companion that reflects how you spend. When you're mindful, it thrives. When you overspend, it suffers.",
    emoji: "○  ○\n  —  ",
  },
  {
    title: "Real-time feedback",
    subtitle: "See your money flow visually",
    body: "Every transaction changes your avatar's mood and energy. No more silent spending — your companion reacts instantly.",
    emoji: "^  ^\n◡◡◡",
  },
  {
    title: "Set your daily goal",
    subtitle: "How much do you plan to spend today?",
    body: null,
    emoji: null,
  },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { setDailyGoal, completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [goalText, setGoalText] = useState("1500");
  const fadeAnim = useRef(new Animated.Value(1)).current;

  function transition(nextStep: number) {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: Platform.OS !== "web",
    }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    });
  }

  async function handleNext() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < STEPS.length - 1) {
      transition(step + 1);
    } else {
      const goal = parseFloat(goalText);
      if (!goal || goal <= 0) return;
      await setDailyGoal(goal);
      await completeOnboarding();
      router.replace("/(tabs)");
    }
  }

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0),
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0),
        },
      ]}
    >
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor:
                  i === step ? Colors.dark.tint : Colors.dark.border,
                width: i === step ? 20 : 6,
              },
            ]}
          />
        ))}
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {current.emoji && (
          <View style={styles.avatarPreview}>
            <Text style={styles.previewText}>{current.emoji}</Text>
          </View>
        )}

        <Text style={styles.title}>{current.title}</Text>
        <Text style={styles.subtitle}>{current.subtitle}</Text>
        {current.body && <Text style={styles.body}>{current.body}</Text>}

        {isLast && (
          <View style={styles.goalInput}>
            <View style={styles.goalRow}>
              <Text style={styles.rupee}>₹</Text>
              <TextInput
                style={styles.input}
                value={goalText}
                onChangeText={setGoalText}
                keyboardType="numeric"
                placeholder="1500"
                placeholderTextColor={Colors.dark.textMuted}
                returnKeyType="done"
                selectTextOnFocus
              />
            </View>
            <Text style={styles.goalHint}>
              This is your daily spending limit. You can change it anytime in Settings.
            </Text>
          </View>
        )}
      </Animated.View>

      <TouchableOpacity
        style={[styles.btn, isLast && { backgroundColor: Colors.dark.tint }]}
        onPress={handleNext}
        activeOpacity={0.85}
      >
        <Text style={[styles.btnText, isLast && { color: Colors.dark.background }]}>
          {isLast ? "Start Saving" : "Continue"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingHorizontal: 28,
    justifyContent: "space-between",
    paddingVertical: 40,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
    alignSelf: "center",
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 16,
  },
  avatarPreview: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.dark.tint + "18",
    borderWidth: 2,
    borderColor: Colors.dark.tint,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 8,
  },
  previewText: {
    color: Colors.dark.text,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    lineHeight: 32,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  subtitle: {
    color: Colors.dark.tint,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  body: {
    color: Colors.dark.textSecondary,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 24,
  },
  goalInput: {
    gap: 12,
    marginTop: 16,
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.dark.tint,
    paddingHorizontal: 20,
  },
  rupee: {
    color: Colors.dark.tint,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  input: {
    flex: 1,
    color: Colors.dark.text,
    fontSize: 40,
    fontFamily: "Inter_700Bold",
    paddingVertical: 16,
    paddingLeft: 8,
  },
  goalHint: {
    color: Colors.dark.textMuted,
    fontSize: 13,
    textAlign: "center",
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  btn: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  btnText: {
    color: Colors.dark.text,
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
});
