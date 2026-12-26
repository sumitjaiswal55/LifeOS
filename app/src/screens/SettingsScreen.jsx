import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
} from "react-native";
import {
  User,
  Bell,
  Smartphone,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Info,
} from "lucide-react-native";
import { useAuth } from "../context/AuthContext";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [screenTimeSync, setScreenTimeSync] = useState(false);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Settings</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <User size={24} color="#11110F" strokeWidth={2.2} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>
              {user?.name || "LifeOS User"}
            </Text>
            <Text style={styles.profileEmail}>
              {user?.email || "Not signed in"}
            </Text>
          </View>
        </View>

        {/* Preferences */}
        <Text style={styles.sectionLabel}>Preferences</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Bell size={18} color="#FACC15" />
              <View>
                <Text style={styles.rowTitle}>Habit Reminders</Text>
                <Text style={styles.rowSub}>Daily push notifications</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: "#2E2E28", true: "#FACC15" }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Smartphone size={18} color="#38BDF8" />
              <View>
                <Text style={styles.rowTitle}>Android Screen Time</Text>
                <Text style={styles.rowSub}>Sync via UsageStatsManager</Text>
              </View>
            </View>
            <Switch
              value={screenTimeSync}
              onValueChange={setScreenTimeSync}
              trackColor={{ false: "#2E2E28", true: "#FACC15" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* App Info */}
        <Text style={styles.sectionLabel}>About</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row}>
            <View style={styles.rowLeft}>
              <ShieldCheck size={18} color="#34D399" />
              <Text style={styles.rowTitle}>Privacy & Data Sync</Text>
            </View>
            <ChevronRight size={16} color="#6E6A62" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Info size={18} color="#8E897F" />
              <Text style={styles.rowTitle}>App Version</Text>
            </View>
            <Text style={styles.versionText}>v1.0.0</Text>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.85}
          style={styles.logoutBtn}
        >
          <LogOut size={18} color="#F87171" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0A0A09" },
  container: { flex: 1, backgroundColor: "#0A0A09" },
  content: { padding: 16, paddingBottom: 40 },
  pageTitle: {
    color: "#F5F1EB",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 18,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#141412",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 22,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FACC15",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: { flex: 1 },
  profileName: { color: "#F5F1EB", fontSize: 16, fontWeight: "700" },
  profileEmail: { color: "#8E897F", fontSize: 12, marginTop: 2 },
  sectionLabel: {
    color: "#6E6A62",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: "#141412",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  rowTitle: { color: "#F5F1EB", fontSize: 14, fontWeight: "600" },
  rowSub: { color: "#78746B", fontSize: 11, marginTop: 2 },
  divider: { height: 1, backgroundColor: "#22221E" },
  versionText: { color: "#78746B", fontSize: 12, fontWeight: "600" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 8,
  },
  logoutText: { color: "#F87171", fontSize: 14, fontWeight: "700" },
});