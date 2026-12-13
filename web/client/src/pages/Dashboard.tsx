
import {
  Clock,
  Footprints,
  CheckCircle2,
  BookOpen,
  Plus,
  ArrowUpRight,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import QuickCapture from "../components/dashboard/QuickCapture";

const metrics = [
  {
    title: "Focus Time",
    value: "--",
    subtitle: "No data connected yet",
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
    value: "0",
    subtitle: "No tasks completed today",
    icon: CheckCircle2,
  },
  {
    title: "Learning Hours",
    value: "--",
    subtitle: "No learning data recorded",
    icon: BookOpen,
  },
];

export default function Dashboard() {
  return (
    <main className="p-6 lg:p-8 space-y-8 bg-[#F5F1EB] dark:bg-[#242321] min-h-screen">

      {/* Welcome Section */}
      <section>
        <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
          Friday, December 11, 2026
        </p>

        <h1 className="text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB] mt-2">
          Good morning, Sumit.
        </h1>

        <p className="text-[#8B8176] dark:text-[#B8AFA3] mt-2">
          A new day. A new opportunity to grow.
        </p>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.title}
            {...metric}
          />
        ))}
      </section>

      {/* Main Dashboard */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Timeline */}
        <div className="xl:col-span-2 bg-white dark:bg-[#302E2A]
          border border-[#E9E2D8] dark:border-[#48443D]
          rounded-2xl p-6">

          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
                Today's Timeline
              </h2>

              <p className="text-sm text-[#958B80] dark:text-[#B8AFA3] mt-1">
                Your day, one activity at a time.
              </p>
            </div>

            <button className="text-sm text-[#A88D70] dark:text-[#D6B995]
              flex items-center gap-1">
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="py-14 text-center">
            <Clock size={30} className="mx-auto text-[#C6B6A4] dark:text-[#A88D70]" />

            <p className="text-[#77716A] dark:text-[#D0C8BD] mt-3 text-sm">
              Your timeline is waiting.
            </p>

            <p className="text-xs text-[#A49A8F] dark:text-[#A99F93] mt-1">
              Start recording your daily activities.
            </p>
          </div>
        </div>

        {/* Quick Capture */}
        <QuickCapture />
      </section>

    </main>
  );
}
