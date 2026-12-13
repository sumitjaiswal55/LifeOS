
import { Clock, CheckCircle2, Activity, FileText } from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const typeIcons = {
  Task: CheckCircle2,
  Activity: Activity,
  Note: FileText,
};

export default function Timeline() {
  const { data } = useLifeOS();

  // Latest entries first
  const entries = [...(data?.captures || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  // Group entries by date
  const groupedEntries = entries.reduce((groups, entry) => {
    const date = new Date(entry.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    if (!groups[date]) groups[date] = [];
    groups[date].push(entry);

    return groups;
  }, {});

  return (
    <main className="min-h-screen bg-[#F5F1EB] p-6 dark:bg-[#242321] lg:p-8">

      {/* Page Header */}
      <div className="mb-8">
        <p className="text-sm text-[#958B80] dark:text-[#B8AFA3]">
          Your daily activity record
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Timeline
        </h1>

        <p className="mt-2 text-sm text-[#8B8176] dark:text-[#B8AFA3]">
          Everything you've captured, in chronological order.
        </p>
      </div>

      {/* Activity History */}
      <div className="rounded-2xl border border-[#E9E2D8] bg-white p-6 dark:border-[#48443D] dark:bg-[#302E2A]">

        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
            Activity History
          </h2>

          <span className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
            {entries.length} entries
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="py-16 text-center">
            <Clock size={36} className="mx-auto text-[#C6B6A4]" />

            <p className="mt-4 text-[#77716A] dark:text-[#D0C8BD]">
              No activities recorded yet.
            </p>

            <p className="mt-2 text-xs text-[#A49A8F] dark:text-[#A99F93]">
              Use Quick Capture to add your first entry.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedEntries).map(([date, items]) => (
              <section key={date}>
                <h3 className="mb-4 text-sm font-semibold text-[#8D7052] dark:text-[#D6B995]">
                  {date}
                </h3>

                <div className="ml-2 space-y-5 border-l-2 border-[#E9E2D8] pl-5 dark:border-[#48443D]">
                  {items.map((entry) => {
                    const Icon = typeIcons[entry.type] || Clock;

                    return (
                      <div key={entry.id} className="relative">

                        {/* Timeline Dot */}
                        <div className="absolute -left-[29px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#E5D7C6] dark:border-[#302E2A] dark:bg-[#6B5945]" />

                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">

                            <div className="rounded-lg bg-[#F5F0E9] p-2 dark:bg-[#484137]">
                              <Icon size={17} className="text-[#A88D70]" />
                            </div>

                            <div className="min-w-0">
                              <h4 className="text-sm font-medium text-[#292621] dark:text-[#F5F1EB]">
                                {entry.title}
                              </h4>

                              {entry.description && (
                                <p className="mt-1 break-words text-xs text-[#8B8176] dark:text-[#B8AFA3]">
                                  {entry.description}
                                </p>
                              )}

                              <p className="mt-2 text-xs text-[#A49A8F] dark:text-[#A99F93]">
                                {entry.type}
                              </p>
                            </div>
                          </div>

                          <span className="whitespace-nowrap text-xs text-[#958B80] dark:text-[#B8AFA3]">
                            {new Date(entry.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
