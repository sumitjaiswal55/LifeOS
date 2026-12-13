
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CheckCircle2,
  Activity,
  FileText,
  Clock,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const typeIcons = {
  Task: CheckCircle2,
  Activity: Activity,
  Note: FileText,
};

const typeColors = {
  Task: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  Activity: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  Note: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Calendar() {
  const { data } = useLifeOS();

  const entries = data?.captures || [];

  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedDate, setSelectedDate] = useState(
    getDateKey(today)
  );

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const todayKey = getDateKey(today);

  // Calendar dates
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday = 0, Sunday = 6
    const startingDay = (firstDay.getDay() + 6) % 7;

    const days = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [year, month]);

  // Group entries by date
  const entriesByDate = useMemo(() => {
    return entries.reduce((groups, entry) => {
      const date = new Date(entry.createdAt);

      if (Number.isNaN(date.getTime())) return groups;

      const key = getDateKey(date);

      if (!groups[key]) groups[key] = [];

      groups[key].push(entry);

      return groups;
    }, {});
  }, [entries]);

  // Selected date entries
  const selectedEntries = entriesByDate[selectedDate] || [];

  // Month navigation
  const changeMonth = (direction) => {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  };

  const goToToday = () => {
    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );

    setSelectedDate(todayKey);
  };

  const selectedDateLabel = new Date(
    `${selectedDate}T00:00:00`
  ).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const monthLabel = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#F5F1EB] p-6 dark:bg-[#242321] lg:p-8">

      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
          Organize your time and activities
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Calendar
        </h1>

        <p className="mt-2 text-sm text-[#8B8176] dark:text-[#B8AFA3]">
          See your activities and daily progress.
        </p>
      </div>

      {/* Calendar Card */}
      <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

        {/* Month Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
              {monthLabel}
            </h2>

            <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
              {entries.length} total recorded entries
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="rounded-lg border border-[#E9E2D8] px-3 py-2 text-xs font-medium text-[#655B50] transition hover:bg-[#F5F1EB] dark:border-[#48443D] dark:text-[#D0C8BD] dark:hover:bg-[#393630]"
            >
              Today
            </button>

            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg border border-[#E9E2D8] p-2 text-[#655B50] hover:bg-[#F5F1EB] dark:border-[#48443D] dark:text-[#D0C8BD] dark:hover:bg-[#393630]"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="rounded-lg border border-[#E9E2D8] p-2 text-[#655B50] hover:bg-[#F5F1EB] dark:border-[#48443D] dark:text-[#D0C8BD] dark:hover:bg-[#393630]"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 border-b border-[#EEE8DF] pb-3 dark:border-[#48443D]">
          {weekdays.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-[#958B80] dark:text-[#B8AFA3]"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="mt-3 grid grid-cols-7 gap-y-2">
          {calendarDays.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="min-h-[66px] sm:min-h-[90px]"
                />
              );
            }

            const dateKey = getDateKey(date);
            const dayEntries = entriesByDate[dateKey] || [];

            const isToday = dateKey === todayKey;
            const isSelected = dateKey === selectedDate;

            return (
              <button
                key={dateKey}
                onClick={() => setSelectedDate(dateKey)}
                className={`relative flex min-h-[66px] flex-col items-center rounded-xl py-2 transition sm:min-h-[90px] ${
                  isSelected
                    ? "bg-[#EEE5D9] dark:bg-[#484137]"
                    : "hover:bg-[#F8F6F2] dark:hover:bg-[#393630]"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                    isToday
                      ? "bg-[#A88D70] font-semibold text-white"
                      : isSelected
                      ? "font-semibold text-[#8D7052] dark:text-[#D6B995]"
                      : "text-[#292621] dark:text-[#F5F1EB]"
                  }`}
                >
                  {date.getDate()}
                </span>

                {/* Activity Indicators */}
                {dayEntries.length > 0 && (
                  <div className="mt-2 flex items-center gap-1">
                    {dayEntries.slice(0, 3).map((entry) => (
                      <span
                        key={entry.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          entry.type === "Task"
                            ? "bg-blue-500"
                            : entry.type === "Activity"
                            ? "bg-green-500"
                            : "bg-amber-500"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {dayEntries.length > 0 && (
                  <span className="mt-1 hidden text-[9px] text-[#958B80] sm:block dark:text-[#B8AFA3]">
                    {dayEntries.length} entries
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-5 flex flex-wrap gap-4 border-t border-[#EEE8DF] pt-4 dark:border-[#48443D]">
          {[
            ["bg-blue-500", "Task"],
            ["bg-green-500", "Activity"],
            ["bg-amber-500", "Note"],
          ].map(([color, label]) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${color}`} />
              <span className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Day Details */}
      <div className="mt-6 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
              Selected date
            </p>

            <h2 className="mt-1 text-lg font-semibold text-[#292621] dark:text-[#F5F1EB]">
              {selectedDateLabel}
            </h2>
          </div>

          <CalendarDays
            size={22}
            className="text-[#A88D70]"
          />
        </div>

        {selectedEntries.length === 0 ? (
          <div className="py-8 text-center">
            <CalendarDays
              size={32}
              className="mx-auto text-[#C6B6A4]"
            />

            <p className="mt-3 text-sm text-[#77716A] dark:text-[#D0C8BD]">
              Nothing recorded on this day.
            </p>

            <p className="mt-1 text-xs text-[#A49A8F] dark:text-[#A99F93]">
              Entries added through Quick Capture will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedEntries
              .slice()
              .sort(
                (a, b) =>
                  new Date(a.createdAt) - new Date(b.createdAt)
              )
              .map((entry) => {
                const Icon = typeIcons[entry.type] || Clock;

                return (
                  <div
                    key={entry.id}
                    className="flex items-start gap-3 rounded-xl border border-[#EEE8DF] p-4 dark:border-[#48443D]"
                  >
                    <div className="rounded-lg bg-[#F5F0E9] p-2 dark:bg-[#484137]">
                      <Icon size={17} className="text-[#A88D70]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-sm font-medium text-[#292621] dark:text-[#F5F1EB]">
                        {entry.title}
                      </h3>

                      {entry.description && (
                        <p className="mt-1 break-words text-xs text-[#8B8176] dark:text-[#B8AFA3]">
                          {entry.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-1 text-[10px] font-medium ${
                            typeColors[entry.type] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {entry.type}
                        </span>

                        {entry.type === "Task" && (
                          <span className="text-[10px] text-[#958B80] dark:text-[#B8AFA3]">
                            {entry.completed ? "Completed" : "Pending"}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="flex shrink-0 items-center gap-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                      <Clock size={12} />
                      {new Date(entry.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </main>
  );
}
