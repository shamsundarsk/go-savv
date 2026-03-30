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
    if (!amt || amt <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount.");
      return;
    }
    if (!merchant.trim()) {
      Alert.alert("Missing Merchant", "Please enter a merchant name.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAdd(amt, merchant.trim(), category, type);
    setAmount("");
    setMerchant("");
    setCategory("food");
    setType("debit");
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
              <Feather name="x" size={22} color={Colors.dark.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.typeToggle}>
            {(["debit", "credit"] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.typeBtn,
                  type === t && {
                    backgroundColor:
                      t === "debit"
                        ? Colors.dark.critical + "22"
                        : Colors.dark.excellent + "22",
                    borderColor:
                      t === "debit" ? Colors.dark.critical : Colors.dark.excellent,
                  },
                ]}
                onPress={() => setType(t)}
              >
                <Feather
                  name={t === "debit" ? "arrow-up-circle" : "arrow-down-circle"}
                  size={16}
                  color={
                    type === t
                      ? t === "debit"
                        ? Colors.dark.critical
                        : Colors.dark.excellent
                      : Colors.dark.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.typeBtnText,
                    type === t && {
                      color:
                        t === "debit" ? Colors.dark.critical : Colors.dark.excellent,
                    },
                  ]}
                >
                  {t === "debit" ? "Expense" : "Income"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Amount (₹)</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={Colors.dark.textMuted}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Merchant / Description</Text>
            <TextInput
              style={styles.input}
              value={merchant}
              onChangeText={setMerchant}
              placeholder="e.g. Zomato, Petrol pump..."
              placeholderTextColor={Colors.dark.textMuted}
              returnKeyType="done"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.key}
                  style={[
                    styles.catBtn,
                    category === cat.key && {
                      backgroundColor: Colors.dark.tint + "22",
                      borderColor: Colors.dark.tint,
                    },
                  ]}
                  onPress={() => setCategory(cat.key)}
                >
                  <Feather
                    name={cat.icon as any}
                    size={14}
                    color={
                      category === cat.key
                        ? Colors.dark.tint
                        : Colors.dark.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.catLabel,
                      category === cat.key && { color: Colors.dark.tint },
                    ]}
                  >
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
    backgroundColor: "#00000088",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.dark.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 20,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.dark.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: -8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: Colors.dark.text,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  typeToggle: {
    flexDirection: "row",
    gap: 12,
  },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.surfaceElevated,
  },
  typeBtnText: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.dark.surfaceElevated,
    color: Colors.dark.text,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  catBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.surfaceElevated,
  },
  catLabel: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  addBtn: {
    backgroundColor: Colors.dark.tint,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
  },
  addBtnText: {
    color: Colors.dark.background,
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
