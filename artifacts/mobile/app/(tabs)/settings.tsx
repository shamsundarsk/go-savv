import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { AnimalType, useApp } from "@/context/AppContext";

const STATE_GUIDE = [
  {
    state: "EXCELLENT",
    label: "Excellent",
    desc: "< 50% of goal",
    color: Colors.dark.excellent,
    mood: "^  ^\n◡◡◡",
  },
  {
    state: "GOOD",
    label: "Good",
    desc: "50–75% of goal",
    color: Colors.dark.good,
    mood: "–  –\n◡◡",
  },
  {
    state: "AVERAGE",
    label: "Average",
    desc: "75–100% of goal",
    color: Colors.dark.average,
    mood: "○  ○\n—",
  },
  {
    state: "WARNING",
    label: "Warning",
    desc: "100–120% of goal",
    color: Colors.dark.warning,
    mood: ">  <\n◠◠",
  },
  {
    state: "CRITICAL",
    label: "Critical",
    desc: "> 120% of goal",
    color: Colors.dark.critical,
    mood: "×  ×\n◠",
  },
];

function formatCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { dailyGoal, setDailyGoal, consistentDays, avatar, transactions, selectedAnimal, setSelectedAnimal } = useApp();
  const [goalText, setGoalText] = useState(String(Math.round(dailyGoal)));
  const [editing, setEditing] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  async function handleSaveGoal() {
    const goal = parseFloat(goalText);
    if (!goal || goal <= 0) {
      Alert.alert("Invalid Goal", "Please enter a valid amount.");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setDailyGoal(goal);
    setEditing(false);
  }

  const stateColor: Record<string, string> = {
    EXCELLENT: Colors.dark.excellent,
    GOOD: Colors.dark.good,
    AVERAGE: Colors.dark.average,
    WARNING: Colors.dark.warning,
    CRITICAL: Colors.dark.critical,
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Daily Spending Goal</Text>
        {editing ? (
          <View style={styles.goalEditRow}>
            <View style={styles.goalInputRow}>
              <Text style={styles.rupeeSign}>₹</Text>
              <TextInput
                style={styles.goalInput}
                value={goalText}
                onChangeText={setGoalText}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={handleSaveGoal}
                autoFocus
                selectTextOnFocus
              />
            </View>
            <View style={styles.goalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setGoalText(String(Math.round(dailyGoal)));
                  setEditing(false);
                }}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveGoal}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.goalDisplay}
            onPress={() => setEditing(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.goalAmount}>{formatCurrency(dailyGoal)}</Text>
            <View style={styles.editHint}>
              <Feather name="edit-2" size={14} color={Colors.dark.tint} />
              <Text style={styles.editHintText}>Tap to edit</Text>
            </View>
          </TouchableOpacity>
        )}
        <Text style={styles.goalNote}>
          Your avatar's mood is calculated against this daily limit.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Choose Your Companion</Text>
        <Text style={styles.cardSubtitle}>
          Your buddy reacts to your spending — happy when you save, sad when you overspend
        </Text>
        <View style={styles.animalGrid}>
          {(
            [
              { key: "panda" as AnimalType, label: "Panda", happy: require("@/assets/images/animals/panda_happy.png"), sad: require("@/assets/images/animals/panda_sad.png") },
              { key: "cat" as AnimalType, label: "Cat", happy: require("@/assets/images/animals/cat_happy.png"), sad: require("@/assets/images/animals/cat_sad.png") },
              { key: "dog" as AnimalType, label: "Dog", happy: require("@/assets/images/animals/dog_happy.png"), sad: require("@/assets/images/animals/dog_sad.png") },
            ]
          ).map((animal) => {
            const isSelected = selectedAnimal === animal.key;
            return (
              <TouchableOpacity
                key={animal.key}
                style={[
                  styles.animalCard,
                  isSelected && {
                    borderColor: Colors.dark.tint,
                    backgroundColor: Colors.dark.tint + "12",
                  },
                ]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedAnimal(animal.key);
                }}
                activeOpacity={0.75}
              >
                <View style={styles.animalPreviewRow}>
                  <Image source={animal.happy} style={styles.animalThumb} resizeMode="contain" />
                  <Image source={animal.sad} style={[styles.animalThumb, { opacity: 0.55 }]} resizeMode="contain" />
                </View>
                <Text style={[styles.animalLabel, isSelected && { color: Colors.dark.tint }]}>
                  {animal.label}
                </Text>
                {isSelected && (
                  <View style={styles.selectedDot}>
                    <Feather name="check" size={10} color={Colors.dark.background} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.animalHint}>
          😊 Happy = under budget &nbsp;·&nbsp; 😐 Calm = on track &nbsp;·&nbsp; 😢 Sad = over budget
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Progress</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: Colors.dark.tint }]}>{consistentDays}</Text>
            <Text style={styles.statLabel}>Good Days</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: stateColor[avatar.state] }]}>
              Stage {avatar.stage}
            </Text>
            <Text style={styles.statLabel}>Evolution</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: Colors.dark.textSecondary }]}>
              {transactions.length}
            </Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Avatar States Guide</Text>
        <Text style={styles.cardSubtitle}>
          Your avatar evolves based on your spend ratio each day
        </Text>
        {STATE_GUIDE.map((g, i) => (
          <View key={g.state} style={[styles.guideRow, i > 0 && styles.guideSep]}>
            <View
              style={[
                styles.guideFace,
                { borderColor: g.color, backgroundColor: g.color + "18" },
              ]}
            >
              <Text style={styles.guideFaceText}>{g.mood}</Text>
            </View>
            <View style={styles.guideInfo}>
              <Text style={[styles.guideLabel, { color: g.color }]}>{g.label}</Text>
              <Text style={styles.guideDesc}>{g.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Evolution Stages</Text>
        <View style={styles.evolutionList}>
          {[
            { stage: 1, label: "Seedling", req: "< 5 good days" },
            { stage: 2, label: "Grower", req: "5+ good days" },
            { stage: 3, label: "Thriver", req: "10+ good days" },
            { stage: 4, label: "Legend", req: "20+ good days" },
          ].map((e) => (
            <View
              key={e.stage}
              style={[
                styles.evoRow,
                avatar.stage === e.stage && { backgroundColor: Colors.dark.tint + "12" },
              ]}
            >
              <View
                style={[
                  styles.evoBadge,
                  { backgroundColor: avatar.stage >= e.stage ? Colors.dark.tint : Colors.dark.border },
                ]}
              >
                <Text style={styles.evoBadgeText}>{e.stage}</Text>
              </View>
              <View style={styles.evoInfo}>
                <Text
                  style={[
                    styles.evoLabel,
                    avatar.stage >= e.stage && { color: Colors.dark.tint },
                  ]}
                >
                  {e.label}
                </Text>
                <Text style={styles.evoReq}>{e.req}</Text>
              </View>
              {avatar.stage === e.stage && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentBadgeText}>You</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.version}>GoSav v1.0 — Built with love for mindful spending</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },
  pageTitle: {
    color: Colors.dark.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  card: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    gap: 14,
  },
  cardTitle: {
    color: Colors.dark.text,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  cardSubtitle: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
  },
  goalDisplay: {
    gap: 4,
  },
  goalAmount: {
    color: Colors.dark.text,
    fontSize: 38,
    fontFamily: "Inter_700Bold",
  },
  editHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editHintText: {
    color: Colors.dark.tint,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  goalNote: {
    color: Colors.dark.textMuted,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  goalEditRow: {
    gap: 12,
  },
  goalInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.dark.tint,
    paddingHorizontal: 16,
  },
  rupeeSign: {
    color: Colors.dark.tint,
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  goalInput: {
    flex: 1,
    color: Colors.dark.text,
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    paddingVertical: 12,
    paddingLeft: 8,
  },
  goalBtns: {
    flexDirection: "row",
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    alignItems: "center",
  },
  cancelBtnText: {
    color: Colors.dark.textSecondary,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.dark.tint,
    alignItems: "center",
  },
  saveBtnText: {
    color: Colors.dark.background,
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    color: Colors.dark.text,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    color: Colors.dark.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  guideRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 8,
  },
  guideSep: {
    borderTopWidth: 1,
    borderTopColor: Colors.dark.border,
  },
  guideFace: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  guideFaceText: {
    color: Colors.dark.text,
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    lineHeight: 16,
  },
  guideInfo: {
    gap: 2,
  },
  guideLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  guideDesc: {
    color: Colors.dark.textMuted,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  evolutionList: {
    gap: 8,
  },
  evoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 12,
  },
  evoBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  evoBadgeText: {
    color: Colors.dark.background,
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  evoInfo: {
    flex: 1,
    gap: 2,
  },
  evoLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  evoReq: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  currentBadge: {
    backgroundColor: Colors.dark.tint + "22",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.dark.tint,
  },
  currentBadgeText: {
    color: Colors.dark.tint,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  version: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingTop: 8,
  },
  animalGrid: {
    flexDirection: "row",
    gap: 10,
  },
  animalCard: {
    flex: 1,
    backgroundColor: Colors.dark.surfaceElevated,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.dark.border,
    padding: 10,
    alignItems: "center",
    gap: 6,
    position: "relative",
  },
  animalPreviewRow: {
    flexDirection: "row",
    gap: 2,
  },
  animalThumb: {
    width: 44,
    height: 44,
  },
  animalLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  selectedDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.dark.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  animalHint: {
    color: Colors.dark.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
});
