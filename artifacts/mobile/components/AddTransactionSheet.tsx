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
import { Feather, Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

interface Props {
  visible: boolean;
  onClose: () => void;
  onAdd: (amount: number, merchant: string, category: string, type: "debit" | "credit") => void;
}

const CATEGORIES = [
  { key: "food", label: "Food", icon: "restaurant-outline" },
  { key: "transport", label: "Travel", icon: "bus-outline" },
  { key: "shopping", label: "Shop", icon: "bag-handle-outline" },
  { key: "entertainment", label: "Fun", icon: "musical-notes-outline" },
  { key: "health", label: "Health", icon: "fitness-outline" },
  { key: "utilities", label: "Bills", icon: "flash-outline" },
  { key: "other", label: "Other", icon: "ellipse-outline" },
];

export default function AddTransactionSheet({ visible, onClose, onAdd }: Props) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"manual" | "sms">("manual");
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState("food");
  const [type, setType] = useState<"debit" | "credit">("debit");
  const [smsText, setSmsText] = useState("");

  function handleAdd() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert("Invalid Amount", "Enter a valid amount."); return; }
    if (!merchant.trim()) { Alert.alert("Missing Merchant", "Enter a merchant name."); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onAdd(amt, merchant.trim(), category, type);
    setAmount(""); setMerchant(""); setCategory("food"); setType("debit"); setSmsText("");
    onClose();
  }

  function simulateFakeMessage() {
    setSmsText("Rs. 450.00 debited from a/c **4930 on 15-04-26 to STARBUCKS COFFEE. UPI Ref: 31051212. If not you, block card.");
  }

  function parseSMS() {
    if (!smsText.trim()) {
      Alert.alert("Empty Input", "Please paste or simulate a message first.");
      return;
    }

    let parsedAmount = "";
    let parsedType: "debit" | "credit" = "debit";
    let parsedMerchant = "Unknown Vendor";

    // Amount match: looking for Rs. 150, ₹150, INR 150, $150
    const amtMatch = smsText.match(/(?:Rs\.?|INR|₹|\$)\s*(\d+(?:\.\d{1,2})?)/i);
    if (amtMatch) parsedAmount = amtMatch[1];
    else {
      // Fallback number matching if currency not strictly attached
      const fallbackMatch = smsText.match(/(?:debited|spent|paid|credited)\s*(?:amount of)?\s*(\d+(?:\.\d{1,2})?)/i);
      if (fallbackMatch) parsedAmount = fallbackMatch[1];
    }

    // Type match
    if (/credited|received|income|refund/i.test(smsText)) {
      parsedType = "credit";
    }

    // Merchant match (very basic heuristics)
    const toMatch = smsText.match(/to\s+([A-Z0-9\s]+?)(?:\.|\s+UPI|\s+Ref)/i);
    if (toMatch) {
      parsedMerchant = toMatch[1].trim();
    } else {
      const atMatch = smsText.match(/at\s+([A-Z0-9\s]+?)(?:\.|\s+UPI|\s+Ref)/i);
      if (atMatch) parsedMerchant = atMatch[1].trim();
    }

    if (parsedAmount) {
      setAmount(parsedAmount);
      setMerchant(parsedMerchant);
      setType(parsedType);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTab("manual"); // Switch to manual to confirm
    } else {
      Alert.alert("Parse Failed", "Could not extract amount from the message.");
    }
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

          <View style={styles.tabToggleRow}>
            <TouchableOpacity 
              style={[styles.tabBtn, tab === "manual" && styles.tabBtnActive]} 
              onPress={() => setTab("manual")}
            >
              <Text style={[styles.tabBtnText, tab === "manual" && styles.tabBtnTextActive]}>Manual Entry</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, tab === "sms" && styles.tabBtnActive]} 
              onPress={() => setTab("sms")}
            >
              <Text style={[styles.tabBtnText, tab === "sms" && styles.tabBtnTextActive]}>Auto-Parse SMS</Text>
            </TouchableOpacity>
          </View>

          {tab === "manual" ? (
            <>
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
                <Text style={styles.inputLabel}>Amount (₹)</Text>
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
                      <Ionicons name={cat.icon as any} size={15} color={category === cat.key ? Colors.light.secondary : Colors.light.outline} />
                      <Text style={[styles.catLabel, category === cat.key && { color: Colors.light.secondary, fontFamily: "SpaceGrotesk_700Bold" }]}>
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity style={styles.addBtn} onPress={handleAdd} activeOpacity={0.85}>
                <Text style={styles.addBtnText}>Save Transaction</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={{gap: 16}}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Paste Bank SMS Message</Text>
                <TextInput
                  style={[styles.input, { height: 120, textAlignVertical: 'top' }]}
                  value={smsText}
                  onChangeText={setSmsText}
                  placeholder="e.g. Rs. 450.00 debited from a/c **4930..."
                  placeholderTextColor={Colors.light.outlineVariant}
                  multiline
                />
              </View>

              <View style={{flexDirection: 'row', gap: 10}}>
                <TouchableOpacity style={[styles.typeBtn, {flex: 1}]} onPress={simulateFakeMessage}>
                  <Text style={styles.typeBtnText}>Test Mode</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.addBtn, {marginTop: 0, flex: 2, paddingVertical: 12}]} onPress={parseSMS}>
                  <Text style={styles.addBtnText}>Extract Details</Text>
                </TouchableOpacity>
              </View>
              <Text style={{fontSize: 12, color: Colors.light.outline, textAlign: 'center'}}>
                We'll parse the amount and merchant, then return to Manual Entry to confirm.
              </Text>
            </View>
          )}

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
  tabToggleRow: {
    flexDirection: "row",
    backgroundColor: Colors.light.surfaceContainerHigh,
    borderRadius: 8,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 6,
  },
  tabBtnActive: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
  },
  tabBtnText: {
    fontFamily: "SpaceGrotesk_500Medium",
    fontSize: 13,
    color: Colors.light.outline,
  },
  tabBtnTextActive: {
    fontFamily: "SpaceGrotesk_700Bold",
    color: Colors.light.primary,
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
