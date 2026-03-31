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

const ANIMALS: { key: AnimalType; label: string; happy: any; sad: any }[] = [
  {
    key: "panda",
    label: "Panda",
    happy: require("@/assets/images/animals/panda_happy.png"),
    sad: require("@/assets/images/animals/panda_sad.png"),
  },
  {
    key: "cat",
    label: "Lucky Cat",
    happy: require("@/assets/images/animals/cat_happy.png"),
    sad: require("@/assets/images/animals/cat_sad.png"),
  },
  {
    key: "dog",
    label: "Pup",
    happy: require("@/assets/images/animals/dog_happy.png"),
    sad: require("@/assets/images/animals/dog_sad.png"),
  },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    dailyGoal, setDailyGoal, consistentDays, transactions,
    selectedAnimal, setSelectedAnimal, userName, setUserName,
  } = useApp();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  const [goalText, setGoalText] = useState(String(Math.round(dailyGoal)));
  const [nameText, setNameText] = useState(userName || "");
  const [editingGoal, setEditingGoal] = useState(false);
  const [editingName, setEditingName] = useState(false);

  function saveGoal() {
    const v = parseFloat(goalText);
    if (!v || v <= 0) return;
    setDailyGoal(v);
    setEditingGoal(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function saveName() {
    if (nameText.trim()) {
      setUserName(nameText.trim());
    }
    setEditingName(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  const totalSpent = transactions.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0);

  return (
    <View style={[styles.root, { paddingTop: topPadding }]}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>GoSav</Text>
        <TouchableOpacity style={styles.notifBtn}>
          <Feather name="bell" size={22} color={Colors.light.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding + 120 }]}
      >
        <View style={styles.titleSection}>
          <Text style={styles.pageTitle}>Settings</Text>
          <View style={styles.titleUnderline} />
        </View>

        <View style={styles.menuList}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setEditingGoal(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: Colors.light.secondaryContainer }]}>
              <Feather name="target" size={20} color={Colors.light.primary} />
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuCategory}>Configuration</Text>
              <Text style={styles.menuLabel}>Change Daily Goal</Text>
            </View>
            <Feather name="chevron-right" size={20} color={Colors.light.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setEditingName(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: Colors.light.surfaceContainerHighest }]}>
              <Feather name="user" size={20} color={Colors.light.primary} />
            </View>
            <View style={styles.menuText}>
              <Text style={styles.menuCategory}>Identity</Text>
              <Text style={styles.menuLabel}>Your Name: {userName || "Not set"}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={Colors.light.primary} />
          </TouchableOpacity>
        </View>

        {editingGoal && (
          <View style={styles.editCard}>
            <Text style={styles.editLabel}>Daily Spending Goal</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.editInput}
                value={goalText}
                onChangeText={setGoalText}
                keyboardType="numeric"
                placeholder={String(Math.round(dailyGoal))}
                placeholderTextColor={Colors.light.outlineVariant}
                autoFocus
              />
              <Feather name="dollar-sign" size={18} color={Colors.light.outline} style={styles.inputIcon} />
            </View>
            <View style={styles.editActions}>
              <View style={styles.autoSaveRow}>
                <View style={styles.autoSaveDot} />
                <Text style={styles.autoSaveText}>Auto-save Enabled</Text>
              </View>
              <TouchableOpacity style={styles.saveBtn} onPress={saveGoal}>
                <Text style={styles.saveBtnText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {editingName && (
          <View style={styles.editCard}>
            <Text style={styles.editLabel}>Your Name</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.editInput}
                value={nameText}
                onChangeText={setNameText}
                placeholder="Enter your name..."
                placeholderTextColor={Colors.light.outlineVariant}
                autoFocus
                autoCapitalize="words"
              />
              <Feather name="user" size={18} color={Colors.light.outline} style={styles.inputIcon} />
            </View>
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.saveBtn} onPress={saveName}>
                <Text style={styles.saveBtnText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.companionCard}>
          <Text style={styles.sectionTitle}>Choose Your Companion</Text>
          <Text style={styles.sectionSub}>Your buddy reacts to your spending — happy when you save, sad when you overspend</Text>
          <View style={styles.animalGrid}>
            {ANIMALS.map((a) => {
              const active = selectedAnimal === a.key;
              return (
                <TouchableOpacity
                  key={a.key}
                  style={[styles.animalCard, active && styles.animalCardActive]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedAnimal(a.key);
                  }}
                  activeOpacity={0.75}
                >
                  {active && (
                    <View style={styles.checkDot}>
                      <Feather name="check" size={9} color={Colors.light.onPrimary} />
                    </View>
                  )}
                  <View style={styles.animalPreviewRow}>
                    <Image source={a.happy} style={styles.animalThumb} resizeMode="contain" />
                    <Image source={a.sad} style={[styles.animalThumb, { opacity: 0.5 }]} resizeMode="contain" />
                  </View>
                  <Text style={[styles.animalLabel, active && { color: Colors.light.secondary }]}>
                    {a.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.animalHint}>😊 Happy = under budget · 😢 Sad = over budget</Text>
        </View>

        <View style={styles.statsCard}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: Colors.light.secondary }]}>{consistentDays}</Text>
              <Text style={styles.statLabel}>Good Days</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{transactions.length}</Text>
              <Text style={styles.statLabel}>Transactions</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: Colors.light.error }]}>
                ${Math.round(totalSpent)}
              </Text>
              <Text style={styles.statLabel}>Total Spent</Text>
            </View>
          </View>
        </View>

        <View style={styles.decoCard}>
          <Text style={styles.decoText}>Nurturing your wealth,{"\n"}one pixel at a time.</Text>
        </View>

        <Text style={styles.version}>v1.0 · Low Res Luxury</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 4,
    paddingTop: 8,
  },
  logo: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  notifBtn: { padding: 6 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  titleSection: {
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 36,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: -1,
    textTransform: "uppercase",
  },
  titleUnderline: {
    width: 40,
    height: 3,
    backgroundColor: Colors.light.secondary,
    marginTop: 4,
  },
  menuList: {
    gap: 12,
  },
  menuItem: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  menuIcon: {
    width: 46,
    height: 46,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  menuText: { flex: 1 },
  menuCategory: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.outline,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  menuLabel: {
    fontSize: 16,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: -0.3,
  },
  editCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    padding: 20,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  editLabel: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  inputWrapper: {
    position: "relative",
  },
  editInput: {
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderRadius: 10,
    padding: 14,
    paddingRight: 44,
    fontSize: 16,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
  },
  inputIcon: {
    position: "absolute",
    right: 14,
    top: 16,
  },
  editActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  autoSaveRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  autoSaveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.secondary,
  },
  autoSaveText: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  saveBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  saveBtnText: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onPrimary,
    letterSpacing: 1,
  },
  companionCard: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: -0.3,
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.onSurfaceVariant,
    lineHeight: 18,
  },
  animalGrid: {
    flexDirection: "row",
    gap: 10,
  },
  animalCard: {
    flex: 1,
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    padding: 10,
    alignItems: "center",
    gap: 6,
    position: "relative",
  },
  animalCardActive: {
    borderColor: Colors.light.secondary,
    backgroundColor: "#E0F5EC",
  },
  checkDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.light.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  animalPreviewRow: {
    flexDirection: "row",
    gap: 2,
  },
  animalThumb: {
    width: 40,
    height: 40,
  },
  animalLabel: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  animalHint: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.outline,
    textAlign: "center",
  },
  statsCard: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    padding: 16,
    gap: 12,
  },
  statsGrid: {
    flexDirection: "row",
    alignItems: "center",
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_500Medium",
    color: Colors.light.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 2,
    height: 40,
    backgroundColor: Colors.light.surfaceContainerHighest,
  },
  decoCard: {
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 100,
  },
  decoText: {
    fontSize: 18,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: -0.5,
    lineHeight: 26,
  },
  version: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_400Regular",
    color: "rgba(0,0,0,0.3)",
    textAlign: "center",
    letterSpacing: 1,
    textTransform: "uppercase",
    paddingBottom: 8,
  },
});
