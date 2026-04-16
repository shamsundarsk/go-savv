import React, { useState } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AnimalAvatar from "@/components/AnimalAvatar";
import AddTransactionSheet from "@/components/AddTransactionSheet";
import TransactionItem from "@/components/TransactionItem";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const ANIMAL_HAPPY: Record<string, any> = {
  panda: require("@/assets/images/animals/panda_happy_3d.jpg"),
  cat: require("@/assets/images/animals/cat_happy_3d.jpg"),
  dog: require("@/assets/images/animals/dog_happy_3d.jpg"),
};

const SEGMENT_COUNT = 8;

function getDayName(): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[new Date().getDay()];
}

function getDateStr(): string {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtCurrency(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toFixed(0)}`;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    avatar, dailySpend, dailyGoal, todayTransactions,
    addTransaction, deleteTransaction, selectedAnimal, userName,
  } = useApp();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : 0;

  function handleAdd(amount: number, merchant: string, category: string, type: "debit" | "credit") {
    addTransaction({ amount, merchant, category, type, timestamp: Date.now() });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  const ratio = dailyGoal > 0 ? dailySpend / dailyGoal : 0;
  const filledSegments = Math.min(Math.round(ratio * SEGMENT_COUNT), SEGMENT_COUNT);
  const remaining = Math.max(0, dailyGoal - dailySpend);
  const isOnTrack = ratio <= 1;

  const stateLabel: Record<string, string> = {
    EXCELLENT: "Feeling Great",
    GOOD: "Feeling Good",
    AVERAGE: "Holding On",
    WARNING: "Getting Worried",
    CRITICAL: "Please Help!",
  };

  const getMoodDisplay = (state: string) => {
    switch (state) {
      case "EXCELLENT": return { text: "Happy", icon: "heart", color: Colors.light.secondary };
      case "GOOD": return { text: "Calm", icon: "star", color: Colors.light.primary };
      case "AVERAGE": return { text: "Neutral", icon: "ellipse", color: Colors.light.outline };
      case "WARNING": return { text: "Stressed", icon: "warning", color: Colors.light.error };
      case "CRITICAL": return { text: "Exhausted", icon: "alert-circle", color: Colors.light.error };
      default: return { text: "Happy", icon: "heart", color: Colors.light.secondary };
    }
  };
  const moodDisplay = getMoodDisplay(avatar.state);

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: topPadding, paddingBottom: bottomPadding + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <View style={styles.avatarThumb}>
              <Image
                source={ANIMAL_HAPPY[selectedAnimal]}
                style={styles.avatarThumbImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.logoText}>GoSav</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Feather name="bell" size={22} color={Colors.light.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.greetRow}>
          <View>
            <Text style={styles.greetSub}>Welcome Back</Text>
            <Text style={styles.greetName}>
              Hi, {userName || "there"}!
            </Text>
          </View>
          <View style={styles.dateBox}>
            <Text style={styles.dayText}>{getDayName()}</Text>
            <Text style={styles.dateText}>{getDateStr()}</Text>
          </View>
        </View>

        <View style={styles.bentoGrid}>
          <View style={styles.avatarCard}>
            <AnimalAvatar avatar={avatar} animal={selectedAnimal} size={250} dailySpend={dailySpend} />
            <View style={styles.statusHud}>
              <View>
                <Text style={styles.hudStatusLabel}>Status</Text>
                <Text style={styles.hudStatusValue}>{stateLabel[avatar.state]}</Text>
              </View>
              <View style={styles.hudRight}>
                <Ionicons name={moodDisplay.icon as any} size={18} color={moodDisplay.color} />
                <Text style={styles.hudMood}>{moodDisplay.text}</Text>
              </View>
            </View>
          </View>

          <View style={styles.sideCol}>
            <View style={styles.energyCard}>
              <View style={styles.energyTop}>
                <Ionicons name="flash" size={22} color={Colors.light.secondary} />
                <Text style={styles.energyPct}>{avatar.energy}%</Text>
              </View>
              <Text style={styles.energyLabel}>Energy Level</Text>
              <View style={styles.energyBarBg}>
                <View
                  style={[
                    styles.energyBarFill,
                    { width: `${avatar.energy}%` as any },
                  ]}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.logBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setShowAddSheet(true);
              }}
              activeOpacity={0.8}
            >
              <Feather name="plus-circle" size={28} color={Colors.light.onPrimary} />
              <Text style={styles.logBtnText}>Log{"\n"}Expense</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={styles.progressTitle}>Spending vs Goal</Text>
              <Text style={styles.progressSub}>Daily Limit: {fmtCurrency(dailyGoal)}</Text>
            </View>
            <View style={styles.progressRight}>
              <Text style={styles.spentAmount}>{fmtCurrency(dailySpend)}</Text>
              <Text style={styles.spentLabel}>Spent Today</Text>
            </View>
          </View>

          <View style={styles.segmentRow}>
            {Array.from({ length: SEGMENT_COUNT }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.segment,
                  i < filledSegments
                    ? { backgroundColor: Colors.light.secondary }
                    : { backgroundColor: Colors.light.surfaceContainerHighest },
                  i === 0 && { borderTopLeftRadius: 6, borderBottomLeftRadius: 6 },
                  i === SEGMENT_COUNT - 1 && { borderTopRightRadius: 6, borderBottomRightRadius: 6 },
                ]}
              />
            ))}
          </View>

          <View style={styles.statusRow}>
            <View style={styles.statusRowInner}>
              <Feather
                name={isOnTrack ? "check-circle" : "alert-circle"}
                size={16}
                color={isOnTrack ? Colors.light.secondary : Colors.light.error}
              />
              <Text style={styles.statusRowText}>
                {isOnTrack
                  ? `${fmtCurrency(remaining)} remaining — on track!`
                  : `${fmtCurrency(Math.abs(remaining))} over budget`}
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={Colors.light.outlineVariant} />
          </View>
        </View>

        {todayTransactions.length > 0 && (
          <View style={styles.txCard}>
            <View style={styles.txHeader}>
              <Text style={styles.txTitle}>Today</Text>
              <Text style={styles.txCount}>{todayTransactions.length} transactions</Text>
            </View>
            {todayTransactions.slice(0, 5).map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onDelete={deleteTransaction}
              />
            ))}
          </View>
        )}

        {todayTransactions.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyText}>No transactions today</Text>
            <Text style={styles.emptyHint}>Tap Log Expense to get started</Text>
          </View>
        )}
      </ScrollView>

      <AddTransactionSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        onAdd={handleAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingBottom: 4,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarThumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarThumbImg: {
    width: 36,
    height: 36,
  },
  logoText: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  notifBtn: {
    padding: 6,
  },
  greetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  greetSub: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.secondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  greetName: {
    fontSize: 32,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    letterSpacing: -1,
  },
  dateBox: {
    alignItems: "flex-end",
  },
  dayText: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_500Medium",
    color: Colors.light.outline,
    textTransform: "uppercase",
  },
  dateText: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
  },
  bentoGrid: {
    flexDirection: "row",
    gap: 12,
    height: 280,
  },
  avatarCard: {
    flex: 2,
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: Colors.light.primary,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  statusHud: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "rgba(231,226,212,0.85)",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgba(0,0,0,0.08)",
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hudStatusLabel: {
    fontSize: 9,
    fontFamily: "SpaceGrotesk_700Bold",
    color: "rgba(0,0,0,0.4)",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  hudStatusValue: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
    letterSpacing: -0.3,
  },
  hudRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  hudMood: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
  },
  sideCol: {
    flex: 1,
    gap: 12,
  },
  energyCard: {
    flex: 1,
    backgroundColor: Colors.light.surfaceContainerHigh,
    borderRadius: 12,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.light.primary,
    padding: 14,
    justifyContent: "space-between",
  },
  energyTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  energyPct: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
  },
  energyLabel: {
    fontSize: 9,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  energyBarBg: {
    height: 12,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    overflow: "hidden",
  },
  energyBarFill: {
    height: "100%",
    backgroundColor: Colors.light.secondaryFixed,
    borderRightWidth: 2,
    borderRightColor: Colors.light.primary,
  },
  logBtn: {
    backgroundColor: Colors.light.primary,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.light.primaryContainer,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 14,
  },
  logBtnText: {
    fontSize: 10,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onPrimary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  progressCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    padding: 20,
    gap: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  progressTitle: {
    fontSize: 16,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: -0.3,
  },
  progressSub: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_500Medium",
    color: "rgba(0,0,0,0.4)",
    marginTop: 2,
  },
  progressRight: {
    alignItems: "flex-end",
  },
  spentAmount: {
    fontSize: 22,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.secondary,
  },
  spentLabel: {
    fontSize: 9,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.outline,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 4,
    height: 28,
  },
  segment: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    borderRadius: 4,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  statusRowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusRowText: {
    fontSize: 12,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.onSurface,
  },
  txCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.light.primary,
    padding: 16,
    gap: 4,
  },
  txHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  txTitle: {
    fontSize: 14,
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  txCount: {
    fontSize: 11,
    fontFamily: "SpaceGrotesk_500Medium",
    color: Colors.light.outline,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 36,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "SpaceGrotesk_600SemiBold",
    color: Colors.light.onSurfaceVariant,
  },
  emptyHint: {
    fontSize: 13,
    fontFamily: "SpaceGrotesk_400Regular",
    color: Colors.light.outline,
  },
});
