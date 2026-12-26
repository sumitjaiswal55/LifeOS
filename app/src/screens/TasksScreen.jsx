import React, { useMemo, useState } from "react";
import AddHabitModal from "../components/AddHabitModal";
import TaskDetailScreen from "./TaskDetailScreen";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  Check,
  Plus,
  Minus,
  Trash2,
  Pencil,
  Flag,
  Gauge,
  ListTodo,
  Bell,
  ChevronLeft,
  ChevronRight,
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
} from "lucide-react-native";

// Shared color palette matching web Tasks.jsx
const COLOR_MAP = {
  amber: {
    hex: "#FACC15",
    iconBg: "rgba(250, 204, 21, 0.14)",
    iconBorder: "rgba(250, 204, 21, 0.35)",
    badgeBg: "rgba(250, 204, 21, 0.12)",
    dotEmpty: "rgba(250, 204, 21, 0.10)",
  },
  emerald: {
    hex: "#34D399",
    iconBg: "rgba(52, 211, 153, 0.14)",
    iconBorder: "rgba(52, 211, 153, 0.35)",
    badgeBg: "rgba(52, 211, 153, 0.12)",
    dotEmpty: "rgba(52, 211, 153, 0.10)",
  },
  sky: {
    hex: "#38BDF8",
    iconBg: "rgba(56, 189, 248, 0.14)",
    iconBorder: "rgba(56, 189, 248, 0.35)",
    badgeBg: "rgba(56, 189, 248, 0.12)",
    dotEmpty: "rgba(56, 189, 248, 0.10)",
  },
  purple: {
    hex: "#C084FC",
    iconBg: "rgba(192, 132, 252, 0.14)",
    iconBorder: "rgba(192, 132, 252, 0.35)",
    badgeBg: "rgba(192, 132, 252, 0.12)",
    dotEmpty: "rgba(192, 132, 252, 0.10)",
  },
  rose: {
    hex: "#FB7185",
    iconBg: "rgba(251, 113, 133, 0.14)",
    iconBorder: "rgba(251, 113, 133, 0.35)",
    badgeBg: "rgba(251, 113, 133, 0.12)",
    dotEmpty: "rgba(251, 113, 133, 0.10)",
  },
  orange: {
    hex: "#FB923C",
    iconBg: "rgba(251, 146, 60, 0.14)",
    iconBorder: "rgba(251, 146, 60, 0.35)",
    badgeBg: "rgba(251, 146, 60, 0.12)",
    dotEmpty: "rgba(251, 146, 60, 0.10)",
  },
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

const PRIORITY_COLORS = {
  High: {
    bg: "rgba(239, 68, 68, 0.15)",
    text: "#F87171",
    border: "rgba(239, 68, 68, 0.3)",
  },
  Medium: {
    bg: "rgba(250, 204, 21, 0.15)",
    text: "#FACC15",
    border: "rgba(250, 204, 21, 0.3)",
  },
  Low: {
    bg: "rgba(52, 211, 153, 0.15)",
    text: "#34D399",
    border: "rgba(52, 211, 153, 0.3)",
  },
};

const FILTERS = ["All", "Due", "Completed"];
const HEATMAP_WEEKS = 21; // 21 cols x 7 rows = 147 days (fills full card width)
const HEATMAP_DAYS = HEATMAP_WEEKS * 7;

// Initial sample tasks so you can test the UI immediately before connecting LifeOSContext
const SAMPLE_TASKS = [
  {
    id: "1",
    type: "Task",
    title: "Wake Up daily",
    description: "No snoozing, drink water right away.",
    habitType: "build",
    color: "purple",
    icon: "moon",
    priority: "Medium",
    category: "Personal",
    reminder: "06:00",
    tracking: "tick",
    showStreak: true,
    completedDates: [new Date().toISOString().split("T")[0]],
  },
  {
    id: "2",
    type: "Task",
    title: "Drink Water",
    description: "Stay hydrated throughout the day.",
    habitType: "build",
    color: "sky",
    icon: "droplets",
    priority: "High",
    category: "Health & Fitness",
    reminder: "09:00",
    tracking: "count",
    currentValue: 1,
    targetValue: 3,
    targetUnit: "Liters",
    showStreak: true,
    completedDates: [],
  },
  {
    id: "3",
    type: "Task",
    title: "DSA Practice",
    description: "Solve at least 2 LeetCode problems.",
    habitType: "build",
    color: "amber",
    icon: "code",
    priority: "High",
    category: "Career & Academics",
    reminder: "19:30",
    tracking: "tick",
    showStreak: true,
    completedDates: [],
  },
];

export default function TasksScreen() {
  // Replace with useLifeOS() once mobile LifeOSContext is connected
  const [tasks, setTasks] = useState(SAMPLE_TASKS);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);

  const todayKey = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [selectedDay, setSelectedDay] = useState(todayKey);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [detailTaskId, setDetailTaskId] = useState(null);
  const detailTask = tasks.find((t) => t.id === detailTaskId) || null;

  const isCompletedOnDate = (task, dateKey) => {
    if (Array.isArray(task.completedDates)) {
      return task.completedDates.includes(dateKey);
    }
    return dateKey === todayKey && Boolean(task.completed);
  };

  const getStreak = (task, endDateKey) => {
    const dates = new Set(task.completedDates || []);
    let streak = 0;
    const [y, m, d] = endDateKey.split("-").map(Number);
    const cursor = new Date(y, m - 1, d);

    while (dates.has(cursor.toISOString().split("T")[0])) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  };

  const weekDays = useMemo(() => {
    const today = new Date();
    const anchor = new Date(today);
    anchor.setDate(today.getDate() + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(anchor);
      d.setDate(anchor.getDate() - (6 - i));
      const key = d.toISOString().split("T")[0];
      return {
        key,
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: d.getDate(),
        isToday: key === todayKey,
      };
    });
  }, [weekOffset, todayKey]);

  const selectedLabel = useMemo(() => {
    const [y, m, d] = selectedDay.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const formatted = dt.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
    return selectedDay === todayKey ? `Today, ${formatted}` : formatted;
  }, [selectedDay, todayKey]);

  const completedTasks = tasks.filter((t) =>
    isCompletedOnDate(t, selectedDay),
  ).length;
  const dueTasks = tasks.length - completedTasks;
  const habitScore = tasks.length
    ? ((completedTasks / tasks.length) * 100).toFixed(1)
    : "0.0";

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const done = isCompletedOnDate(task, selectedDay);
      if (activeFilter === "Due" && done) return false;
      if (activeFilter === "Completed" && !done) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const inTitle = (task.title || "").toLowerCase().includes(q);
        const inDesc = (task.description || "").toLowerCase().includes(q);
        const inCat = (task.category || "").toLowerCase().includes(q);
        if (!inTitle && !inDesc && !inCat) return false;
      }
      return true;
    });
  }, [tasks, activeFilter, searchQuery, selectedDay]);

  const toggleTask = (task) => {
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id !== task.id) return item;
        const existing = item.completedDates || [];
        const alreadyDone = existing.includes(selectedDay);
        const nextDates = alreadyDone
          ? existing.filter((d) => d !== selectedDay)
          : [...existing, selectedDay];

        return {
          ...item,
          completedDates: nextDates,
          completed: nextDates.includes(todayKey),
          currentValue:
            item.tracking === "count" && selectedDay === todayKey
              ? !alreadyDone
                ? item.targetValue || 1
                : 0
              : item.currentValue,
        };
      }),
    );
  };

  const stepCount = (task, delta) => {
    setTasks((prev) =>
      prev.map((item) => {
        if (item.id !== task.id) return item;
        const target = Number(item.targetValue) || 1;
        const current = Number(item.currentValue) || 0;
        const next = Math.max(0, Math.min(target, current + delta));
        const reached = next >= target;
        const existing = item.completedDates || [];
        const nextDates = reached
          ? Array.from(new Set([...existing, selectedDay]))
          : existing.filter((d) => d !== selectedDay);

        return {
          ...item,
          currentValue: next,
          completedDates: nextDates,
          completed: nextDates.includes(todayKey),
        };
      }),
    );
  };

  const handleDelete = (id) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (detailTaskId === id) setDetailTaskId(null);
  };

  const handleSaveTask = (payload, editId) => {
    if (editId) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editId ? { ...item, ...payload } : item,
        ),
      );
    } else {
      const newItem = { ...payload, id: String(Date.now()) };
      setTasks((prev) => [newItem, ...prev]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.dateTitle}>{selectedLabel}</Text>
            <Text style={styles.subtitle}>
              Build consistency one tick at a time.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.addBtn}
            onPress={() => {
              setEditingTask(null);
              setShowAddModal(true);
            }}
          >
            <Plus size={16} color="#11110F" strokeWidth={2.5} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* TickOff Circular 7-Day Date Strip */}
        <View style={styles.dateStripCard}>
          <TouchableOpacity
            onPress={() => setWeekOffset((prev) => prev - 1)}
            style={styles.arrowBtn}
            activeOpacity={0.8}
          >
            <ChevronLeft size={16} color="#A39E93" strokeWidth={2.5} />
          </TouchableOpacity>

          <View style={styles.daysRow}>
            {weekDays.map((item) => {
              const isSelected = selectedDay === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setSelectedDay(item.key)}
                  activeOpacity={0.8}
                  style={styles.dayCol}
                >
                  <Text
                    style={[
                      styles.dayLabel,
                      isSelected && styles.dayLabelSelected,
                      !isSelected && item.isToday && styles.dayLabelToday,
                    ]}
                  >
                    {item.day}
                  </Text>

                  <View
                    style={[
                      styles.dayCircle,
                      isSelected && styles.dayCircleSelected,
                      !isSelected && item.isToday && styles.dayCircleToday,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        isSelected && styles.dayNumberSelected,
                        !isSelected && item.isToday && styles.dayNumberToday,
                      ]}
                    >
                      {item.date}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            onPress={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
            disabled={weekOffset === 0}
            style={[styles.arrowBtn, weekOffset === 0 && { opacity: 0.3 }]}
            activeOpacity={0.8}
          >
            <ChevronRight size={16} color="#A39E93" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {/* Filter Pills + Habit Score */}
        <View style={styles.filterScoreRow}>
          <View style={styles.filterGroup}>
            {FILTERS.map((filter) => {
              const count =
                filter === "All"
                  ? tasks.length
                  : filter === "Due"
                    ? dueTasks
                    : completedTasks;
              const isActive = activeFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  onPress={() => setActiveFilter(filter)}
                  style={[
                    styles.filterPill,
                    isActive && styles.filterPillActive,
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterText,
                      isActive && styles.filterTextActive,
                    ]}
                  >
                    {filter} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.scoreBadge}>
            <Gauge size={14} color="#FACC15" />
            <Text style={styles.scoreText}>{habitScore}%</Text>
          </View>
        </View>

        {/* Search Input */}
        <View style={styles.searchWrap}>
          <Search size={14} color="#6E6A62" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search habits or tasks..."
            placeholderTextColor="#6E6A62"
            style={styles.searchInput}
          />
        </View>

        {/* Habit / Task Cards */}
        {filteredTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <ListTodo size={36} color="#3A3A33" />
            <Text style={styles.emptyTitle}>
              {tasks.length === 0
                ? "No habits or tasks yet."
                : "No matching items found."}
            </Text>
            <Text style={styles.emptySub}>
              Tap "Add" above to start tracking.
            </Text>
          </View>
        ) : (
          filteredTasks.map((task) => {
            const c = COLOR_MAP[task.color] || COLOR_MAP.amber;
            const TaskIcon = ICON_MAP[task.icon] || Sparkles;
            const p = PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.Medium;
            const isDone = isCompletedOnDate(task, selectedDay);
            const streak = getStreak(task, selectedDay);
            const isCountHabit =
              task.tracking === "count" && Number(task.targetValue) > 0;
            const currentVal = Number(task.currentValue) || 0;
            const targetVal = Number(task.targetValue) || 1;

            return (
              <View
                key={task.id}
                style={[styles.card, isDone && styles.cardDone]}
              >
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <TouchableOpacity
                    style={styles.cardLeft}
                    activeOpacity={0.75}
                    onPress={() => setDetailTaskId(task.id)}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        {
                          backgroundColor: c.iconBg,
                          borderColor: c.iconBorder,
                        },
                      ]}
                    >
                      <TaskIcon size={18} color={c.hex} />
                    </View>

                    <View style={styles.titleBlock}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.cardTitle,
                          isDone && styles.cardTitleDone,
                        ]}
                      >
                        {task.title}
                      </Text>
                      <View style={styles.metaRow}>
                        <View
                          style={[
                            styles.kindBadge,
                            {
                              backgroundColor: c.badgeBg,
                              borderColor: c.iconBorder,
                            },
                          ]}
                        >
                          <Text style={[styles.kindText, { color: c.hex }]}>
                            {task.habitType === "quit"
                              ? "Quit Habit"
                              : task.habitType === "task"
                                ? "Task"
                                : "Habit"}
                          </Text>
                        </View>

                        {task.showStreak !== false && (
                          <Text style={styles.metaText}>
                            Streak: {streak} {streak === 1 ? "day" : "days"}
                          </Text>
                        )}

                        {task.reminder && (
                          <View style={styles.reminderRow}>
                            <Bell size={10} color="#78746B" />
                            <Text style={styles.metaText}>{task.reminder}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Actions */}
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      onPress={() => {
                        setEditingTask(task);
                        setShowAddModal(true);
                      }}
                      style={styles.iconActionBtn}
                      activeOpacity={0.75}
                    >
                      <Pencil size={13} color="#78746B" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDelete(task.id)}
                      style={styles.iconActionBtn}
                      activeOpacity={0.75}
                    >
                      <Trash2 size={13} color="#78746B" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => toggleTask(task)}
                      style={[styles.checkBtn, isDone && styles.checkBtnDone]}
                      activeOpacity={0.8}
                    >
                      <Check
                        size={16}
                        color={isDone ? "#FFFFFF" : "#D0C8BD"}
                        strokeWidth={2.5}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {task.description ? (
                  <Text style={styles.cardDesc}>{task.description}</Text>
                ) : null}

                {/* Count Habit Stepper */}
                {isCountHabit && (
                  <View style={styles.stepperBar}>
                    <TouchableOpacity
                      onPress={() => stepCount(task, -1)}
                      disabled={currentVal <= 0}
                      style={[
                        styles.stepperBtn,
                        currentVal <= 0 && { opacity: 0.35 },
                      ]}
                    >
                      <Minus size={13} color="#E5E2DC" />
                    </TouchableOpacity>

                    <View style={styles.progressTrack}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            backgroundColor: c.hex,
                            width: `${Math.min(
                              100,
                              Math.round((currentVal / targetVal) * 100),
                            )}%`,
                          },
                        ]}
                      />
                    </View>

                    <Text style={styles.stepperText}>
                      {currentVal}/{targetVal} {task.targetUnit}
                    </Text>

                    <TouchableOpacity
                      onPress={() => stepCount(task, 1)}
                      disabled={currentVal >= targetVal}
                      style={[
                        styles.stepperBtn,
                        currentVal >= targetVal && { opacity: 0.35 },
                      ]}
                    >
                      <Plus size={13} color="#E5E2DC" />
                    </TouchableOpacity>
                  </View>
                )}

                {/* Full-Width GitHub-Style 7-Row Perfect Square Heatmap */}
                <View style={styles.heatmapGrid}>
                  {Array.from({ length: HEATMAP_WEEKS }).map((_, colIdx) => (
                    <View key={colIdx} style={styles.heatmapCol}>
                      {Array.from({ length: 7 }).map((__, rowIdx) => {
                        const cellIndex = colIdx * 7 + rowIdx;
                        const daysAgo = HEATMAP_DAYS - 1 - cellIndex;
                        const d = new Date();
                        d.setDate(d.getDate() - daysAgo);
                        const cellKey = d.toISOString().split("T")[0];
                        const filled = isCompletedOnDate(task, cellKey);
                        const isSelectedCell = cellKey === selectedDay;

                        return (
                          <TouchableOpacity
                            key={cellKey}
                            onPress={() => setSelectedDay(cellKey)}
                            activeOpacity={0.75}
                            style={[
                              styles.heatmapCell,
                              {
                                backgroundColor: filled ? c.hex : c.dotEmpty,
                              },
                              isSelectedCell && styles.heatmapCellSelected,
                            ]}
                          />
                        );
                      })}
                    </View>
                  ))}
                </View>

                {/* Card Footer */}
                <View style={styles.cardFooter}>
                  <Text style={styles.categoryText}>
                    {task.category || "Personal"}
                  </Text>

                  <View
                    style={[
                      styles.priorityPill,
                      { backgroundColor: p.bg, borderColor: p.border },
                    ]}
                  >
                    <Flag size={10} color={p.text} />
                    <Text style={[styles.priorityText, { color: p.text }]}>
                      {task.priority || "Medium"}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add / Edit Habit Modal */}
      <AddHabitModal
        visible={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        initialData={editingTask}
      />

      {/* Full-Screen Habit Detail View */}
      <TaskDetailScreen
        visible={Boolean(detailTask)}
        task={detailTask}
        selectedDay={selectedDay}
        onClose={() => setDetailTaskId(null)}
        onToggleComplete={toggleTask}
        onEdit={(t) => {
          setDetailTaskId(null);
          setEditingTask(t);
          setShowAddModal(true);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0A09",
  },
  container: {
    flex: 1,
    backgroundColor: "#0A0A09",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  dateTitle: {
    color: "#F5F1EB",
    fontSize: 26,
    fontWeight: "700",
  },
  subtitle: {
    color: "#8E897F",
    fontSize: 12,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FACC15",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  addBtnText: {
    color: "#11110F",
    fontSize: 13,
    fontWeight: "700",
  },
  dateStripCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#11110F",
    borderColor: "#1F1F1B",
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 18,
  },
  arrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#181815",
    borderColor: "#262622",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
  },
  daysRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 2,
  },
  dayCol: {
    alignItems: "center",
    gap: 8,
  },
  dayLabel: {
    color: "#6E6A62",
    fontSize: 11,
    fontWeight: "500",
  },
  dayLabelSelected: {
    color: "#FACC15",
    fontWeight: "700",
  },
  dayLabelToday: {
    color: "#F5F1EB",
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "#262622",
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleSelected: {
    backgroundColor: "#FACC15",
    borderColor: "#FDE047",
    shadowColor: "#FACC15",
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  dayCircleToday: {
    borderColor: "rgba(250, 204, 21, 0.6)",
    backgroundColor: "rgba(250, 204, 21, 0.1)",
  },
  dayNumber: {
    color: "#8E897F",
    fontSize: 13,
    fontWeight: "700",
  },
  dayNumberSelected: {
    color: "#11110F",
  },
  dayNumberToday: {
    color: "#FACC15",
  },
  filterScoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  filterGroup: {
    flexDirection: "row",
    backgroundColor: "#141412",
    borderColor: "#242420",
    borderWidth: 1,
    borderRadius: 999,
    padding: 3,
  },
  filterPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  filterPillActive: {
    backgroundColor: "#FACC15",
  },
  filterText: {
    color: "#9E998E",
    fontSize: 11,
    fontWeight: "600",
  },
  filterTextActive: {
    color: "#11110F",
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#141412",
    borderColor: "#242420",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  scoreText: {
    color: "#F5F1EB",
    fontSize: 12,
    fontWeight: "700",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#141412",
    borderColor: "#242420",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    color: "#F5F1EB",
    fontSize: 13,
    padding: 0,
  },
  emptyCard: {
    backgroundColor: "#121210",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 48,
    alignItems: "center",
  },
  emptyTitle: {
    color: "#E5E2DC",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 12,
  },
  emptySub: {
    color: "#6E6A62",
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    backgroundColor: "#141412",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },
  cardDone: {
    backgroundColor: "#11110F",
    opacity: 0.92,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: {
    flex: 1,
  },
  cardTitle: {
    color: "#F5F1EB",
    fontSize: 15,
    fontWeight: "700",
  },
  cardTitleDone: {
    color: "#78746B",
    textDecorationLine: "line-through",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  kindBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  kindText: {
    fontSize: 10,
    fontWeight: "600",
  },
  metaText: {
    color: "#78746B",
    fontSize: 11,
  },
  reminderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2A2A25",
    alignItems: "center",
    justifyContent: "center",
  },
  checkBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#1F1F1B",
    borderColor: "#33332C",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBtnDone: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  cardDesc: {
    color: "#8E897F",
    fontSize: 12,
    marginTop: 10,
    lineHeight: 17,
  },
  stepperBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
    backgroundColor: "#181815",
    borderColor: "#22221E",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  stepperBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: "#141412",
    borderColor: "#2E2E28",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#262622",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  stepperText: {
    color: "#F5F1EB",
    fontSize: 11,
    fontWeight: "600",
  },
  heatmapGrid: {
    flexDirection: "row",
    width: "100%",
    gap: 3,
    marginTop: 14,
  },
  heatmapCol: {
    flex: 1,
    flexDirection: "column",
    gap: 3,
  },
  heatmapCell: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 2.5,
  },
  heatmapCellSelected: {
    borderWidth: 1.5,
    borderColor: "#FACC15",
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopColor: "#1E1E1A",
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 10,
  },
  categoryText: {
    color: "#6E6A62",
    fontSize: 11,
  },
  priorityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "700",
  },
});