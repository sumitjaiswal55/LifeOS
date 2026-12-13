
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Trash2,
  ListTodo,
  Clock3,
  CheckCheck,
  Flag,
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const filters = ["All", "Pending", "Completed"];

const priorityStyles = {
  High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

export default function Tasks() {
  const { data, updateCapture, deleteCapture } = useLifeOS();

  const [activeFilter, setActiveFilter] = useState("All");

  const tasks = useMemo(
    () =>
      (data?.captures || [])
        .filter((entry) => entry.type === "Task")
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        ),
    [data?.captures]
  );

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;

  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === "Pending") return !task.completed;
    if (activeFilter === "Completed") return task.completed;
    return true;
  });

  const toggleTask = (task) => {
    updateCapture(task.id, {
      completed: !task.completed,
    });
  };

  const changePriority = (task, priority) => {
    updateCapture(task.id, { priority });
  };

  const handleDelete = (id) => {
    deleteCapture(id);
  };

  const stats = [
    {
      label: "Total Tasks",
      value: tasks.length,
      icon: ListTodo,
    },
    {
      label: "Pending",
      value: pendingTasks,
      icon: Clock3,
    },
    {
      label: "Completed",
      value: completedTasks,
      icon: CheckCheck,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F5F1EB] p-6 dark:bg-[#242321] lg:p-8">

      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
          Stay focused and get things done
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Tasks
        </h1>

        <p className="mt-2 text-sm text-[#8B8176] dark:text-[#B8AFA3]">
          Manage your daily responsibilities and track your progress.
        </p>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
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

              <h2 className="mt-3 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Progress */}
      <div className="mb-8 rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
            Overall Progress
          </h2>

          <span className="text-sm text-[#8B8176] dark:text-[#B8AFA3]">
            {tasks.length
              ? Math.round((completedTasks / tasks.length) * 100)
              : 0}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
          <div
            className="h-full rounded-full bg-[#A88D70] transition-all duration-300"
            style={{
              width: `${
                tasks.length
                  ? (completedTasks / tasks.length) * 100
                  : 0
              }%`,
            }}
          />
        </div>

        <p className="mt-3 text-xs text-[#A49A8F] dark:text-[#B8AFA3]">
          {completedTasks} of {tasks.length} tasks completed
        </p>
      </div>

      {/* Task List */}
      <div className="rounded-2xl border border-[#E9E2D8] bg-white p-5 dark:border-[#48443D] dark:bg-[#302E2A]">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
            My Tasks
          </h2>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                  activeFilter === filter
                    ? "bg-[#A88D70] text-white"
                    : "bg-[#F5F1EB] text-[#655B50] hover:bg-[#EEE8DF] dark:bg-[#393630] dark:text-[#D0C8BD] dark:hover:bg-[#48443D]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="py-14 text-center">
            <ListTodo
              size={36}
              className="mx-auto text-[#C6B6A4]"
            />

            <p className="mt-4 text-sm text-[#77716A] dark:text-[#D0C8BD]">
              {tasks.length === 0
                ? "No tasks yet."
                : `No ${activeFilter.toLowerCase()} tasks.`}
            </p>

            <p className="mt-2 text-xs text-[#A49A8F] dark:text-[#A99F93]">
              Add a task using Quick Capture on your Dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-3 rounded-xl border border-[#EEE8DF] p-4 transition hover:border-[#D8C7B4] dark:border-[#48443D] dark:hover:border-[#6B5945]"
              >
                {/* Completion */}
                <button
                  onClick={() => toggleTask(task)}
                  aria-label={
                    task.completed
                      ? "Mark as pending"
                      : "Mark as completed"
                  }
                  className="mt-0.5 shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2
                      size={21}
                      className="text-[#A88D70]"
                    />
                  ) : (
                    <Circle
                      size={21}
                      className="text-[#A49A8F] hover:text-[#A88D70]"
                    />
                  )}
                </button>

                {/* Task Details */}
                <div className="min-w-0 flex-1">
                  <h3
                    className={`break-words text-sm font-medium ${
                      task.completed
                        ? "text-[#A49A8F] line-through"
                        : "text-[#292621] dark:text-[#F5F1EB]"
                    }`}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="mt-1 break-words text-xs text-[#8B8176] dark:text-[#B8AFA3]">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="text-xs text-[#A49A8F] dark:text-[#A99F93]">
                      {new Date(task.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                        }
                      )}
                    </span>

                    <span
                      className={`rounded-md px-2 py-1 text-[10px] font-medium ${
                        task.completed
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-[#F5F0E9] text-[#8D7052] dark:bg-[#484137] dark:text-[#D6B995]"
                      }`}
                    >
                      {task.completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                </div>

                {/* Priority */}
                <div className="flex shrink-0 items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Flag
                      size={13}
                      className="text-[#A49A8F]"
                    />

                    <select
                      value={task.priority || "Medium"}
                      onChange={(e) =>
                        changePriority(task, e.target.value)
                      }
                      aria-label="Task priority"
                      className={`max-w-[90px] rounded-md border-0 px-2 py-1 text-[10px] font-medium outline-none ${
                        priorityStyles[task.priority || "Medium"]
                      }`}
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(task.id)}
                    aria-label="Delete task"
                    className="rounded-lg p-2 text-[#A49A8F] transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
