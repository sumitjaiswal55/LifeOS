import { useState } from "react";
import { Plus, X, CheckCircle2, Activity, FileText } from "lucide-react";
import { useLifeOS } from "../../context/LifeOSContext";

const captureTypes = [
  {
    id: "Task",
    label: "Add a task",
    icon: CheckCircle2,
    badge: "bg-amber-500/15 text-amber-400",
    dot: "text-amber-400",
  },
  {
    id: "Activity",
    label: "Log an activity",
    icon: Activity,
    badge: "bg-emerald-500/15 text-emerald-400",
    dot: "text-emerald-400",
  },
  {
    id: "Note",
    label: "Write a note",
    icon: FileText,
    badge: "bg-sky-500/15 text-sky-400",
    dot: "text-sky-400",
  },
];

const typeStyles = Object.fromEntries(
  captureTypes.map((item) => [item.id, item])
);

export default function QuickCapture() {
  const { data, addCapture, saving, error } = useLifeOS();

  const entries = data?.captures || [];

  const [type, setType] = useState("Task");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);

  const openForm = (selectedType) => {
    setType(selectedType);
    setTitle("");
    setDescription("");
    setShowForm(true);
  };

  const closeForm = () => {
    setTitle("");
    setDescription("");
    setShowForm(false);
  };

  const saveEntry = async (e) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    try {
      await addCapture({
        type,
        title: title.trim(),
        description: description.trim(),
      });
      closeForm();
    } catch {
      // The context exposes the save error.
    }
  };

  return (
    <div
      className="rounded-2xl border border-[#E9E2D8] bg-white p-6
      dark:border-[#262622] dark:bg-[#141412]"
    >
      {/* Header */}
      <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB] text-lg">
        Quick Capture
      </h2>

      <p className="mt-0.5 text-sm text-[#958B80] dark:text-[#8E897F]">
        Capture what's on your mind.
      </p>

      {/* Capture Buttons */}
      <div className="mt-5 space-y-2.5">
        {captureTypes.map(({ id, label, icon: Icon, dot }) => (
          <button
            key={id}
            type="button"
            onClick={() => openForm(id)}
            className="flex w-full items-center justify-between rounded-xl
            border border-transparent dark:border-[#242420]
            bg-[#F8F6F2] p-3 text-sm font-medium text-[#655B50]
            transition hover:bg-[#F1EBE2]
            dark:bg-[#1B1B18] dark:text-[#E5E2DC]
            dark:hover:border-[#3D3D36] dark:hover:bg-[#22221E]
            cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Icon size={16} className={dot} />
              {label}
            </span>
            <Plus size={16} className="text-[#958B80] dark:text-[#78746B]" />
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div
          className="mt-5 rounded-xl border border-[#E9E2D8] bg-[#F8F6F2] p-4
          dark:border-[#2A2A25] dark:bg-[#1B1B18]"
        >
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
              New {type}
            </h3>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X size={16} className="text-[#77716A] dark:text-[#8E897F]" />
            </button>
          </div>

          <form onSubmit={saveEntry} className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${type} title`}
              required
              autoFocus
              className="w-full rounded-lg border border-[#E9E2D8] bg-white p-2.5 text-sm
              text-[#292621] outline-none focus:border-[#A88D70]
              dark:border-[#2E2E28] dark:bg-[#141412] dark:text-[#F5F1EB]
              dark:focus:border-[#FACC15]"
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
              className="w-full rounded-lg border border-[#E9E2D8] bg-white p-2.5 text-sm
              text-[#292621] outline-none focus:border-[#A88D70]
              dark:border-[#2E2E28] dark:bg-[#141412] dark:text-[#F5F1EB]
              dark:focus:border-[#FACC15] resize-none"
            />

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#A88D70] dark:bg-[#FACC15]
              py-2.5 text-sm font-semibold text-white dark:text-[#141412]
              transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : `Save ${type}`}
            </button>

            {error && (
              <p role="alert" className="text-xs text-red-500 dark:text-red-400">
                {error}
              </p>
            )}
          </form>
        </div>
      )}

      {/* Recent Captures */}
      <div className="mt-6 border-t border-[#E9E2D8] pt-5 dark:border-[#242420]">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B8176] dark:text-[#78746B]">
          Recent Captures ({entries.length})
        </h3>

        {entries.length === 0 ? (
          <p className="mt-2.5 text-xs text-[#A49A8F] dark:text-[#635F57]">
            Your tasks, activities and notes will appear here.
          </p>
        ) : (
          <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pr-1">
            {entries.slice(0, 5).map((entry) => {
              const style = typeStyles[entry.type] || typeStyles.Task;
              const Icon = style.icon;
              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-2.5 rounded-lg p-2
                  hover:bg-[#F8F6F2] dark:hover:bg-[#1B1B18] transition-colors"
                >
                  <Icon size={15} className={`mt-0.5 shrink-0 ${style.dot}`} />

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm text-[#292621] dark:text-[#E5E2DC]">
                      {entry.title}
                    </p>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${style.badge}`}
                      >
                        {entry.type}
                      </span>
                      <span className="text-[11px] text-[#A49A8F] dark:text-[#78746B]">
                        {new Date(entry.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}