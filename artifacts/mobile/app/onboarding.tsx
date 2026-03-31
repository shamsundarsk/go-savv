import React, { useRef, useState } from "react";
import {
  Animated,
  Image,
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
import { AnimalType, useApp } from "@/context/AppContext";

const ANIMALS: { key: AnimalType; label: string; happy: any; neutral: any; sad: any }[] = [
  {
    key: "panda",
    label: "Pixel Panda",
    happy: require("@/assets/images/animals/panda_happy.png"),
    neutral: require("@/assets/images/animals/panda_neutral.png"),
    sad: require("@/assets/images/animals/panda_sad.png"),
  },
  {
    key: "cat",
    label: "Lucky Cat",
    happy: require("@/assets/images/animals/cat_happy.png"),
    neutral: require("@/assets/images/animals/cat_neutral.png"),
    sad: require("@/assets/images/animals/cat_sad.png"),
  },
  {
    key: "dog",
    label: "Good Pup",
    happy: require("@/assets/images/animals/dog_happy.png"),
    neutral: require("@/assets/images/animals/dog_neutral.png"),
    sad: require("@/assets/images/animals/dog_sad.png"),
  },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { setDailyGoal, completeOnboarding, setSelectedAnimal, setUserName } = useApp();
  const [step, setStep] = useState(0);
  const [nameText, setNameText] = useState("");
  const [goalText, setGoalText] = useState("50");
  const [chosenAnimal, setChosenAnimal] = useState<AnimalType>("panda");
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  function transition(nextStep: number) {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 160,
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
    if (step === 0) {
      if (!nameText.trim()) return;
      transition(1);
    } else if (step === 1) {
      const goal = parseFloat(goalText);
      if (!goal || goal <= 0) return;
      transition(2);
    } else {
      const goal = parseFloat(goalText);
      await setUserName(nameText.trim());
      await setDailyGoal(goal);
      await setSelectedAnimal(chosenAnimal);
      await completeOnboarding();
      router.replace("/(tabs)");
    }
  }

  const selectedAnimalData = ANIMALS.find((a) => a.key === chosenAnimal) ?? ANIMALS[0];

  return (
    <View style={[styles.container, { paddingTop: topPad, paddingBottom: botPad + 16 }]}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>GoSav</Text>
        <View style={styles.personIcon}>
          <Text style={styles.personEmoji}>👤</Text>
        </View>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {step === 0 && (
          <View style={styles.stepContent}>
            <View style={styles.decoGrid}>
              <View style={styles.decoBlock} /><View style={styles.decoBlockOutline} />
              <View style={styles.decoBlockOutline} /><View style={styles.decoBlock} />
            </View>
            <View style={styles.titleBlock}>
              <Text style={styles.stepTitle}>What's Your{"\n"}Name?</Text>
              <Text style={styles.stepSub}>Let's personalize your savings journey.</Text>
            </View>
            <View style={styles.inputBlock}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <View style={styles.inputShell}>
                <TextInput
                  style={styles.bigInput}
                  value={nameText}
                  onChangeText={setNameText}
                  placeholder="Enter name..."
                  placeholderTextColor={Colors.light.outlineVariant}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={handleNext}
                />
              </View>
            </View>
            <View style={styles.petPreview}>
              <Image source={selectedAnimalData.happy} style={styles.petImg} resizeMode="contain" />
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContent}>
            <View style={styles.titleBlock}>
              <Text style={styles.stepTitle}>Daily{"\n"}Spending Goal?</Text>
              <Text style={styles.stepSub}>Set your daily budget limit.</Text>
            </View>
            <View style={styles.inputBlock}>
              <Text style={styles.inputLabel}>Daily Limit ($)</Text>
              <View style={styles.inputShell}>
                <TextInput
                  style={styles.bigInput}
                  value={goalText}
                  onChangeText={setGoalText}
                  keyboardType="numeric"
                  placeholder="50"
                  placeholderTextColor={Colors.light.outlineVariant}
                  returnKeyType="done"
                  selectTextOnFocus
                  onSubmitEditing={handleNext}
                />
              </View>
            </View>
            <Text style={styles.goalHint}>
              You can change this anytime in Settings.
            </Text>
            <View style={styles.petPreview}>
              <Image source={selectedAnimalData.happy} style={styles.petImg} resizeMode="contain" />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <View style={styles.titleBlock}>
              <Text style={styles.stepTitle}>Choose Your{"\n"}Companion</Text>
              <Text style={styles.stepSub}>Select a friend to help you save.</Text>
            </View>
            <View style={styles.bigPreviewCard}>
              <View style={styles.dotGrid} />
              <Image source={selectedAnimalData.happy} style={styles.bigPreviewImg} resizeMode="contain" />
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>LVL 1</Text>
              </View>
              <View style={styles.namePill}>
                <Text style={styles.namePillText}>{selectedAnimalData.label}</Text>
              </View>
            </View>
            <View style={styles.animalRow}>
              {ANIMALS.map((a) => {
                const active = chosenAnimal === a.key;
                return (
                  <TouchableOpacity
                    key={a.key}
                    style={[styles.animalOption, active && styles.animalOptionActive]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setChosenAnimal(a.key);
                    }}
                    activeOpacity={0.75}
                  >
                    <Image source={a.happy} style={styles.animalOptionImg} resizeMode="contain" />
                    <Text style={[styles.animalOptionLabel, active && { color: Colors.light.secondary }]}>
                      {a.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </Animated.View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.nextBtn,
            (step === 0 && !nameText.trim()) || (step === 1 && !goalText.trim())
              ? { opacity: 0.5 }
              : {},
          ]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={styles.nextBtnText}>
            {step === 2 ? "Start Saving" : "Next"}
          </Text>
          <Text style={styles.nextArrow}>→</Text>
        </TouchableOpacity>

        <View style={styles.dots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === step ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  logo: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  personIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  personEmoji: { fontSize: 16 },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  stepContent: {
    gap: 24,
  },
  decoGrid: {
    flexDirection: "row",
    gap: 6,
    opacity: 0.12,
  },
  decoBlock: {
    width: 10,
    height: 10,
    backgroundColor: Colors.light.primary,
  },
  decoBlockOutline: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.primary,
  },
  titleBlock: {
    gap: 8,
  },
  stepTitle: {
    fontSize: 40,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: -1.5,
    lineHeight: 46,
  },
  stepSub: {
    fontSize: 16,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.onSurfaceVariant,
  },
  inputBlock: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  inputShell: {
    borderWidth: 4,
    borderColor: Colors.light.primary,
    borderRadius: 12,
    backgroundColor: Colors.light.surfaceContainerLowest,
    position: "relative",
  },
  bigInput: {
    fontSize: 24,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    padding: 20,
    paddingVertical: 18,
  },
  goalHint: {
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.outline,
    textAlign: "center",
    marginTop: -8,
  },
  petPreview: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.secondaryContainer,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    padding: 16,
    width: 120,
    height: 120,
    alignSelf: "center",
  },
  petImg: {
    width: 88,
    height: 88,
  },
  bigPreviewCard: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
    height: 200,
    position: "relative",
    overflow: "hidden",
  },
  dotGrid: {
    position: "absolute",
    inset: 0,
    opacity: 0.06,
    backgroundColor: Colors.light.primary,
  },
  bigPreviewImg: {
    width: 130,
    height: 130,
  },
  levelBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(254,249,234,0.85)",
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  levelText: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: 0.5,
  },
  namePill: {
    position: "absolute",
    bottom: 12,
    backgroundColor: Colors.light.secondary,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
  },
  namePillText: {
    fontSize: 13,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  animalRow: {
    flexDirection: "row",
    gap: 10,
  },
  animalOption: {
    flex: 1,
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: Colors.light.primary,
    paddingVertical: 12,
    alignItems: "center",
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  animalOptionActive: {
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
    backgroundColor: Colors.light.secondaryContainer,
  },
  animalOptionImg: {
    width: 64,
    height: 64,
  },
  animalOptionLabel: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  footer: {
    gap: 20,
    paddingTop: 16,
  },
  nextBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Colors.light.secondary,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  nextBtnText: {
    fontSize: 18,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onPrimary,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  nextArrow: {
    fontSize: 18,
    color: Colors.light.onPrimary,
    fontFamily: "SpaceGrotesk_700Bold",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 28,
    backgroundColor: Colors.light.secondary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: Colors.light.surfaceContainerHighest,
  },
});
