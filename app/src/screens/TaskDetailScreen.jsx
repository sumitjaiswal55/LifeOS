import React, { useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  ChevronLeft,
  MoreVertical,
  Crown,
  Info,
  Trophy,
  BarChart2,
  Calendar,
  FilePlus2,
  Camera,
  Mic,
  CheckCircle2,
  Flame,
  Award,
  Sparkles,
  Sunrise,
  Moon,
  Dumbbell,
  Droplets,
  Code2,
  BookOpen,
  Brain,
  Target,
} from "lucide-react-native";

const COLOR_MAP = {
  amber: { hex: "#FACC15", tint: "#2B250A" },
  emerald: { hex: "#34D399", tint: "#0B291E" },
  sky: { hex: "#38BDF8", tint: "#0B222F" },
  purple: { hex: "#C084FC", tint: "#231430" },
  rose: { hex: "#FB7185", tint: "#2D1219" },
  orange: { hex: "#FB923C", tint: "#2E1A0C" },
};

const ICON_MAP = {
  sparkles: Sparkles,
  sunrise: Sunrise,
  moon: Moon,
  dumbbell: Dumbbell,
  droplets: Droplets,
  code: Code2,
  book: BookOpen,
  brain: Brain,
  flame: Flame,
  target: Target,
};

export default function TaskDetailScreen({
  visible,
  task,
  selectedDay,
  onClose,
  onToggleComplete,
  onEdit,
}) {
  const [activeTab, setActiveTab] = useState("timeline");

  const todayKey = useMemo(() => new Date().toISOString().split("T")[0], []);
  const activeDay = selectedDay || todayKey;

  const stats = useMemo(() => {
    if (!task) {
      return { current: 0, best: 0, score: 0, isDone: false, sorted: [] };
    }
    const dates = Array.isArray(task.completedDates) ? task.completedDates : [];
    const dateSet = new Set(dates);
    const isDone = dateSet.has(activeDay);

    // Current streak ending on activeDay
    let current = 0;
    const [y, m, d] = activeDay.split("-").map(Number);
    const cursor = new Date(y, m - 1, d);
    while (dateSet.has(cursor.toISOString().split("T")[0])) {
      current += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Best streak across all logged dates
    const sorted = [...new Set(dates)].sort();
    let best = 0;
    let run = 0;
    for (let i = 0; i < sorted.length; i++) {
      if (i === 0) {
        run = 1;
      } else {
        const prev = new Date(sorted[i - 1]);
        const curr = new Date(sorted[i]);
        const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
        run = diffDays === 1 ? run + 1 : 1;
      }
      if (run > best) best = run;
    }

    const score = Math.min(100, Math.round((sorted.length / 30) * 100));
    return { current, best, score, isDone, sorted };
  }, [task, activeDay]);

  // Moved ABOVE `if (!task) return null;` to fix React Hooks crash
  const timelineGroups = useMemo(() => {
    if (!task) return [];
    const [y, m, d] = activeDay.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const monthLabel = dt.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    const shortDate = dt.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });

    const entries = [];
    if (stats.current > 0) {
      entries.push({
        id: "ongoing",
        month: monthLabel,
        label: `${stats.current} day ongoing streak`,
        date: shortDate,
        type: "ongoing",
      });
    }
    if (stats.best > 0) {
      entries.push({
        id: "best",
        month: monthLabel,
        label: `Unlocked ${stats.best} day best streak`,
        date: "Milestone",
        type: "award",
      });
    }

    const grouped = {};
    entries.forEach((item) => {
      if (!grouped[item.month]) grouped[item.month] = [];
      grouped[item.month].push(item);
    });
    return Object.entries(grouped);
  }, [task, stats.current, stats.best, activeDay]);

  if (!task) return null;

  const c = COLOR_MAP[task.color] || COLOR_MAP.amber;
  const HabitIcon = ICON_MAP[task.icon] || Sparkles;

  const freqLabel =
    task.frequency === "specific_days"
      ? "Specific Days"
      : task.frequency === "specific_month"
      ? "Monthly"
      : task.frequency === "some_days"
      ? "Flexible"
      : "Everyday";

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: c.tint }]}>
        {/* Top Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.topIconBtn}>
            <ChevronLeft size={22} color="#F5F1EB" />
          </TouchableOpacity>
          <View style={styles.topRight}>
            <TouchableOpacity style={styles.topIconBtn}>
              <Crown size={18} color={c.hex} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onEdit && onEdit(task)}
              style={styles.topIconBtn}
            >
              <MoreVertical size={18} color="#F5F1EB" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Tinted Hero Section */}
          <View style={[styles.hero, { backgroundColor: c.tint }]}>
            <View style={[styles.bigIconBox, { backgroundColor: c.hex }]}>
              <HabitIcon size={30} color="#11110F" strokeWidth={2.2} />
            </View>

            <Text style={styles.habitTitle}>{task.title}</Text>

            <View style={styles.statusPill}>
              <Text style={styles.statusText}>
                {stats.isDone ? "Completed" : "Pending"}
              </Text>
            </View>

            {/* Frequency + 3 View Icons */}
            <View style={styles.metaBar}>
              <TouchableOpacity
                onPress={() => onEdit && onEdit(task)}
                style={styles.freqPill}
              >
                <Info size={13} color="#C8C2B8" />
                <Text style={styles.freqText}>{freqLabel} ›</Text>
              </TouchableOpacity>

              <View style={styles.viewTabs}>
                {[
                  { id: "timeline", Icon: Trophy },
                  { id: "stats", Icon: BarChart2 },
                  { id: "calendar", Icon: Calendar },
                ].map(({ id, Icon }) => (
                  <TouchableOpacity
                    key={id}
                    onPress={() => setActiveTab(id)}
                    style={[
                      styles.viewTabBtn,
                      activeTab === id && {
                        backgroundColor: "rgba(255,255,255,0.16)",
                      },
                    ]}
                  >
                    <Icon
                      size={16}
                      color={activeTab === id ? c.hex : "#E5E2DC"}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 3 KPI Cards */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiValue}>{stats.current}</Text>
                <Text style={styles.kpiLabel}>Current Streak</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiValue}>{stats.best}</Text>
                <Text style={styles.kpiLabel}>Best Streak</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiValue}>{stats.score}%</Text>
                <Text style={styles.kpiLabel}>Score</Text>
              </View>
            </View>

            {/* Quick Log Actions */}
            <View style={styles.logActionsRow}>
              <TouchableOpacity style={styles.logBtn}>
                <FilePlus2 size={15} color="#F5F1EB" />
                <Text style={styles.logBtnText}>Note</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.logBtn}>
                <Camera size={15} color="#F5F1EB" />
                <Text style={styles.logBtnText}>Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.logBtn}>
                <Mic size={15} color="#F5F1EB" />
                <Text style={styles.logBtnText}>Audio</Text>
              </TouchableOpacity>
            </View>

            {/* Full-Width Done Button */}
            <TouchableOpacity
              onPress={() => onToggleComplete && onToggleComplete(task)}
              activeOpacity={0.85}
              style={[styles.doneBtn, { backgroundColor: c.hex }]}
            >
              <CheckCircle2 size={19} color="#11110F" strokeWidth={2.5} />
              <Text style={styles.doneBtnText}>
                {stats.isDone ? "Done" : "Mark as Done"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Bottom Dark Section: Streak Timeline */}
          <View style={styles.bottomSection}>
            {timelineGroups.length === 0 ? (
              <Text style={styles.emptyTimeline}>
                Complete this habit to start building your streak timeline.
              </Text>
            ) : (
              timelineGroups.map(([month, items]) => (
                <View key={month} style={styles.monthBlock}>
                  <Text style={styles.monthTitle}>{month}</Text>
                  {items.map((entry) => (
                    <View key={entry.id} style={styles.timelineRow}>
                      <View
                        style={[styles.timelineDot, { backgroundColor: c.hex }]}
                      >
                        <HabitIcon size={15} color="#11110F" />
                      </View>
                      <View style={styles.timelineCard}>
                        <View style={styles.timelineCardLeft}>
                          {entry.type === "award" ? (
                            <Award size={16} color={c.hex} />
                          ) : (
                            <Flame size={16} color={c.hex} />
                          )}
                          <Text style={styles.timelineLabel}>
                            {entry.label}
                          </Text>
                        </View>
                        <Text style={styles.timelineDate}>{entry.date}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  topRight: { flexDirection: "row", gap: 6 },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { flex: 1, backgroundColor: "#0A0A09" },
  scrollContent: { flexGrow: 1 },
  hero: {
    paddingHorizontal: 18,
    paddingBottom: 22,
    paddingTop: 6,
    alignItems: "center",
  },
  bigIconBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  habitTitle: {
    color: "#F5F1EB",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
  },
  statusPill: {
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 20,
  },
  statusText: {
    color: "#F5F1EB",
    fontSize: 12,
    fontWeight: "600",
  },
  metaBar: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  freqPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.10)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  freqText: { color: "#E5E2DC", fontSize: 12, fontWeight: "600" },
  viewTabs: { flexDirection: "row", gap: 6 },
  viewTabBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  kpiRow: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.28)",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  kpiValue: { color: "#F5F1EB", fontSize: 20, fontWeight: "700" },
  kpiLabel: { color: "#B8B2A7", fontSize: 11, marginTop: 3 },
  logActionsRow: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  logBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.09)",
    borderRadius: 12,
    paddingVertical: 11,
  },
  logBtnText: { color: "#F5F1EB", fontSize: 13, fontWeight: "600" },
  doneBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
  },
  doneBtnText: { color: "#11110F", fontSize: 15, fontWeight: "700" },
  bottomSection: {
    flex: 1,
    backgroundColor: "#0A0A09",
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 40,
  },
  monthBlock: { marginBottom: 20 },
  monthTitle: {
    color: "#F5F1EB",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 14,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  timelineDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#141412",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  timelineCardLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  timelineLabel: { color: "#F5F1EB", fontSize: 13, fontWeight: "600" },
  timelineDate: { color: "#78746B", fontSize: 12 },
  emptyTimeline: {
    color: "#6E6A62",
    fontSize: 13,
    textAlign: "center",
    marginTop: 20,
  },
});