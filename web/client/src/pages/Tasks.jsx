import { useMemo, useState } from "react";
import {
  Check,
  Plus,
  Minus,
  Trash2,
  Pencil,
  Flag,
  FilePlus2,
  Gauge,
  ListTodo,
  Bell,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";
import AddHabitModal, {
  getColorStyle,
  getIconComponent,
} from "../components/task/AddHabitModal";

const filters = ["All", "Due", "Completed"];

const priorityPillStyles = {
  High: "bg-red-500/15 text-red-400 border-red-500/25",
  Medium: "bg-amber-500/15 text-amber-400 border-amber-500/25",
  Low: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
};

export default function Tasks() {
  const {
    data,
    addCapture,
    updateCapture,
    deleteCapture,
    capturesLoading,
    saving,
    error,
  } = useLifeOS();

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [weekOffset, setWeekOffset] = useState(0);

  const todayKey = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [selectedDay, setSelectedDay] = useState(todayKey);

  // Check whether a task is completed on a specific YYYY-MM-DD date
  const isCompletedOnDate = (task, dateKey) => {
    if (Array.isArray(task.completedDates)) {
      return task.completedDates.includes(dateKey);
    }
    // Fallback for older tasks that only have the boolean `completed`
    return dateKey === todayKey && Boolean(task.completed);
  };

  // Calculate current streak ending on selectedDay
  const getStreak = (task, endDateKey) => {
    const dates = Array.isArray(task.completedDates)
      ? new Set(task.completedDates)
      : task.completed
      ? new Set([todayKey])
      : new Set();

    let streak = 0;
    const [y, m, d] = endDateKey.split("-").map(Number);
    const cursor = new Date(y, m - 1, d);

    while (dates.has(cursor.toISOString().split("T")[0])) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  };

  // TickOff-style 7-day circular date strip with navigation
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

  const tasks = useMemo(
    () =>
      (data?.captures || [])
        .filter((entry) => entry.type === "Task")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [data?.captures]
  );

  const completedTasks = tasks.filter((t) =>
    isCompletedOnDate(t, selectedDay)
  ).length;
  const dueTasks = tasks.length - completedTasks;
  const habitScore = tasks.length
    ? ((completedTasks / tasks.length) * 100).toFixed(1)
    : "0.0";

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const doneForSelectedDay = isCompletedOnDate(task, selectedDay);
      if (activeFilter === "Due" && doneForSelectedDay) return false;
      if (activeFilter === "Completed" && !doneForSelectedDay) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesTitle = (task.title || "").toLowerCase().includes(q);
        const matchesDesc = (task.description || "").toLowerCase().includes(q);
        const matchesCat = (task.category || "").toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesCat) return false;
      }

      return true;
    });
  }, [tasks, activeFilter, searchQuery, selectedDay]);

  const openCreateModal = () => {
    setEditingTask(null);
    setShowAddModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setShowAddModal(true);
  };

  const handleSaveTask = async (payload, editId) => {
    if (editId) {
      await updateCapture(editId, payload);
    } else {
      await addCapture(payload);
    }
  };

  const toggleTask = (task) => {
    if (saving) return;

    const existingDates = Array.isArray(task.completedDates)
      ? [...task.completedDates]
      : task.completed
      ? [todayKey]
      : [];

    const alreadyDone = existingDates.includes(selectedDay);
    const nextDates = alreadyDone
      ? existingDates.filter((d) => d !== selectedDay)
      : [...existingDates, selectedDay];

    const updates = {
      completedDates: nextDates,
      completed: nextDates.includes(todayKey),
    };

    if (
      task.tracking === "count" &&
      task.targetValue &&
      selectedDay === todayKey
    ) {
      updates.currentValue = !alreadyDone ? Number(task.targetValue) : 0;
    }

    updateCapture(task.id, updates).catch(() => {});
  };

  const stepCount = (task, delta) => {
    if (saving) return;
    const target = Number(task.targetValue) || 1;
    const current = Number(task.currentValue) || 0;
    const next = Math.max(0, Math.min(target, current + delta));
    const reachedTarget = next >= target;

    const existingDates = Array.isArray(task.completedDates)
      ? [...task.completedDates]
      : task.completed
      ? [todayKey]
      : [];

    const nextDates = reachedTarget
      ? Array.from(new Set([...existingDates, selectedDay]))
      : existingDates.filter((d) => d !== selectedDay);

    updateCapture(task.id, {
      currentValue: next,
      completedDates: nextDates,
      completed: nextDates.includes(todayKey),
    }).catch(() => {});
  };

  const changePriority = (task, priority) => {
    if (saving) return;
    updateCapture(task.id, { priority }).catch(() => {});
  };

  const handleDelete = (id) => {
    if (saving) return;
    deleteCapture(id).catch(() => {});
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F5F1EB] p-6 dark:bg-[#0A0A09] lg:p-8">
      {/* Top Bar */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#292621] dark:text-[#F5F1EB]">
            {selectedLabel}
          </h1>
          <p className="mt-1 text-sm text-[#8B8176] dark:text-[#8E897F]">
            Build consistency one tick at a time.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#A88D70] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-[#FACC15] dark:text-[#11110F]"
        >
          <Plus size={17} strokeWidth={2.5} />
          Add Habit / Task
        </button>
      </div>

      {/* TickOff Circular 7-Day Date Strip */}
      <div className="mb-7 flex items-center justify-between gap-3 rounded-3xl border border-[#E9E2D8] bg-white px-4 py-6 dark:border-[#1F1F1B] dark:bg-[#11110F] sm:px-8">
        <button
          onClick={() => setWeekOffset((prev) => prev - 1)}
          title="Previous 7 days"
          aria-label="Previous 7 days"
          className="mt-5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E9E2D8] bg-[#F8F6F2] text-[#655B50] transition-all hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-[#11110F] dark:border-[#262622] dark:bg-[#181815] dark:text-[#A39E93] dark:hover:border-[#FACC15] dark:hover:bg-[#FACC15] dark:hover:text-[#11110F]"
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>

        <div className="flex flex-1 items-center justify-around gap-2 overflow-visible px-3 py-3">
          {weekDays.map((item) => {
            const isSelected = selectedDay === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setSelectedDay(item.key)}
                className="group flex shrink-0 cursor-pointer flex-col items-center gap-2.5"
              >
                <span
                  className={`text-xs font-medium transition-colors ${
                    isSelected
                      ? "font-semibold text-[#D97706] dark:text-[#FACC15]"
                      : item.isToday
                      ? "text-[#292621] dark:text-[#F5F1EB]"
                      : "text-[#958B80] group-hover:text-[#A39E93] dark:text-[#6E6A62]"
                  }`}
                >
                  {item.day}
                </span>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-bold transition-all sm:h-12 sm:w-12 ${
                    isSelected
                      ? "scale-105 border-[#FACC15] bg-gradient-to-br from-[#FDE047] to-[#F59E0B] text-[#11110F] shadow-lg shadow-amber-500/25 ring-4 ring-[#FACC15]/20"
                      : item.isToday
                      ? "border-[#FACC15]/60 bg-[#FACC15]/10 text-[#D97706] dark:text-[#FACC15]"
                      : "border-[#E9E2D8] bg-transparent text-[#655B50] group-hover:border-[#FACC15]/40 group-hover:text-[#292621] dark:border-[#262622] dark:text-[#8E897F] dark:group-hover:border-[#FACC15]/40 dark:group-hover:text-[#F5F1EB]"
                  }`}
                >
                  {item.date}
                </div>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
          disabled={weekOffset === 0}
          title="Next 7 days"
          aria-label="Next 7 days"
          className="mt-5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E9E2D8] bg-[#F8F6F2] text-[#655B50] transition-all hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-[#11110F] disabled:cursor-not-allowed disabled:opacity-30 dark:border-[#262622] dark:bg-[#181815] dark:text-[#A39E93]"
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>
      </div>

      {/* Filter Pills + Search + Habit Score */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#958B80] dark:text-[#6E6A62]">
              Filter
            </span>
            <div className="inline-flex items-center rounded-full border border-[#E9E2D8] bg-white p-1 dark:border-[#242420] dark:bg-[#141412]">
              {filters.map((filter) => {
                const count =
                  filter === "All"
                    ? tasks.length
                    : filter === "Due"
                    ? dueTasks
                    : completedTasks;
                const isActive = activeFilter === filter;

                return (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-[#A88D70] text-white dark:bg-[#FACC15] dark:text-[#11110F]"
                        : "text-[#655B50] hover:text-[#292621] dark:text-[#9E998E] dark:hover:text-[#F5F1EB]"
                    }`}
                  >
                    {filter} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#958B80] dark:text-[#6E6A62]"
            />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search habits or tasks..."
              className="w-56 rounded-full border border-[#E9E2D8] bg-white py-2 pl-9 pr-4 text-xs text-[#292621] outline-none focus:border-[#A88D70] dark:border-[#242420] dark:bg-[#141412] dark:text-[#F5F1EB] dark:focus:border-[#FACC15]"
            />
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#958B80] dark:text-[#6E6A62]">
            Habit Score
          </span>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E2D8] bg-white px-4 py-2 dark:border-[#242420] dark:bg-[#141412]">
            <Gauge size={16} className="text-[#A88D70] dark:text-[#FACC15]" />
            <span className="text-sm font-bold text-[#292621] dark:text-[#F5F1EB]">
              {habitScore}%
            </span>
          </div>
        </div>
      </div>

      {capturesLoading && (
        <p className="mb-4 text-xs text-[#958B80]">Loading your tasks...</p>
      )}
      {error && (
        <p role="alert" className="mb-4 text-xs text-red-500 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Habit / Task Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-3xl border border-[#E9E2D8] bg-white py-20 text-center dark:border-[#22221E] dark:bg-[#121210]">
          <ListTodo
            size={36}
            className="mx-auto text-[#C6B6A4] dark:text-[#3A3A33]"
          />
          <p className="mt-4 text-sm font-medium text-[#292621] dark:text-[#E5E2DC]">
            {tasks.length === 0
              ? "No habits or tasks yet."
              : "No matching items found."}
          </p>
          <p className="mt-1.5 text-xs text-[#958B80] dark:text-[#6E6A62]">
            Click "Add Habit / Task" above to start tracking.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredTasks.map((task) => {
            const p = task.priority || "Medium";
            const colorStyle = getColorStyle(task.color || "amber");
            const TaskIcon = getIconComponent(task.icon || "sparkles");
            const isDone = isCompletedOnDate(task, selectedDay);
            const streakCount = getStreak(task, selectedDay);
            const isCountHabit =
              task.tracking === "count" && Number(task.targetValue) > 0;
            const currentVal = Number(task.currentValue) || 0;
            const targetVal = Number(task.targetValue) || 1;

            return (
              <div
                key={task.id}
                className={`group rounded-3xl border p-5 transition-all ${
                  isDone
                    ? "border-[#E9E2D8] bg-[#FAF8F4] dark:border-[#22221E] dark:bg-[#11110F]/90"
                    : "border-[#E9E2D8] bg-white hover:border-[#D6B995] dark:border-[#22221E] dark:bg-[#141412] dark:hover:border-[#35352E]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 ${colorStyle.iconWrap}`}
                    >
                      <TaskIcon size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3
                        className={`truncate text-base font-semibold ${
                          isDone
                            ? "text-[#958B80] line-through dark:text-[#78746B]"
                            : "text-[#292621] dark:text-[#F5F1EB]"
                        }`}
                      >
                        {task.title}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#958B80] dark:text-[#78746B]">
                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${colorStyle.badge}`}
                        >
                          {task.habitType === "quit"
                            ? "Quit Habit"
                            : task.habitType === "task"
                            ? "Task"
                            : "Habit"}
                        </span>

                        {task.showStreak !== false && (
                          <span>
                            Streak: {streakCount}{" "}
                            {streakCount === 1 ? "day" : "days"}
                          </span>
                        )}

                        {isCountHabit && (
                          <span>
                            • {currentVal}/{targetVal} {task.targetUnit}
                          </span>
                        )}

                        {task.reminder && (
                          <span className="inline-flex items-center gap-1">
                            • <Bell size={11} /> {task.reminder}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions: Edit, Delete, Complete */}
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => openEditModal(task)}
                      title="Edit"
                      aria-label={`Edit ${task.title}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E9E2D8] bg-transparent text-[#958B80] transition hover:border-[#FACC15]/50 hover:bg-[#FACC15]/10 hover:text-[#D97706] dark:border-[#2A2A25] dark:text-[#78746B] dark:hover:text-[#FACC15]"
                    >
                      <Pencil size={14} />
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      title="Delete"
                      aria-label={`Delete ${task.title}`}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E9E2D8] bg-transparent text-[#958B80] transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-400 dark:border-[#2A2A25] dark:text-[#78746B]"
                    >
                      <Trash2 size={14} />
                    </button>

                    <button
                      onClick={() => toggleTask(task)}
                      aria-label={
                        isDone ? "Mark as pending" : "Mark as completed"
                      }
                      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all ${
                        isDone
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-[#D8C7B4] bg-[#F5F1EB] text-[#655B50] hover:border-[#FACC15] hover:bg-[#FACC15] hover:text-[#11110F] dark:border-[#33332C] dark:bg-[#1F1F1B] dark:text-[#D0C8BD]"
                      }`}
                    >
                      <Check size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                {task.description && (
                  <p className="mt-3 text-xs leading-relaxed text-[#77716A] dark:text-[#8E897F]">
                    {task.description}
                  </p>
                )}

                {/* Count Habit Stepper Bar */}
                {isCountHabit && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#EEE8DF] bg-[#FAF8F4] px-3 py-2 dark:border-[#22221E] dark:bg-[#181815]">
                    <button
                      onClick={() => stepCount(task, -1)}
                      disabled={currentVal <= 0 || saving}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E9E2D8] bg-white text-[#655B50] disabled:opacity-40 dark:border-[#2E2E28] dark:bg-[#141412] dark:text-[#E5E2DC]"
                    >
                      <Minus size={13} />
                    </button>
                    <div className="flex-1">
                      <div className="h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#262622]">
                        <div
                          className={`h-full rounded-full transition-all ${colorStyle.dotActive}`}
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((currentVal / targetVal) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#292621] dark:text-[#F5F1EB]">
                      {currentVal}/{targetVal} {task.targetUnit}
                    </span>
                    <button
                      onClick={() => stepCount(task, 1)}
                      disabled={currentVal >= targetVal || saving}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E9E2D8] bg-white text-[#655B50] disabled:opacity-40 dark:border-[#2E2E28] dark:bg-[#141412] dark:text-[#E5E2DC]"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                )}

                {/* GitHub-Style Perfect Square Contribution Heatmap */}
                <div className="mt-5 flex items-center gap-2 overflow-visible pb-1">
                  {/* Weekday Labels */}
                  <div className="grid grid-rows-7 gap-1 pr-1 text-[9px] leading-none text-[#8B8176] dark:text-[#6E6A62]">
                    <span></span>
                    <span>M</span>
                    <span></span>
                    <span>W</span>
                    <span></span>
                    <span>F</span>
                    <span></span>
                  </div>

                  {/* 7-Row x 26-Week Perfect Squares */}
                  <div className="grid grid-flow-col grid-rows-7 gap-1">
                    {Array.from({ length: 182 }).map((_, idx) => {
                      const daysAgo = 181 - idx;
                      const cellDate = new Date();
                      cellDate.setDate(cellDate.getDate() - daysAgo);

                      const cellKey = cellDate.toISOString().split("T")[0];
                      const dateStr = cellDate.toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      });

                      const filled = isCompletedOnDate(task, cellKey);
                      const isSelectedCell = cellKey === selectedDay;

                      return (
                        <div key={idx} className="group/cell relative">
                          <span
                            onClick={() => setSelectedDay(cellKey)}
                            className={`block h-3 w-3 cursor-pointer rounded-[3px] transition-all duration-150 ${
                              filled
                                ? `${colorStyle.dotActive} ring-1 ring-white/20`
                                : `${colorStyle.dotEmpty} hover:ring-1 hover:ring-white/40`
                            } ${
                              isSelectedCell
                                ? "ring-2 ring-[#FACC15] ring-offset-1 ring-offset-[#141412]"
                                : ""
                            } group-hover/cell:scale-125`}
                          />

                          {/* Instant Hover Tooltip */}
                          <div className="pointer-events-none absolute -top-9 left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#2E2E28] bg-[#161614] px-2.5 py-1 text-[10px] font-medium text-[#F5F1EB] shadow-xl group-hover/cell:block">
                            <span className="font-semibold">{dateStr}</span>
                            <span className="ml-1.5 text-[#8E897F]">
                              • {filled ? "Done" : "No log"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EEE8DF] pt-3 dark:border-[#1E1E1A]">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#958B80] dark:text-[#6E6A62]">
                    <FilePlus2 size={13} />
                    {task.category || "Personal"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Flag
                      size={12}
                      className="text-[#958B80] dark:text-[#6E6A62]"
                    />
                    <select
                      value={p}
                      onChange={(e) => changePriority(task, e.target.value)}
                      aria-label="Priority"
                      className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[10px] font-semibold outline-none ${
                        priorityPillStyles[p] || priorityPillStyles.Medium
                      }`}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Habit & Task Modal */}
      <AddHabitModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        saving={saving}
        initialData={editingTask}
      />
    </main>
  );
}