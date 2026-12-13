
import { useMemo, useState } from "react";
import {
  Heart,
  Brain,
  Smile,
  Meh,
  Frown,
  Sun,
  Moon,
  Plus,
  Trash2,
  BookOpen,
  TrendingUp,
  CalendarDays,
  Sparkles,
  Lock,
  X,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const moods = [
  { value: "Amazing", emoji: "😄", color: "bg-green-100 text-green-700" },
  { value: "Good", emoji: "🙂", color: "bg-lime-100 text-lime-700" },
  { value: "Okay", emoji: "😐", color: "bg-yellow-100 text-yellow-700" },
  { value: "Low", emoji: "😔", color: "bg-orange-100 text-orange-700" },
  { value: "Bad", emoji: "😞", color: "bg-red-100 text-red-700" },
];

const today = () => new Date().toISOString().slice(0, 10);

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getInitials = (name) => name?.slice(0, 1)?.toUpperCase() || "?";

export default function Wellness() {
  const { data, updateSection } = useLifeOS();

  const wellness = data?.wellness || { checkIns: [], journal: [] };
  const checkIns = wellness.checkIns || [];
  const journal = wellness.journal || [];

  const [selectedMood, setSelectedMood] = useState("Good");
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(2);
  const [checkInNote, setCheckInNote] = useState("");

  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [journalPrompt, setJournalPrompt] = useState(
    "What am I grateful for today?"
  );

  const [showJournalForm, setShowJournalForm] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const updateWellness = (updater) => {
    updateSection("wellness", (previous) => {
      const current = {
        checkIns: previous?.checkIns || [],
        journal: previous?.journal || [],
      };

      return updater(current);
    });
  };

  const todayCheckIn = checkIns.find((item) => item.date === today());

  const sortedCheckIns = useMemo(
    () => [...checkIns].sort((a, b) => b.date.localeCompare(a.date)),
    [checkIns]
  );

  const recentCheckIns = sortedCheckIns.slice(0, 7);

  const averageMood = useMemo(() => {
    if (!checkIns.length) return 0;

    const moodScore = {
      Amazing: 5,
      Good: 4,
      Okay: 3,
      Low: 2,
      Bad: 1,
    };

    const average =
      checkIns.reduce(
        (sum, item) => sum + (moodScore[item.mood] || 0),
        0
      ) / checkIns.length;

    return average.toFixed(1);
  }, [checkIns]);

  const saveCheckIn = (e) => {
    e.preventDefault();

    const entry = {
      id: crypto.randomUUID(),
      date: today(),
      mood: selectedMood,
      energy: Number(energy),
      stress: Number(stress),
      note: checkInNote.trim(),
      createdAt: new Date().toISOString(),
    };

    updateWellness((previous) => ({
      ...previous,
      checkIns: [
        entry,
        ...previous.checkIns.filter((item) => item.date !== today()),
      ],
    }));

    setCheckInNote("");
  };

  const saveJournal = (e) => {
    e.preventDefault();

    if (!journalContent.trim()) return;

    const entry = {
      id: crypto.randomUUID(),
      title: journalTitle.trim() || "Daily Reflection",
      content: journalContent.trim(),
      prompt: journalPrompt,
      date: today(),
      createdAt: new Date().toISOString(),
    };

    updateWellness((previous) => ({
      ...previous,
      journal: [entry, ...previous.journal],
    }));

    setJournalTitle("");
    setJournalContent("");
    setShowJournalForm(false);
  };

  const deleteJournal = (id) => {
    if (!window.confirm("Delete this journal entry?")) return;

    updateWellness((previous) => ({
      ...previous,
      journal: previous.journal.filter((item) => item.id !== id),
    }));
  };

  const deleteCheckIn = (id) => {
    updateWellness((previous) => ({
      ...previous,
      checkIns: previous.checkIns.filter((item) => item.id !== id),
    }));
  };

  const moodInfo = (mood) =>
    moods.find((item) => item.value === mood) || moods[2];

  const prompts = [
    "What am I grateful for today?",
    "What made me smile today?",
    "What is currently bothering me?",
    "What did I learn about myself today?",
    "What is one thing I want to improve?",
    "What would make tomorrow better?",
  ];

  return (
    <div className="min-h-screen bg-[#F5F1EB] px-4 py-6 text-[#24221F] dark:bg-[#242321] dark:text-[#F5F1EB] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-[#8B8176]">
              <Brain size={16} />
              Personal Development
            </div>
            <h1 className="text-2xl font-semibold sm:text-3xl">
              Mental Wellness
            </h1>
            <p className="mt-1 text-sm text-[#8B8176]">
              Understand your emotions, reflect and take care of yourself.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#E5DED4] bg-white px-4 py-3 text-sm dark:border-[#48443D] dark:bg-[#302E2A]">
            <CalendarDays size={17} />
            {formatDate(today())}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={Heart}
            label="Average Mood"
            value={averageMood ? `${averageMood}/5` : "--"}
            subtitle="Based on your check-ins"
          />
          <StatCard
            icon={CalendarDays}
            label="Check-ins"
            value={checkIns.length}
            subtitle="Total mood records"
          />
          <StatCard
            icon={BookOpen}
            label="Journal Entries"
            value={journal.length}
            subtitle="Your personal reflections"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#E5DED4] dark:border-[#48443D]">
          {[
            ["overview", "Overview"],
            ["history", "Mood History"],
            ["journal", "My Journal"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setActiveTab(value)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === value
                  ? "border-[#A88D70] text-[#A88D70]"
                  : "border-transparent text-[#8B8176] hover:text-[#24221F] dark:hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

            {/* Mood check-in */}
            <div className="space-y-5 lg:col-span-3">
              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A] sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">
                      How are you feeling?
                    </h2>
                    <p className="mt-1 text-sm text-[#8B8176]">
                      Take a moment to check in with yourself.
                    </p>
                  </div>
                  <Sparkles className="text-[#A88D70]" />
                </div>

                {todayCheckIn ? (
                  <div className="rounded-xl bg-[#F5F1EB] p-5 dark:bg-[#393630]">
                    <div className="text-center">
                      <div className="text-5xl">
                        {moodInfo(todayCheckIn.mood).emoji}
                      </div>
                      <h3 className="mt-3 text-lg font-semibold">
                        Today's mood: {todayCheckIn.mood}
                      </h3>
                      <p className="mt-1 text-sm text-[#8B8176]">
                        You've already checked in today.
                      </p>
                    </div>

                    {todayCheckIn.note && (
                      <p className="mt-4 rounded-lg bg-white p-3 text-sm dark:bg-[#302E2A]">
                        {todayCheckIn.note}
                      </p>
                    )}

                    <button
                      onClick={() => deleteCheckIn(todayCheckIn.id)}
                      className="mt-4 flex items-center gap-2 text-xs text-red-500"
                    >
                      <Trash2 size={14} /> Remove today's check-in
                    </button>
                  </div>
                ) : (
                  <form onSubmit={saveCheckIn} className="space-y-6">
                    <div className="grid grid-cols-5 gap-2">
                      {moods.map((mood) => (
                        <button
                          key={mood.value}
                          type="button"
                          onClick={() => setSelectedMood(mood.value)}
                          className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
                            selectedMood === mood.value
                              ? "border-[#A88D70] bg-[#F5F1EB] dark:bg-[#393630]"
                              : "border-transparent bg-[#F8F6F2] dark:bg-[#393630]/50"
                          }`}
                        >
                          <span className="text-2xl">{mood.emoji}</span>
                          <span className="text-[10px] font-medium sm:text-xs">
                            {mood.value}
                          </span>
                        </button>
                      ))}
                    </div>

                    <RangeInput
                      label="Energy Level"
                      value={energy}
                      onChange={setEnergy}
                      low="Exhausted"
                      high="Energetic"
                    />

                    <RangeInput
                      label="Stress Level"
                      value={stress}
                      onChange={setStress}
                      low="Relaxed"
                      high="Very stressed"
                    />

                    <textarea
                      value={checkInNote}
                      onChange={(e) => setCheckInNote(e.target.value)}
                      placeholder="Anything on your mind? (Optional)"
                      rows={3}
                      className="w-full resize-none rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630]"
                    />

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-[#A88D70] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
                    >
                      Save Today's Check-in
                    </button>
                  </form>
                )}
              </section>

              {/* Recent mood */}
              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold">Recent Mood Activity</h2>
                  <button
                    onClick={() => setActiveTab("history")}
                    className="text-xs text-[#A88D70]"
                  >
                    View all
                  </button>
                </div>

                {recentCheckIns.length === 0 ? (
                  <EmptyState text="Your mood history will appear here." />
                ) : (
                  <div className="space-y-3">
                    {recentCheckIns.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl bg-[#F8F6F2] p-3 dark:bg-[#393630]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {moodInfo(item.mood).emoji}
                          </span>
                          <div>
                            <p className="text-sm font-medium">{item.mood}</p>
                            <p className="text-xs text-[#8B8176]">
                              {formatDate(item.date)}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-[#8B8176]">
                          Energy {item.energy}/5
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Journal prompt */}
            <div className="space-y-5 lg:col-span-2">
              <section className="rounded-2xl bg-[#EAE1D5] p-6 dark:bg-[#393630]">
                <div className="mb-4 flex items-center gap-2 text-[#A88D70]">
                  <Sparkles size={18} />
                  <span className="text-sm font-medium">Daily Reflection</span>
                </div>
                <h2 className="text-xl font-semibold leading-relaxed">
                  "{prompts[new Date().getDate() % prompts.length]}"
                </h2>
                <p className="mt-3 text-sm text-[#8B8176]">
                  Sometimes, a few honest words can help you understand
                  yourself better.
                </p>
                <button
                  onClick={() => {
                    setJournalPrompt(prompts[new Date().getDate() % prompts.length]);
                    setShowJournalForm(true);
                    setActiveTab("journal");
                  }}
                  className="mt-6 flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm font-medium text-white"
                >
                  Write a reflection <Plus size={16} />
                </button>
              </section>

              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
                <div className="flex items-center gap-2">
                  <Lock size={17} className="text-[#A88D70]" />
                  <h3 className="font-semibold">Your private space</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8B8176]">
                  Your journal entries are stored in this browser's local
                  storage. They are not encrypted or synced to a server yet.
                  Avoid storing highly sensitive information for now.
                </p>
              </section>

              <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
                <h3 className="mb-3 font-semibold">Wellness reminders</h3>
                <div className="space-y-3 text-sm text-[#8B8176]">
                  <p className="flex items-center gap-2">
                    <Sun size={16} className="text-[#A88D70]" />
                    Take a little sunlight.
                  </p>
                  <p className="flex items-center gap-2">
                    <Heart size={16} className="text-[#A88D70]" />
                    Check in with yourself.
                  </p>
                  <p className="flex items-center gap-2">
                    <Moon size={16} className="text-[#A88D70]" />
                    Give yourself time to rest.
                  </p>
                </div>
              </section>
            </div>
          </div>
        )}

        {/* History */}
        {activeTab === "history" && (
          <section className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
            <h2 className="mb-5 text-lg font-semibold">Your Mood History</h2>

            {sortedCheckIns.length === 0 ? (
              <EmptyState text="No check-ins recorded yet." />
            ) : (
              <div className="space-y-3">
                {sortedCheckIns.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F8F6F2] p-4 dark:bg-[#393630]"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">
                        {moodInfo(item.mood).emoji}
                      </span>
                      <div>
                        <p className="font-medium">{item.mood}</p>
                        <p className="text-xs text-[#8B8176]">
                          {formatDate(item.date)}
                        </p>
                        {item.note && (
                          <p className="mt-2 text-sm text-[#8B8176]">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[#8B8176]">
                      <span>Energy: {item.energy}/5</span>
                      <span>Stress: {item.stress}/5</span>
                      <button
                        onClick={() => deleteCheckIn(item.id)}
                        className="text-red-500"
                        title="Delete check-in"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Journal */}
        {activeTab === "journal" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">My Journal</h2>
                <p className="text-sm text-[#8B8176]">
                  A place to put your thoughts into words.
                </p>
              </div>
              <button
                onClick={() => setShowJournalForm(true)}
                className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm font-medium text-white"
              >
                <Plus size={16} /> New Entry
              </button>
            </div>

            {showJournalForm && (
              <form
                onSubmit={saveJournal}
                className="space-y-4 rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">New Journal Entry</h3>
                  <button
                    type="button"
                    onClick={() => setShowJournalForm(false)}
                    className="text-[#8B8176]"
                  >
                    <X size={18} />
                  </button>
                </div>

                <select
                  value={journalPrompt}
                  onChange={(e) => setJournalPrompt(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#393630]"
                >
                  {prompts.map((prompt) => (
                    <option key={prompt} value={prompt}>{prompt}</option>
                  ))}
                  <option value="Free writing">Free writing</option>
                </select>

                <input
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  placeholder="Give your entry a title (optional)"
                  className="w-full rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630]"
                />

                <textarea
                  autoFocus
                  required
                  rows={7}
                  value={journalContent}
                  onChange={(e) => setJournalContent(e.target.value)}
                  placeholder="Write whatever is on your mind..."
                  className="w-full resize-y rounded-xl border border-[#E5DED4] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630]"
                />

                <button
                  type="submit"
                  className="rounded-xl bg-[#A88D70] px-5 py-3 text-sm font-medium text-white"
                >
                  Save Journal Entry
                </button>
              </form>
            )}

            {journal.length === 0 ? (
              <EmptyState text="Your journal is waiting for its first story." />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[...journal]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#A88D70]">
                            {formatDate(entry.date)}
                          </p>
                          <h3 className="mt-1 font-semibold">{entry.title}</h3>
                        </div>
                        <button
                          onClick={() => deleteJournal(entry.id)}
                          className="text-[#8B8176] hover:text-red-500"
                          title="Delete entry"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <p className="mb-3 text-xs italic text-[#A88D70]">
                        {entry.prompt}
                      </p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#8B8176]">
                        {entry.content}
                      </p>
                    </article>
                  ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-[#E5DED4] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-[#8B8176]">{label}</p>
        <Icon size={19} className="text-[#A88D70]" />
      </div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-[#8B8176]">{subtitle}</p>
    </div>
  );
}

function RangeInput({ label, value, onChange, low, high }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium">{label}</label>
        <span className="text-sm font-semibold text-[#A88D70]">
          {value}/5
        </span>
      </div>
      <input
        type="range"
        min="1"
        max="5"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#A88D70]"
      />
      <div className="flex justify-between text-xs text-[#8B8176]">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="rounded-xl bg-[#F8F6F2] px-5 py-10 text-center dark:bg-[#393630]">
      <Heart size={25} className="mx-auto mb-3 text-[#A88D70]" />
      <p className="text-sm text-[#8B8176]">{text}</p>
    </div>
  );
}
