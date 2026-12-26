import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  X,
  Search,
  Sparkles,
  Sunrise,
  Moon,
  Dumbbell,
  Droplets,
  Code2,
  BookOpen,
  Brain,
  Flame,
  Target,
  HeartPulse,
  Utensils,
  Coffee,
  Ban,
  Footprints,
  Bike,
  Timer,
  Wallet,
  Music,
} from "lucide-react-native";

export const COLOR_OPTIONS = [
  { id: "amber", hex: "#FACC15", bg: "rgba(250, 204, 21, 0.14)", border: "rgba(250, 204, 21, 0.35)" },
  { id: "emerald", hex: "#34D399", bg: "rgba(52, 211, 153, 0.14)", border: "rgba(52, 211, 153, 0.35)" },
  { id: "sky", hex: "#38BDF8", bg: "rgba(56, 189, 248, 0.14)", border: "rgba(56, 189, 248, 0.35)" },
  { id: "purple", hex: "#C084FC", bg: "rgba(192, 132, 252, 0.14)", border: "rgba(192, 132, 252, 0.35)" },
  { id: "rose", hex: "#FB7185", bg: "rgba(251, 113, 133, 0.14)", border: "rgba(251, 113, 133, 0.35)" },
  { id: "orange", hex: "#FB923C", bg: "rgba(251, 146, 60, 0.14)", border: "rgba(251, 146, 60, 0.35)" },
];

export const ICON_OPTIONS = [
  { id: "sparkles", label: "General", category: "All", icon: Sparkles },
  { id: "sunrise", label: "Wake Up", category: "Mind", icon: Sunrise },
  { id: "moon", label: "Sleep", category: "Mind", icon: Moon },
  { id: "brain", label: "Meditate", category: "Mind", icon: Brain },
  { id: "music", label: "Music", category: "Mind", icon: Music },
  { id: "dumbbell", label: "Exercise", category: "Fitness", icon: Dumbbell },
  { id: "footprints", label: "Walk", category: "Fitness", icon: Footprints },
  { id: "bike", label: "Cycling", category: "Fitness", icon: Bike },
  { id: "flame", label: "Streak", category: "Fitness", icon: Flame },
  { id: "droplets", label: "Water", category: "Health", icon: Droplets },
  { id: "heart", label: "Health", category: "Health", icon: HeartPulse },
  { id: "utensils", label: "Diet", category: "Health", icon: Utensils },
  { id: "coffee", label: "Caffeine", category: "Health", icon: Coffee },
  { id: "ban", label: "Quit", category: "Health", icon: Ban },
  { id: "code", label: "Coding", category: "Work", icon: Code2 },
  { id: "book", label: "Reading", category: "Work", icon: BookOpen },
  { id: "timer", label: "Focus", category: "Work", icon: Timer },
  { id: "target", label: "Goal", category: "Work", icon: Target },
  { id: "wallet", label: "Finance", category: "Work", icon: Wallet },
];

