import { useEffect, useMemo, useState } from "react";
import {
  X,
  Search,
  Sunrise,
  Dumbbell,
  Droplets,
  Code2,
  BookOpen,
  Brain,
  HeartPulse,
  Flame,
  Coffee,
  Moon,
  Footprints,
  Music,
  Wallet,
  Target,
  Sparkles,
  Utensils,
  Bike,
  Timer,
  Ban,
} from "lucide-react";

export const COLOR_OPTIONS = [
  {
    id: "amber",
    hex: "#FACC15",
    iconWrap: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    dotActive: "bg-amber-400",
    dotEmpty: "bg-amber-500/10",
  },
  {
    id: "emerald",
    hex: "#34D399",
    iconWrap: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    dotActive: "bg-emerald-400",
    dotEmpty: "bg-emerald-500/10",
  },
  {
    id: "sky",
    hex: "#38BDF8",
    iconWrap: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    badge: "bg-sky-500/15 text-sky-400 border-sky-500/25",
    dotActive: "bg-sky-400",
    dotEmpty: "bg-sky-500/10",
  },
  {
    id: "purple",
    hex: "#C084FC",
    iconWrap: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    badge: "bg-purple-500/15 text-purple-400 border-purple-500/25",
    dotActive: "bg-purple-400",
    dotEmpty: "bg-purple-500/10",
  },
  {
    id: "rose",
    hex: "#FB7185",
    iconWrap: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    badge: "bg-rose-500/15 text-rose-400 border-rose-500/25",
    dotActive: "bg-rose-400",
    dotEmpty: "bg-rose-500/10",
  },
  {
    id: "orange",
    hex: "#FB923C",
    iconWrap: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    badge: "bg-orange-500/15 text-orange-400 border-orange-500/25",
    dotActive: "bg-orange-400",
    dotEmpty: "bg-orange-500/10",
  },
];

export const ICON_OPTIONS = [
  { id: "sparkles", label: "General", category: "All", icon: Sparkles },
  { id: "sunrise", label: "Wake Up", category: "Mind & Sleep", icon: Sunrise },
  { id: "moon", label: "Sleep", category: "Mind & Sleep", icon: Moon },
  { id: "brain", label: "Meditate", category: "Mind & Sleep", icon: Brain },
  { id: "dumbbell", label: "Exercise", category: "Fitness & Sports", icon: Dumbbell },
  { id: "footprints", label: "Walk / Run", category: "Fitness & Sports", icon: Footprints },
  { id: "bike", label: "Cycling", category: "Fitness & Sports", icon: Bike },
  { id: "flame", label: "Streak", category: "Fitness & Sports", icon: Flame },
  { id: "droplets", label: "Water", category: "Health & Care", icon: Droplets },
  { id: "heart", label: "Health", category: "Health & Care", icon: HeartPulse },
  { id: "utensils", label: "Diet", category: "Health & Care", icon: Utensils },
  { id: "coffee", label: "No Caffeine", category: "Health & Care", icon: Coffee },
  { id: "ban", label: "Quit Habit", category: "Health & Care", icon: Ban },
  { id: "code", label: "Coding / DSA", category: "Study & Work", icon: Code2 },
  { id: "book", label: "Reading", category: "Study & Work", icon: BookOpen },
  { id: "timer", label: "Focus Timer", category: "Study & Work", icon: Timer },
  { id: "target", label: "Goal", category: "Study & Work", icon: Target },
  { id: "wallet", label: "Finance", category: "Study & Work", icon: Wallet },
  { id: "music", label: "Music", category: "Mind & Sleep", icon: Music },
];

const ICON_CATEGORIES = [
  "All",
  "Fitness & Sports",
  "Health & Care",
  "Study & Work",
  "Mind & Sleep",
];

const CATEGORIES = [
  "Health & Fitness",
  "Career & Academics",
  "Mental Wellness",
  "Reading & Growth",
  "Finance",
  "Personal",
];

const WEEK_DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const getColorStyle = (colorId) =>
  COLOR_OPTIONS.find((c) => c.id === colorId) || COLOR_OPTIONS[0];

export const getIconComponent = (iconId) =>
  (ICON_OPTIONS.find((i) => i.id === iconId) || ICON_OPTIONS[0]).icon;

