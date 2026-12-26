import { useState, useMemo } from "react";
import {
  Clock,
  Footprints,
  CheckCircle2,
  BookOpen,
  ArrowUpRight,
  Check,
  Bell,
  Dumbbell,
  Droplets,
  Sunrise,
  Code2,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import QuickCapture from "../components/dashboard/QuickCapture";

const INITIAL_ITEMS = [
  {
    id: 1,
    title: "Wake Up Early",
    type: "Habit",
    time: "06:30 AM",
    streak: "4 days",
    completed: true,
    icon: Sunrise,
    color: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    badge: "bg-amber-500/15 text-amber-400",
  },
  {
    id: 2,
    title: "Exercise",
    type: "Habit",
    time: "07:00 AM",
    streak: "2 days",
    completed: false,
    icon: Dumbbell,
    color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    badge: "bg-emerald-500/15 text-emerald-400",
  },
  {
    id: 3,
    title: "Drink Water (0/3 L)",
    type: "Habit",
    time: "All day",
    streak: "0 days",
    completed: false,
    icon: Droplets,
    color: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    badge: "bg-sky-500/15 text-sky-400",
  },
  {
    id: 4,
    title: "DSA Practice",
    type: "Task",
    time: "08:00 PM",
    streak: null,
    completed: false,
    icon: Code2,
    color: "bg-purple-500/15 text-purple-400 border-purple-500/25",
    badge: "bg-purple-500/15 text-purple-400",
  },
];

export default function Dashboard() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [filter, setFilter] = useState("all"); // "all" | "due"

  // Dynamic date & greeting (fixes the mismatched date bug)
  const { formattedDate, greeting } = useMemo(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

    const hour = now.getHours();
    const greet =
      hour < 12
        ? "Good morning"
        : hour < 17
        ? "Good afternoon"
        : "Good evening";

    return { formattedDate: dateStr, greeting: greet };
  }, []);

  const toggleComplete = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const completedCount = items.filter((i) => i.completed).length;
  const dueCount = items.length - completedCount;
  const habitScore =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const visibleItems =
    filter === "due" ? items.filter((i) => !i.completed) : items;

  const metrics = [
    {
      title: "Focus Time",
      value: "--",
      subtitle: "No active timer session",
      icon: Clock,
    },
    {
      title: "Steps Walked",
      value: "--",
      subtitle: "No device connected",
      icon: Footprints,
    },
    {
      title: "Tasks Completed",
      value: `${completedCount}/${items.length}`,
      subtitle: `${habitScore}% habit score today`,
      icon: CheckCircle2,
    },
    {
      title: "Learning Hours",
      value: "--",
      subtitle: "No learning data recorded",
      icon: BookOpen,
    },
  ];

  return (
    <main className="p-6 lg:p-8 space-y-8 bg-[#F5F1EB] dark:bg-[#0D0D0C] min-h-screen w-full overflow-x-hidden">
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#8B8176] dark:text-[#A39E93]">
            {formattedDate}
          </p>

          <h1 className="text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB] mt-1.5 tracking-tight">
            {greeting}, Sumit.
          </h1>

          <p className="text-[#8B8176] dark:text-[#8E897F] mt-1.5 text-sm">
            A new day. A new opportunity to grow.
          </p>
        </div>

        {/* Habit Score Pill (from TickOff) */}
        <div className="inline-flex items-center gap-3 self-start sm:self-auto px-4 py-2.5 rounded-2xl bg-white dark:bg-[#161614] border border-[#E9E2D8] dark:border-[#262622]">
          <div className="h-8 w-8 rounded-full border-2 border-amber-400/30 flex items-center justify-center">
            <span className="text-[11px] font-bold text-amber-400">
              {habitScore}%
            </span>
          </div>
          <div className="leading-tight">
            <p className="text-[11px] uppercase tracking-wider text-[#8B8176] dark:text-[#8E897F]">
              Daily Score
            </p>
            <p className="text-sm font-medium text-[#292621] dark:text-[#F5F1EB]">
              {completedCount} of {items.length} done
            </p>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} />
        ))}
      </section>

      {/* Main Dashboard */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        {/* Today's Habits & Tasks (Combined TickOff + HabitNow style) */}
        <div className="xl:col-span-2 bg-white dark:bg-[#141412] border border-[#E9E2D8] dark:border-[#262622] rounded-2xl p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB] text-lg">
                Today's Habits & Tasks
              </h2>
              <p className="text-sm text-[#8B8176] dark:text-[#8E897F] mt-0.5">
                Your day, one activity at a time.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Filter Pills (from TickOff) */}
              <div className="flex items-center p-1 rounded-xl bg-[#F5F1EB] dark:bg-[#1E1E1B] border border-[#E9E2D8] dark:border-[#2C2C27]">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    filter === "all"
                      ? "bg-[#FACC15] text-[#141412]"
                      : "text-[#77716A] dark:text-[#A39E93] hover:text-[#F5F1EB]"
                  }`}
                >
                  All ({items.length})
                </button>
                <button
                  onClick={() => setFilter("due")}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    filter === "due"
                      ? "bg-[#FACC15] text-[#141412]"
                      : "text-[#77716A] dark:text-[#A39E93] hover:text-[#F5F1EB]"
                  }`}
                >
                  Due ({dueCount})
                </button>
              </div>

              <button className="text-sm text-[#A88D70] dark:text-[#FACC15] hover:opacity-80 flex items-center gap-1 transition-opacity cursor-pointer">
                View all <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          {/* Items List */}
          <div className="space-y-3">
            {visibleItems.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2
                  size={32}
                  className="mx-auto text-emerald-400/70"
                />
                <p className="text-[#292621] dark:text-[#E5E2DC] mt-3 text-sm font-medium">
                  All caught up for today!
                </p>
                <p className="text-xs text-[#8B8176] dark:text-[#8E897F] mt-1">
                  Every habit and task in this filter is complete.
                </p>
              </div>
            ) : (
              visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border transition-all ${
                      item.completed
                        ? "bg-[#F9F6F1] dark:bg-[#191916]/60 border-[#E9E2D8] dark:border-[#23231F] opacity-70"
                        : "bg-[#FDFCFA] dark:bg-[#1B1B18] border-[#E9E2D8] dark:border-[#2A2A25] hover:border-[#D6B995] dark:hover:border-[#3D3D36]"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Colored Icon Badge */}
                      <div
                        className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${item.color}`}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            item.completed
                              ? "line-through text-[#8B8176] dark:text-[#8E897F]"
                              : "text-[#292621] dark:text-[#F5F1EB]"
                          }`}
                        >
                          {item.title}
                        </p>

                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {/* Habit / Task Tag (from HabitNow) */}
                          <span
                            className={`text-[10px] font-medium px-2 py-0.5 rounded-md ${item.badge}`}
                          >
                            {item.type}
                          </span>

                          <span className="inline-flex items-center gap-1 text-[11px] text-[#8B8176] dark:text-[#8E897F]">
                            <Bell size={11} />
                            {item.time}
                          </span>

                          {item.streak && (
                            <span className="text-[11px] text-[#8B8176] dark:text-[#8E897F]">
                              • Streak: {item.streak}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right-side Toggle Check Circle */}
                    <button
                      onClick={() => toggleComplete(item.id)}
                      aria-label={`Mark ${item.title} as ${
                        item.completed ? "pending" : "completed"
                      }`}
                      className={`h-8 w-8 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        item.completed
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-[#C6B6A4] dark:border-[#3D3D36] text-transparent hover:border-amber-400 hover:bg-amber-400/10"
                      }`}
                    >
                      <Check size={15} strokeWidth={2.5} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Capture */}
        <QuickCapture />
      </section>
    </main>
  );
}