const ICON_CATEGORIES = ["All", "Fitness", "Health", "Work", "Mind"];
const CATEGORIES = [
  "Health & Fitness",
  "Career & Academics",
  "Mental Wellness",
  "Reading & Growth",
  "Finance",
  "Personal",
];
const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AddHabitModal({
  visible,
  onClose,
  onSave,
  saving = false,
  initialData = null,
}) {
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("amber");
  const [icon, setIcon] = useState("sparkles");
  const [habitType, setHabitType] = useState("build");
  const [frequency, setFrequency] = useState("everyday");
  const [selectedDays, setSelectedDays] = useState(["Mon", "Wed", "Fri"]);
  const [tracking, setTracking] = useState("tick");
  const [targetValue, setTargetValue] = useState("3");
  const [targetUnit, setTargetUnit] = useState("Liters");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("08:00");
  const [category, setCategory] = useState("Personal");
  const [priority, setPriority] = useState("Medium");
  const [showStreak, setShowStreak] = useState(true);

  // Icon picker state
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState("");
  const [iconCategory, setIconCategory] = useState("All");

  useEffect(() => {
    if (!visible) return;
    if (initialData) {
      setTitle(initialData.title || "");
      setDescription(initialData.description || "");
      setColor(initialData.color || "amber");
      setIcon(initialData.icon || "sparkles");
      setHabitType(initialData.habitType || "build");
      setFrequency(initialData.frequency || "everyday");
      setSelectedDays(
        Array.isArray(initialData.selectedDays) && initialData.selectedDays.length
          ? initialData.selectedDays
          : ["Mon", "Wed", "Fri"]
      );
      setTracking(initialData.tracking || "tick");
      setTargetValue(
        initialData.targetValue ? String(initialData.targetValue) : "3"
      );
      setTargetUnit(initialData.targetUnit || "Liters");
      setReminderEnabled(Boolean(initialData.reminder));
      setReminderTime(initialData.reminder || "08:00");
      setCategory(initialData.category || "Personal");
      setPriority(initialData.priority || "Medium");
      setShowStreak(initialData.showStreak !== false);
    } else {
      setTitle("");
      setDescription("");
      setColor("amber");
      setIcon("sparkles");
      setHabitType("build");
      setFrequency("everyday");
      setSelectedDays(["Mon", "Wed", "Fri"]);
      setTracking("tick");
      setTargetValue("3");
      setTargetUnit("Liters");
      setReminderEnabled(false);
      setReminderTime("08:00");
      setCategory("Personal");
      setPriority("Medium");
      setShowStreak(true);
    }
    setShowIconPicker(false);
    setIconSearch("");
    setIconCategory("All");
  }, [visible, initialData]);

  const filteredIcons = useMemo(() => {
    return ICON_OPTIONS.filter((item) => {
      const matchesCat =
        iconCategory === "All" || item.category === iconCategory;
      const matchesSearch = item.label
        .toLowerCase()
        .includes(iconSearch.trim().toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [iconCategory, iconSearch]);

  const activeColor =
    COLOR_OPTIONS.find((c) => c.id === color) || COLOR_OPTIONS[0];
  const PreviewIcon =
    (ICON_OPTIONS.find((i) => i.id === icon) || ICON_OPTIONS[0]).icon;

  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSave = async () => {
    if (!title.trim() || saving) return;

    const payload = {
      type: "Task",
      title: title.trim(),
      description: description.trim(),
      color,
      icon,
      habitType,
      frequency,
      selectedDays: frequency === "specific_days" ? selectedDays : [],
      tracking,
      targetValue: tracking === "count" ? Number(targetValue) || 1 : null,
      targetUnit: tracking === "count" ? targetUnit.trim() : "",
      currentValue:
        tracking === "count" ? Number(initialData?.currentValue) || 0 : 0,
      reminder: reminderEnabled ? reminderTime : null,
      category,
      priority,
      showStreak,
      completedDates: initialData?.completedDates || [],
    };

    try {
      await onSave(payload, initialData?.id);
      onClose();
    } catch {
      // Handle API errors inside parent/context
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {isEditing ? "Edit Habit / Task" : "Add Habit / Task"}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#9E998E" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Title & Description */}
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Habit or Task Title (e.g., Wake Up Early)"
              placeholderTextColor="#6E6A62"
              style={styles.input}
            />

            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description (optional)"
              placeholderTextColor="#6E6A62"
              style={[styles.input, { marginTop: 10 }]}
            />

            {/* Color & Icon Picker Card */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>Color & Icon</Text>
              <View style={styles.colorIconRow}>
                <View style={styles.colorRow}>
                  {COLOR_OPTIONS.map((c) => {
                    const selected = c.id === color;
                    return (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setColor(c.id)}
                        style={[
                          styles.colorDot,
                          { backgroundColor: c.hex },
                          selected && styles.colorDotSelected,
                        ]}
                      />
                    );
                  })}
                </View>

                <TouchableOpacity
                  onPress={() => setShowIconPicker((prev) => !prev)}
                  style={styles.iconTriggerBtn}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.previewIconBox,
                      {
                        backgroundColor: activeColor.bg,
                        borderColor: activeColor.border,
                      },
                    ]}
                  >
                    <PreviewIcon size={16} color={activeColor.hex} />
                  </View>
                  <Text style={styles.iconTriggerText}>
                    {showIconPicker ? "Close" : "Icon"}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Inline Searchable Icon Picker */}
              {showIconPicker && (
                <View style={styles.iconPickerPanel}>
                  <View style={styles.iconSearchWrap}>
                    <Search size={14} color="#6E6A62" />
                    <TextInput
                      value={iconSearch}
                      onChangeText={setIconSearch}
                      placeholder="Search icons..."
                      placeholderTextColor="#6E6A62"
                      style={styles.iconSearchInput}
                    />
                  </View>

                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.iconCatsRow}
                  >
                    {ICON_CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setIconCategory(cat)}
                        style={[
                          styles.iconCatPill,
                          iconCategory === cat && styles.iconCatPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.iconCatText,
                            iconCategory === cat && styles.iconCatTextActive,
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <View style={styles.iconGrid}>
                    {filteredIcons.map(({ id, icon: IconComp }) => {
                      const active = id === icon;
                      return (
                        <TouchableOpacity
                          key={id}
                          onPress={() => {
                            setIcon(id);
                            setShowIconPicker(false);
                          }}
                          style={[
                            styles.iconGridItem,
                            active && styles.iconGridItemActive,
                          ]}
                        >
                          <IconComp
                            size={18}
                            color={active ? "#FACC15" : "#D0C8BD"}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            {/* Type Selector */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>Type</Text>
              <View style={styles.segmentRow}>
                {[
                  { id: "build", label: "Build Habit" },
                  { id: "quit", label: "Quit Habit" },
                  { id: "task", label: "Task" },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setHabitType(opt.id)}
                    style={[
                      styles.segmentBtn,
                      habitType === opt.id && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        habitType === opt.id && styles.segmentTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Frequency */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>Frequency</Text>
              {[
                { id: "everyday", label: "Everyday" },
                { id: "specific_days", label: "Specific Days of Week" },
                { id: "specific_month", label: "Specific Days of Month" },
                { id: "some_days", label: "Some Days Per Period" },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setFrequency(opt.id)}
                  style={styles.radioRow}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      frequency === opt.id && styles.radioOuterActive,
                    ]}
                  >
                    {frequency === opt.id && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{opt.label}</Text>
                </TouchableOpacity>
              ))}

              {frequency === "specific_days" && (
                <View style={styles.daysPillRow}>
                  {WEEK_DAYS.map((day) => {
                    const active = selectedDays.includes(day);
                    return (
                      <TouchableOpacity
                        key={day}
                        onPress={() => toggleDay(day)}
                        style={[
                          styles.dayPill,
                          active && styles.dayPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayPillText,
                            active && styles.dayPillTextActive,
                          ]}
                        >
                          {day}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Tracking Mode */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>Tracking</Text>
              <View style={styles.segmentRow}>
                {[
                  { id: "tick", label: "Tick" },
                  { id: "count", label: "Count" },
                  { id: "checklist", label: "Checklist" },
                ].map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setTracking(opt.id)}
                    style={[
                      styles.segmentBtn,
                      tracking === opt.id && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        tracking === opt.id && styles.segmentTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {tracking === "count" && (
                <View style={styles.targetRow}>
                  <TextInput
                    value={targetValue}
                    onChangeText={setTargetValue}
                    keyboardType="numeric"
                    placeholder="Target (3)"
                    placeholderTextColor="#6E6A62"
                    style={[styles.input, { flex: 1 }]}
                  />
                  <TextInput
                    value={targetUnit}
                    onChangeText={setTargetUnit}
                    placeholder="Unit (Liters)"
                    placeholderTextColor="#6E6A62"
                    style={[styles.input, { flex: 1 }]}
                  />
                </View>
              )}
            </View>

            {/* Category & Priority */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>Category</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 14 }}
              >
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.chipPill,
                      category === cat && styles.chipPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        category === cat && styles.chipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.sectionLabel}>Priority</Text>
              <View style={styles.segmentRow}>
                {["Low", "Medium", "High"].map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => setPriority(lvl)}
                    style={[
                      styles.segmentBtn,
                      priority === lvl && styles.priorityActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        priority === lvl && styles.priorityTextActive,
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Reminder & Streaks Toggles */}
            <View style={styles.sectionCard}>
              <View style={styles.toggleRow}>
                <View>
                  <Text style={styles.toggleTitle}>Set Reminder</Text>
                  <Text style={styles.toggleSub}>Time format: HH:MM</Text>
                </View>
                <View style={styles.toggleRight}>
                  {reminderEnabled && (
                    <TextInput
                      value={reminderTime}
                      onChangeText={setReminderTime}
                      placeholder="08:00"
                      placeholderTextColor="#6E6A62"
                      style={styles.timeInput}
                    />
                  )}
                  <Switch
                    value={reminderEnabled}
                    onValueChange={setReminderEnabled}
                    trackColor={{ false: "#2E2E28", true: "#FACC15" }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.toggleRow}>
                <Text style={styles.toggleTitle}>Show Streaks on Timeline</Text>
                <Switch
                  value={showStreak}
                  onValueChange={setShowStreak}
                  trackColor={{ false: "#2E2E28", true: "#FACC15" }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving || !title.trim()}
              style={[
                styles.saveBtn,
                (saving || !title.trim()) && { opacity: 0.5 },
              ]}
            >
              <Text style={styles.saveText}>
                {saving
                  ? "Saving..."
                  : isEditing
                  ? "Save Changes"
                  : "Save Habit"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.72)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
    backgroundColor: "#141412",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderColor: "#262622",
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomColor: "#22221E",
    borderBottomWidth: 1,
  },
  headerTitle: {
    color: "#F5F1EB",
    fontSize: 18,
    fontWeight: "700",
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: 16,
    paddingBottom: 24,
  },
  input: {
    backgroundColor: "#1B1B18",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: "#F5F1EB",
    fontSize: 13,
  },
  sectionCard: {
    backgroundColor: "#191916",
    borderColor: "#242420",
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
  },
  sectionLabel: {
    color: "#9E998E",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 10,
  },
  colorIconRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    opacity: 0.78,
  },
  colorDotSelected: {
    opacity: 1,
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    transform: [{ scale: 1.1 }],
  },
  iconTriggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#141412",
    borderColor: "#2E2E28",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  previewIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconTriggerText: {
    color: "#F5F1EB",
    fontSize: 12,
    fontWeight: "600",
  },
  iconPickerPanel: {
    marginTop: 12,
    paddingTop: 12,
    borderTopColor: "#242420",
    borderTopWidth: 1,
  },
  iconSearchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#141412",
    borderColor: "#2C2C27",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 10,
  },
  iconSearchInput: {
    flex: 1,
    color: "#F5F1EB",
    fontSize: 12,
    padding: 0,
  },
  iconCatsRow: {
    marginBottom: 10,
  },
  iconCatPill: {
    backgroundColor: "#22221E",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
  },
  iconCatPillActive: {
    backgroundColor: "#FACC15",
  },
  iconCatText: {
    color: "#9E998E",
    fontSize: 11,
    fontWeight: "600",
  },
  iconCatTextActive: {
    color: "#11110F",
  },
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  iconGridItem: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#141412",
    borderColor: "#262622",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconGridItemActive: {
    borderColor: "#FACC15",
    backgroundColor: "rgba(250, 204, 21, 0.14)",
  },
  segmentRow: {
    flexDirection: "row",
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    backgroundColor: "#141412",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  segmentBtnActive: {
    borderColor: "#FACC15",
    backgroundColor: "rgba(250, 204, 21, 0.15)",
  },
  segmentText: {
    color: "#9E998E",
    fontSize: 12,
    fontWeight: "600",
  },
  segmentTextActive: {
    color: "#FACC15",
  },
  priorityActive: {
    backgroundColor: "#FACC15",
    borderColor: "#FACC15",
  },
  priorityTextActive: {
    color: "#11110F",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
  radioOuter: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    borderWidth: 2,
    borderColor: "#3D3D36",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: {
    borderColor: "#FACC15",
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FACC15",
  },
  radioLabel: {
    color: "#E5E2DC",
    fontSize: 13,
  },
  daysPillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  dayPill: {
    backgroundColor: "#141412",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  dayPillActive: {
    backgroundColor: "#FACC15",
    borderColor: "#FACC15",
  },
  dayPillText: {
    color: "#8E897F",
    fontSize: 11,
    fontWeight: "600",
  },
  dayPillTextActive: {
    color: "#11110F",
  },
  targetRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  chipPill: {
    backgroundColor: "#141412",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipPillActive: {
    backgroundColor: "rgba(250, 204, 21, 0.15)",
    borderColor: "#FACC15",
  },
  chipText: {
    color: "#9E998E",
    fontSize: 11,
    fontWeight: "600",
  },
  chipTextActive: {
    color: "#FACC15",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  toggleTitle: {
    color: "#F5F1EB",
    fontSize: 13,
    fontWeight: "600",
  },
  toggleSub: {
    color: "#78746B",
    fontSize: 11,
    marginTop: 2,
  },
  timeInput: {
    backgroundColor: "#141412",
    borderColor: "#2A2A25",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    color: "#F5F1EB",
    fontSize: 12,
    width: 64,
    textAlign: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#242420",
    marginVertical: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopColor: "#22221E",
    borderTopWidth: 1,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cancelText: {
    color: "#9E998E",
    fontSize: 13,
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#FACC15",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  saveText: {
    color: "#11110F",
    fontSize: 13,
    fontWeight: "700",
  },
});