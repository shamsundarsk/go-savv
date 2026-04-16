import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

function TabBarIcon({ name, focused, label }: { name: any; focused: boolean; label: string }) {
  return (
    <View style={[styles.tabItem, focused && styles.tabItemActive]}>
      <Ionicons
        name={name}
        size={20}
        color={focused ? Colors.light.secondary : Colors.light.outline}
      />
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: Colors.light.surface,
          borderTopWidth: 4,
          borderTopColor: Colors.light.primary,
          elevation: 0,
          height: Platform.OS === "web" ? 72 : (insets.bottom + 64),
          paddingBottom: Platform.OS === "web" ? 8 : insets.bottom,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabBarIcon name={focused ? "home" : "home-outline"} label="Home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          tabBarIcon: ({ focused }) => <TabBarIcon name={focused ? "time" : "time-outline"} label="History" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => <TabBarIcon name={focused ? "settings" : "settings-outline"} label="Settings" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 2,
    marginTop: 4,
  },
  tabItemActive: {
    backgroundColor: "#E0F5EC",
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  tabLabel: {
    fontSize: 9,
    fontFamily: "SpaceGrotesk_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: Colors.light.outline,
  },
  tabLabelActive: {
    color: Colors.light.secondary,
  },
});
