import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Eye, EyeOff, Mail, Lock, User, Sparkles } from "lucide-react-native";
import { useAuth } from "../context/AuthContext";

export default function AuthScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isSignup = mode === "signup";

  const handleSubmit = async () => {
    setError("");
    if (isSignup && !name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      console.log("Attempting login with:", email.trim().toLowerCase());
      if (isSignup) {
        await register(name.trim(), email.trim().toLowerCase(), password);
      } else {
        await login(email.trim().toLowerCase(), password);
      }
      console.log("Auth success!");
    } catch (err) {
      console.log("LOGIN ERROR:", err); // Yeh console me exact reason dikhayega
      setError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        {/* Brand Header */}
        <View style={styles.brandBlock}>
          <View style={styles.logoBadge}>
            <Sparkles size={24} color="#11110F" strokeWidth={2.5} />
          </View>
          <Text style={styles.brandTitle}>My LifeOS.</Text>
          <Text style={styles.brandSub}>
            {isSignup
              ? "Create your account to sync habits everywhere."
              : "Welcome back. Sign in to continue."}
          </Text>
        </View>

        {/* Mode Switcher */}
        <View style={styles.switcher}>
          <TouchableOpacity
            onPress={() => {
              setMode("login");
              setError("");
            }}
            style={[styles.switchTab, !isSignup && styles.switchTabActive]}
          >
            <Text
              style={[styles.switchText, !isSignup && styles.switchTextActive]}
            >
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setMode("signup");
              setError("");
            }}
            style={[styles.switchTab, isSignup && styles.switchTabActive]}
          >
            <Text
              style={[styles.switchText, isSignup && styles.switchTextActive]}
            >
              Create Account
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          {isSignup && (
            <View style={styles.inputWrap}>
              <User size={16} color="#8E897F" />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
                placeholderTextColor="#6E6A62"
                autoCapitalize="words"
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.inputWrap}>
            <Mail size={16} color="#8E897F" />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor="#6E6A62"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <View style={styles.inputWrap}>
            <Lock size={16} color="#8E897F" />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#6E6A62"
              secureTextEntry={!showPassword}
              style={styles.input}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={8}
            >
              {showPassword ? (
                <EyeOff size={16} color="#8E897F" />
              ) : (
                <Eye size={16} color="#8E897F" />
              )}
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
            style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
          >
            {submitting ? (
              <ActivityIndicator color="#11110F" />
            ) : (
              <Text style={styles.submitText}>
                {isSignup ? "Create Account" : "Sign In"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#0A0A09" },
  container: { flex: 1, justifyContent: "center", padding: 20 },
  brandBlock: { alignItems: "center", marginBottom: 28 },
  logoBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FACC15",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  brandTitle: { color: "#F5F1EB", fontSize: 28, fontWeight: "800" },
  brandSub: {
    color: "#8E897F",
    fontSize: 13,
    marginTop: 6,
    textAlign: "center",
  },
  switcher: {
    flexDirection: "row",
    backgroundColor: "#141412",
    borderColor: "#242420",
    borderWidth: 1,
    borderRadius: 999,
    padding: 4,
    marginBottom: 18,
  },
  switchTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: "center",
  },
  switchTabActive: { backgroundColor: "#FACC15" },
  switchText: { color: "#9E998E", fontSize: 13, fontWeight: "700" },
  switchTextActive: { color: "#11110F" },
  card: {
    backgroundColor: "#141412",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#1B1B18",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: { flex: 1, color: "#F5F1EB", fontSize: 14, padding: 0 },
  errorText: { color: "#F87171", fontSize: 12, marginTop: 2 },
  submitBtn: {
    backgroundColor: "#FACC15",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  submitText: { color: "#11110F", fontSize: 15, fontWeight: "700" },
});