export default function AddHabitModal({
  isOpen,
  onClose,
  onSave,
  saving,
  initialData = null,
}) {
  const isEditing = Boolean(initialData);

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newColor, setNewColor] = useState("amber");
  const [newIcon, setNewIcon] = useState("sparkles");
  const [habitType, setHabitType] = useState("build");
  const [frequency, setFrequency] = useState("everyday");
  const [selectedDays, setSelectedDays] = useState(["Mon", "Wed", "Fri"]);
  const [tracking, setTracking] = useState("tick");
  const [targetValue, setTargetValue] = useState("3");
  const [targetUnit, setTargetUnit] = useState("Liters");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("08:00");
  const [category, setCategory] = useState("Personal");
  const [newPriority, setNewPriority] = useState("Medium");
  const [showStreak, setShowStreak] = useState(true);

  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState("");
  const [iconCategory, setIconCategory] = useState("All");

  // Populate form when opening for Edit, or reset when opening for Create
  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setNewTitle(initialData.title || "");
      setNewDesc(initialData.description || "");
      setNewColor(initialData.color || "amber");
      setNewIcon(initialData.icon || "sparkles");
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
      setNewPriority(initialData.priority || "Medium");
      setShowStreak(initialData.showStreak !== false);
    } else {
      setNewTitle("");
      setNewDesc("");
      setNewColor("amber");
      setNewIcon("sparkles");
      setHabitType("build");
      setFrequency("everyday");
      setSelectedDays(["Mon", "Wed", "Fri"]);
      setTracking("tick");
      setTargetValue("3");
      setTargetUnit("Liters");
      setReminderEnabled(false);
      setReminderTime("08:00");
      setCategory("Personal");
      setNewPriority("Medium");
      setShowStreak(true);
    }

    setShowIconPicker(false);
    setIconSearch("");
    setIconCategory("All");
  }, [isOpen, initialData]);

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

  if (!isOpen) return null;

  const handleClose = () => {
    setShowIconPicker(false);
    onClose();
  };

  const toggleDayPill = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || saving) return;

    const payload = {
      type: "Task",
      title: newTitle.trim(),
      description: newDesc.trim(),
      priority: newPriority,
      habitType,
      color: newColor,
      icon: newIcon,
      frequency,
      selectedDays: frequency === "specific_days" ? selectedDays : [],
      tracking,
      targetValue: tracking === "count" ? Number(targetValue) || 1 : null,
      targetUnit: tracking === "count" ? targetUnit.trim() : "",
      currentValue:
        tracking === "count" ? Number(initialData?.currentValue) || 0 : 0,
      reminder: reminderEnabled ? reminderTime : null,
      category,
      showStreak,
    };

    try {
      await onSave(payload, initialData?.id);
      onClose();
    } catch {
      // Context exposes error
    }
  };

  const SelectedPreviewIcon = getIconComponent(newIcon);
  const selectedColorStyle = getColorStyle(newColor);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E9E2D8] bg-white shadow-2xl dark:border-[#262622] dark:bg-[#141412]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E9E2D8] px-6 py-4 dark:border-[#22221E]">
          <h2 className="text-lg font-bold text-[#292621] dark:text-[#F5F1EB]">
            {isEditing ? "Edit Habit / Task" : "Add Habit / Task"}
          </h2>
          <button
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#8B8176] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="add-habit-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          {/* Title, Description + Color/Icon Row */}
          <div className="space-y-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Enter Habit or Task Title (e.g., Wake Up Early)"
              required
              autoFocus
              className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] px-4 py-3 text-sm font-medium text-[#292621] outline-none focus:border-[#A88D70] dark:border-[#2A2A25] dark:bg-[#1B1B18] dark:text-[#F5F1EB] dark:focus:border-[#FACC15]"
            />

            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Enter Description (optional)"
              className="w-full rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] px-4 py-2.5 text-sm text-[#292621] outline-none focus:border-[#A88D70] dark:border-[#2A2A25] dark:bg-[#1B1B18] dark:text-[#F5F1EB] dark:focus:border-[#FACC15]"
            />

            {/* Color Picker + Icon Picker Button */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E9E2D8] bg-[#FAF8F4] p-3.5 dark:border-[#242420] dark:bg-[#191916]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-[#8B8176] dark:text-[#9E998E]">
                  Color
                </span>
                <div className="flex items-center gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewColor(c.id)}
                      title={c.id}
                      className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                        newColor === c.id
                          ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#191916]"
                          : "opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowIconPicker((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-xl border border-[#E9E2D8] bg-white px-3 py-1.5 text-xs font-medium text-[#292621] transition hover:border-[#FACC15] dark:border-[#2E2E28] dark:bg-[#141412] dark:text-[#F5F1EB] cursor-pointer"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${selectedColorStyle.iconWrap}`}
                  >
                    <SelectedPreviewIcon size={15} />
                  </span>
                  Change Icon
                </button>

                {showIconPicker && (
                  <div className="absolute right-0 top-12 z-20 w-72 rounded-2xl border border-[#E9E2D8] bg-white p-3.5 shadow-2xl dark:border-[#2C2C27] dark:bg-[#161614]">
                    <div className="relative mb-2.5">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B8176]"
                      />
                      <input
                        value={iconSearch}
                        onChange={(e) => setIconSearch(e.target.value)}
                        placeholder="Search icons..."
                        className="w-full rounded-lg border border-[#E9E2D8] bg-[#F8F6F2] py-1.5 pl-8 pr-3 text-xs text-[#292621] outline-none dark:border-[#2C2C27] dark:bg-[#1E1E1B] dark:text-[#F5F1EB]"
                      />
                    </div>

                    <div className="mb-2.5 flex gap-1 overflow-x-auto pb-1">
                      {ICON_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setIconCategory(cat)}
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition cursor-pointer ${
                            iconCategory === cat
                              ? "bg-[#FACC15] text-[#11110F]"
                              : "bg-[#F5F1EB] text-[#655B50] dark:bg-[#22221E] dark:text-[#9E998E]"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid max-h-40 grid-cols-6 gap-1.5 overflow-y-auto">
                      {filteredIcons.map(({ id, label, icon: IconComp }) => (
                        <button
                          key={id}
                          type="button"
                          title={label}
                          onClick={() => {
                            setNewIcon(id);
                            setShowIconPicker(false);
                          }}
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
                            newIcon === id
                              ? "border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]"
                              : "border-transparent bg-[#F8F6F2] text-[#655B50] hover:border-[#3D3D36] dark:bg-[#1F1F1B] dark:text-[#D0C8BD]"
                          }`}
                        >
                          <IconComp size={16} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Type Segmented Control */}
          <div className="rounded-2xl border border-[#E9E2D8] bg-[#FAF8F4] p-4 dark:border-[#242420] dark:bg-[#191916]">
            <label className="mb-2.5 block text-xs font-semibold text-[#8B8176] dark:text-[#9E998E]">
              Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "build", label: "Build A Habit" },
                { id: "quit", label: "Quit A Habit" },
                { id: "task", label: "One-time Task" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHabitType(opt.id)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    habitType === opt.id
                      ? "border-[#FACC15] bg-[#FACC15]/15 text-[#D97706] dark:text-[#FACC15]"
                      : "border-[#E9E2D8] bg-white text-[#655B50] dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#9E998E]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-[#958B80] dark:text-[#6E6A62]">
              {habitType === "build"
                ? "Do it regularly. Tap once to mark it done."
                : habitType === "quit"
                ? "Track clean days without doing this habit."
                : "A single to-do item with a priority and reminder."}
            </p>
          </div>

          {/* Two-Column Settings Grid: Frequency + Tracking */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Frequency */}
            <div className="rounded-2xl border border-[#E9E2D8] bg-[#FAF8F4] p-4 dark:border-[#242420] dark:bg-[#191916]">
              <label className="mb-3 block text-xs font-semibold text-[#8B8176] dark:text-[#9E998E]">
                Frequency
              </label>
              <div className="space-y-2">
                {[
                  { id: "everyday", label: "Everyday" },
                  { id: "specific_days", label: "Specific Days of Week" },
                  { id: "specific_month", label: "Specific Days of Month" },
                  { id: "some_days", label: "Some Days Per Period" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFrequency(opt.id)}
                    className="flex w-full items-center gap-2.5 text-left text-xs text-[#292621] dark:text-[#E5E2DC] cursor-pointer"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        frequency === opt.id
                          ? "border-[#FACC15]"
                          : "border-[#C6B6A4] dark:border-[#3D3D36]"
                      }`}
                    >
                      {frequency === opt.id && (
                        <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
                      )}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>

              {frequency === "specific_days" && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {WEEK_DAYS_SHORT.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDayPill(day)}
                      className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition cursor-pointer ${
                        selectedDays.includes(day)
                          ? "bg-[#FACC15] text-[#11110F]"
                          : "bg-white text-[#655B50] dark:bg-[#141412] dark:text-[#8E897F]"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tracking */}
            <div className="rounded-2xl border border-[#E9E2D8] bg-[#FAF8F4] p-4 dark:border-[#242420] dark:bg-[#191916]">
              <label className="mb-3 block text-xs font-semibold text-[#8B8176] dark:text-[#9E998E]">
                Tracking
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "tick", label: "Tick" },
                  { id: "count", label: "Count" },
                  { id: "checklist", label: "Checklist" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTracking(opt.id)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                      tracking === opt.id
                        ? "border-[#FACC15] bg-[#FACC15]/15 text-[#D97706] dark:text-[#FACC15]"
                        : "border-[#E9E2D8] bg-white text-[#655B50] dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#9E998E]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {tracking === "count" && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    placeholder="Target (e.g., 3)"
                    className="rounded-lg border border-[#E9E2D8] bg-white px-2.5 py-1.5 text-xs text-[#292621] outline-none dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#F5F1EB]"
                  />
                  <input
                    value={targetUnit}
                    onChange={(e) => setTargetUnit(e.target.value)}
                    placeholder="Unit (Liters)"
                    className="rounded-lg border border-[#E9E2D8] bg-white px-2.5 py-1.5 text-xs text-[#292621] outline-none dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#F5F1EB]"
                  />
                </div>
              )}

              {/* Category + Priority */}
              <div className="mt-3 space-y-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#E9E2D8] bg-white px-2.5 py-1.5 text-xs text-[#292621] outline-none dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#F5F1EB]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-3 gap-1.5">
                  {["Low", "Medium", "High"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setNewPriority(lvl)}
                      className={`rounded-lg border py-1 text-[10px] font-semibold transition cursor-pointer ${
                        newPriority === lvl
                          ? "border-[#FACC15] bg-[#FACC15] text-[#11110F]"
                          : "border-[#E9E2D8] bg-white text-[#655B50] dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#9E998E]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Toggles: Set Reminder & Show Streaks */}
          <div className="space-y-3 rounded-2xl border border-[#E9E2D8] bg-[#FAF8F4] p-4 dark:border-[#242420] dark:bg-[#191916]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#292621] dark:text-[#F5F1EB]">
                  Set Reminder
                </p>
                <p className="text-[11px] text-[#8B8176] dark:text-[#78746B]">
                  Get nudged at a specific time.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                {reminderEnabled && (
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="rounded-lg border border-[#E9E2D8] bg-white px-2 py-1 text-xs text-[#292621] outline-none dark:border-[#2A2A25] dark:bg-[#141412] dark:text-[#F5F1EB]"
                  />
                )}
                <button
                  type="button"
                  onClick={() => setReminderEnabled((prev) => !prev)}
                  className={`h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
                    reminderEnabled
                      ? "bg-[#FACC15]"
                      : "bg-[#D8C7B4] dark:bg-[#2E2E28]"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      reminderEnabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#E9E2D8] pt-3 dark:border-[#242420]">
              <p className="text-xs font-semibold text-[#292621] dark:text-[#F5F1EB]">
                Show Streaks on Timeline
              </p>
              <button
                type="button"
                onClick={() => setShowStreak((prev) => !prev)}
                className={`h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
                  showStreak
                    ? "bg-[#FACC15]"
                    : "bg-[#D8C7B4] dark:bg-[#2E2E28]"
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    showStreak ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </form>

        {/* Pinned Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#E9E2D8] px-6 py-4 dark:border-[#22221E]">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl px-4 py-2.5 text-xs font-medium text-[#77716A] hover:bg-[#F5F1EB] dark:text-[#9E998E] dark:hover:bg-[#1E1E1B] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="add-habit-form"
            disabled={saving}
            className="rounded-xl bg-[#A88D70] px-6 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-[#FACC15] dark:text-[#11110F] cursor-pointer"
          >
            {saving
              ? "Saving..."
              : isEditing
              ? "Save Changes"
              : "Save Habit"}
          </button>
        </div>
      </div>
    </div>
  );
}