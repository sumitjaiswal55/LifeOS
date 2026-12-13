
import { useMemo, useState } from "react";
import {
  Activity,
  Scale,
  Droplets,
  Dumbbell,
  Plus,
  Minus,
  Trash2,
  Flame,
  TrendingUp,
  CalendarDays,
  Clock,
  Target,
  X,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const todayKey = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const initialHealth = {
  weight: null,
  waterLogs: [],
  workouts: [],
};

export default function Health() {
  const { data, updateSection } = useLifeOS();

  const health = data?.health || initialHealth;
  const waterLogs = health.waterLogs || [];
  const workouts = health.workouts || [];

  const [weightInput, setWeightInput] = useState(
    health.weight ? String(health.weight) : ""
  );

  const [showWorkoutForm, setShowWorkoutForm] = useState(false);

  const [workoutForm, setWorkoutForm] = useState({
    name: "",
    type: "Strength Training",
    duration: "",
    notes: "",
  });

  const today = todayKey();

  const updateHealth = (updater) => {
    updateSection("health", (previous) => {
      const current = {
        ...initialHealth,
        ...(previous || {}),
      };

      return updater(current);
    });
  };

  // Today's water intake
  const todayWaterLogs = useMemo(
    () => waterLogs.filter((log) => log.date === today),
    [waterLogs, today]
  );

  const waterCount = todayWaterLogs.reduce(
    (total, log) => total + (Number(log.glasses) || 0),
    0
  );

  const waterGoal = 8;
  const waterProgress = Math.min(
    100,
    Math.round((waterCount / waterGoal) * 100)
  );

  const addWater = () => {
    updateHealth((previous) => ({
      ...previous,
      waterLogs: [
        ...previous.waterLogs,
        {
          id: crypto.randomUUID(),
          date: today,
          glasses: 1,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  };

  const removeWater = () => {
    const lastLog = [...todayWaterLogs].reverse().find(
      (log) => log.glasses > 0
    );

    if (!lastLog) return;

    updateHealth((previous) => ({
      ...previous,
      waterLogs: previous.waterLogs.filter(
        (log) => log.id !== lastLog.id
      ),
    }));
  };

  // Weight tracking
  const saveWeight = (e) => {
    e.preventDefault();

    const weight = Number(weightInput);

    if (!Number.isFinite(weight) || weight <= 0 || weight > 500) {
      return;
    }

    updateHealth((previous) => ({
      ...previous,
      weight,
    }));
  };

  // Workout tracking
  const todayWorkouts = workouts.filter(
    (workout) => workout.date === today
  );

  const todayWorkoutMinutes = todayWorkouts.reduce(
    (total, workout) => total + Number(workout.duration || 0),
    0
  );

  const addWorkout = (e) => {
    e.preventDefault();

    if (
      !workoutForm.name.trim() ||
      !Number.isFinite(Number(workoutForm.duration)) ||
      Number(workoutForm.duration) <= 0
    ) {
      return;
    }

    const newWorkout = {
      id: crypto.randomUUID(),
      name: workoutForm.name.trim(),
      type: workoutForm.type,
      duration: Number(workoutForm.duration),
      notes: workoutForm.notes.trim(),
      date: today,
      createdAt: new Date().toISOString(),
    };

    updateHealth((previous) => ({
      ...previous,
      workouts: [newWorkout, ...previous.workouts],
    }));

    setWorkoutForm({
      name: "",
      type: "Strength Training",
      duration: "",
      notes: "",
    });

    setShowWorkoutForm(false);
  };

  const deleteWorkout = (id) => {
    updateHealth((previous) => ({
      ...previous,
      workouts: previous.workouts.filter(
        (workout) => workout.id !== id
      ),
    }));
  };

  // Recent workout history
  const recentWorkouts = useMemo(
    () =>
      [...workouts].sort(
        (a, b) =>
          new Date(b.createdAt || b.date) -
          new Date(a.createdAt || a.date)
      ),
    [workouts]
  );

  const stats = [
    {
      label: "Current Weight",
      value: health.weight ? `${health.weight} kg` : "--",
      icon: Scale,
      subtitle: "Latest recorded weight",
    },
    {
      label: "Water Intake",
      value: `${waterCount} / ${waterGoal}`,
      icon: Droplets,
      subtitle: "Glasses today",
    },
    {
      label: "Today's Workout",
      value: `${todayWorkoutMinutes} min`,
      icon: Dumbbell,
      subtitle: `${todayWorkouts.length} sessions today`,
    },
    {
      label: "Total Workouts",
      value: workouts.length,
      icon: Activity,
      subtitle: "All recorded sessions",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F1EB] p-6 dark:bg-[#242321] lg:p-8">

      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
          Take care of your body and mind
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Health & Fitness
        </h1>

        <p className="mt-2 text-sm text-[#8B8176] dark:text-[#B8AFA3]">
          Track your fitness journey, nutrition habits and physical activity.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B8176] dark:text-[#B8AFA3]">
                  {stat.label}
                </p>

                <Icon size={19} className="text-[#A88D70]" />
              </div>

              <h2 className="mt-3 text-2xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-[#A49A8F] dark:text-[#A99F93]">
                {stat.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Weight Tracking */}
        <section className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                Weight Tracking
              </h2>

              <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                Record your latest body weight.
              </p>
            </div>

            <Scale size={22} className="text-[#A88D70]" />
          </div>

          <div className="rounded-xl bg-[#F8F6F2] p-5 dark:bg-[#393630]">
            <p className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
              Current recorded weight
            </p>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
                {health.weight || "--"}
              </span>

              <span className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
                kg
              </span>
            </div>
          </div>

          <form onSubmit={saveWeight} className="mt-4 flex gap-2">
            <input
              type="number"
              min="1"
              max="500"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Enter weight in kg"
              required
              className="min-w-0 flex-1 rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#393630] dark:text-[#F5F1EB]"
            />

            <button
              type="submit"
              className="rounded-xl bg-[#A88D70] px-4 text-sm font-medium text-white hover:bg-[#92785D]"
            >
              Save
            </button>
          </form>
        </section>

        {/* Water Tracking */}
        <section className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                Water Intake
              </h2>

              <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                Daily hydration tracker
              </p>
            </div>

            <Droplets size={22} className="text-blue-500" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-4xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
                {waterCount}
              </span>

              <span className="ml-2 text-sm text-[#958B80] dark:text-[#B8AFA3]">
                / {waterGoal} glasses
              </span>
            </div>

            <span className="text-sm font-semibold text-blue-500">
              {waterProgress}%
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${waterProgress}%` }}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from({ length: waterGoal }).map((_, index) => (
              <div
                key={index}
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  index < waterCount
                    ? "bg-blue-500 text-white"
                    : "bg-blue-50 text-blue-300 dark:bg-blue-900/20 dark:text-blue-400"
                }`}
              >
                <Droplets size={16} />
              </div>
            ))}
          </div>

          <div className="mt-5 flex gap-2">
            <button
              onClick={removeWater}
              disabled={waterCount === 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E9E2D8] py-3 text-sm text-[#655B50] hover:bg-[#F5F1EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#48443D] dark:text-[#D0C8BD] dark:hover:bg-[#393630]"
            >
              <Minus size={16} />
              Remove
            </button>

            <button
              onClick={addWater}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-500 py-3 text-sm font-medium text-white hover:bg-blue-600"
            >
              <Plus size={16} />
              Add Glass
            </button>
          </div>

          <p className="mt-3 text-xs text-[#A49A8F] dark:text-[#A99F93]">
            Goal: {waterGoal} glasses per day. Adjust this target according to your hydration needs.
          </p>
        </section>
      </div>

      {/* Workout Section */}
      <section className="mt-6 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
              Workout Journal
            </h2>

            <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
              Record your training sessions and activities.
            </p>
          </div>

          <button
            onClick={() => setShowWorkoutForm(true)}
            className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#92785D]"
          >
            <Plus size={17} />
            Log Workout
          </button>
        </div>

        {/* Workout Form */}
        {showWorkoutForm && (
          <div className="mb-6 rounded-xl bg-[#F8F6F2] p-4 dark:bg-[#393630]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                New Workout
              </h3>

              <button onClick={() => setShowWorkoutForm(false)}>
                <X size={18} className="text-[#958B80]" />
              </button>
            </div>

            <form onSubmit={addWorkout} className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={workoutForm.name}
                onChange={(e) =>
                  setWorkoutForm({
                    ...workoutForm,
                    name: e.target.value,
                  })
                }
                placeholder="Workout name (e.g. Push Day)"
                className="rounded-xl border border-[#E9E2D8] bg-white p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
              />

              <select
                value={workoutForm.type}
                onChange={(e) =>
                  setWorkoutForm({
                    ...workoutForm,
                    type: e.target.value,
                  })
                }
                className="rounded-xl border border-[#E9E2D8] bg-white p-3 text-sm outline-none dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
              >
                <option>Strength Training</option>
                <option>Cardio</option>
                <option>Walking</option>
                <option>Running</option>
                <option>Yoga</option>
                <option>Sports</option>
                <option>Other</option>
              </select>

              <input
                required
                type="number"
                min="1"
                max="1440"
                value={workoutForm.duration}
                onChange={(e) =>
                  setWorkoutForm({
                    ...workoutForm,
                    duration: e.target.value,
                  })
                }
                placeholder="Duration (minutes)"
                className="rounded-xl border border-[#E9E2D8] bg-white p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
              />

              <input
                value={workoutForm.notes}
                onChange={(e) =>
                  setWorkoutForm({
                    ...workoutForm,
                    notes: e.target.value,
                  })
                }
                placeholder="Notes (optional)"
                className="rounded-xl border border-[#E9E2D8] bg-white p-3 text-sm outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
              />

              <button
                type="submit"
                className="rounded-xl bg-[#A88D70] p-3 text-sm font-medium text-white hover:bg-[#92785D] sm:col-span-2"
              >
                Save Workout
              </button>
            </form>
          </div>
        )}

        {/* Workout History */}
        {recentWorkouts.length === 0 ? (
          <div className="py-12 text-center">
            <Dumbbell size={34} className="mx-auto text-[#C6B6A4]" />

            <p className="mt-3 text-sm text-[#77716A] dark:text-[#D0C8BD]">
              No workouts recorded yet.
            </p>

            <p className="mt-1 text-xs text-[#A49A8F] dark:text-[#A99F93]">
              Start logging your training sessions.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentWorkouts.map((workout) => (
              <div
                key={workout.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#EEE8DF] p-4 dark:border-[#48443D]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="rounded-xl bg-[#F5F0E9] p-3 dark:bg-[#484137]">
                    <Dumbbell size={18} className="text-[#A88D70]" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-words text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
                      {workout.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#958B80] dark:text-[#B8AFA3]">
                      {workout.type}
                    </p>

                    {workout.notes && (
                      <p className="mt-2 break-words text-xs text-[#8B8176] dark:text-[#B8AFA3]">
                        {workout.notes}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#A49A8F] dark:text-[#A99F93]">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        {workout.duration} min
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={12} />
                        {new Date(`${workout.date}T00:00:00`).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteWorkout(workout.id)}
                  aria-label="Delete workout"
                  className="rounded-lg p-2 text-[#A49A8F] hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Daily Reminder */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
        <div className="rounded-xl bg-[#F5F0E9] p-3 dark:bg-[#484137]">
          <Target size={20} className="text-[#A88D70]" />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
            Consistency over perfection
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-[#8B8176] dark:text-[#B8AFA3]">
            Small daily improvements add up. Track your workouts, stay hydrated and focus on sustainable progress.
          </p>
        </div>
      </div>
    </main>
  );
}
