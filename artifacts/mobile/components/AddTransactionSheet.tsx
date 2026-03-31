import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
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

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (amount: number, merchant: string, category: string, type: "debit" | "credit") => void;
}

const CATEGORIES = [
  { key: "food", label: "Food", icon: "coffee" },
  { key: "transport", label: "Travel", icon: "navigation" },
  { key: "shopping", label: "Shop", icon: "shopping-bag" },
  { key: "entertainment", label: "Fun", icon: "music" },
  { key: "health", label: "Health", icon: "heart" },
  { key: "utilities", label: "Bills", icon: "zap" },
  { key: "other", label: "Other", icon: "circle" },
];

export default function AddTransactionSheet({ visible, onClose, onAdd }: Props) {
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState("food");
  const [type, setType] = useState<"debit" | "credit">("debit");

  function handleAdd() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert("Invalid Amount", "Enter a valid amount."); return; }
    if (!merchant.trim()) { Alert.alert("Missing Merchant", "Enter a merchant name."); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAdd(amt, merchant.trim(), category, type);
    setAmount(""); setMerchant(""); setCategory("food"); setType("debit");
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Add Transaction</Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={22} color={Colors.light.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          <View style={styles.typeToggle}>
            {(["debit", "credit"] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, type === t && (t === "debit" ? styles.typeBtnDebitActive : styles.typeBtnCreditActive)]}
                onPress={() => setType(t)}
              >
                <Feather
                  name={t === "debit" ? "arrow-up-circle" : "arrow-down-circle"}
                  size={16}
                  color={type === t ? (t === "debit" ? Colors.light.error : Colors.light.secondary) : Colors.light.outline}
                />
                <Text style={[styles.typeBtnText, type === t && { color: t === "debit" ? Colors.light.error : Colors.light.secondary, fontFamily: "SpaceGrotesk_700Bold" }]}>
                  {t === "debit" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Amount ($)</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={Colors.light.outlineVariant}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Merchant / Description</Text>
            <TextInput
              style={styles.input}
              value={merchant}
              onChangeText={setMerchant}
              placeholder="e.g. Coffee shop, Grocery..."
              placeholderTextColor={Colors.light.outlineVariant}
              returnKeyType="done"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catBtn, category === cat.key && styles.catBtnActive]}
                  onPress={() => setCategory(cat.key)}
                >
                  <Feather name={cat.icon as any} size={13} color={category === cat.key ? Colors.light.secondary : Colors.light.outline} />
                  <Text style={[styles.catLabel, category === cat.key && { color: Colors.light.secondary, fontFamily: "SpaceGrotesk_700Bold" }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAdd} activeOpacity={0.85}>
            <Text style={styles.addBtnText}>Add Transaction</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 4,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: Colors.light.primary,
    padding: 24,
    gap: 18,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.light.surfaceContainerHighest,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: -4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: Colors.light.primary,
    fontSize: 18,
    fontFamily: "SpaceGrotesk_700Bold",
    letterSpacing: -0.3,
  },
  typeToggle: {
    flexDirection: "row",
    gap: 10,
  },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    backgroundColor: Colors.light.surfaceContainerLow,
  },
  typeBtnDebitActive: {
    backgroundColor: "#FFF0F0",
    borderColor: Colors.light.error,
  },
  typeBtnCreditActive: {
    backgroundColor: Colors.light.secondaryContainer,
    borderColor: Colors.light.secondary,
  },
  typeBtnText: {
    color: Colors.light.outline,
    fontSize: 14,
    fontFamily: "SpaceGrotesk_500Medium",
  },
  inputGroup: { gap: 6 },
  inputLabel: {
    color: Colors.light.onSurfaceVariant,
    fontSize: 11,
    fontFamily: "SpaceGrotesk_700Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    backgroundColor: Colors.light.surfaceContainerHighest,
    color: Colors.light.primary,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    fontFamily: "SpaceGrotesk_500Medium",
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  catBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
    backgroundColor: Colors.light.surfaceContainerLow,
  },
  catBtnActive: {
    backgroundColor: Colors.light.secondaryContainer,
    borderColor: Colors.light.secondary,
  },
  catLabel: {
    color: Colors.light.outline,
    fontSize: 12,
    fontFamily: "SpaceGrotesk_500Medium",
  },
  addBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: Colors.light.primaryContainer,
    marginTop: 4,
  },
  addBtnText: {
    color: Colors.light.onPrimary,
    fontSize: 16,
    fontFamily: "SpaceGrotesk_700Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
