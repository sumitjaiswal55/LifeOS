
import { useState } from "react";
import { Plus, X, CheckCircle2 } from "lucide-react";
import { useLifeOS } from "../../context/LifeOSContext";

const captureTypes = ["Task", "Activity", "Note"];

export default function QuickCapture() {
  const { data, addCapture } = useLifeOS();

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

  const saveEntry = (e) => {
    e.preventDefault();

    if (!title.trim()) return;

    addCapture({
      type,
      title: title.trim(),
      description: description.trim(),
    });

    closeForm();
  };

  return (
    <div className="rounded-2xl border border-[#E9E2D8] bg-white p-6 dark:border-[#48443D] dark:bg-[#302E2A]">

      {/* Header */}
      <h2 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
        Quick Capture
      </h2>

      <p className="mt-1 text-sm text-[#958B80] dark:text-[#B8AFA3]">
        Capture what's on your mind.
      </p>

      {/* Capture Buttons */}
      <div className="mt-6 space-y-3">
        {captureTypes.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => openForm(item)}
            className="flex w-full items-center justify-between rounded-xl bg-[#F8F6F2] p-3 text-sm text-[#655B50] transition hover:bg-[#F1EBE2] dark:bg-[#393630] dark:text-[#D0C8BD] dark:hover:bg-[#48443D]"
          >
            {item === "Task"
              ? "Add a task"
              : item === "Activity"
              ? "Log an activity"
              : "Write a note"}

            <Plus size={17} />
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="mt-5 rounded-xl bg-[#F8F6F2] p-4 dark:bg-[#393630]">

          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-[#292621] dark:text-[#F5F1EB]">
              New {type}
            </h3>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X size={18} className="text-[#77716A] dark:text-[#B8AFA3]" />
            </button>
          </div>

          <form onSubmit={saveEntry} className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`${type} title`}
              required
              className="w-full rounded-lg border border-[#E9E2D8] bg-white p-3 text-sm text-[#292621] outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
            />

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={3}
              className="w-full rounded-lg border border-[#E9E2D8] bg-white p-3 text-sm text-[#292621] outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#302E2A] dark:text-[#F5F1EB]"
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-[#A88D70] py-2.5 text-sm font-medium text-white transition hover:bg-[#92785D]"
            >
              Save {type}
            </button>
          </form>
        </div>
      )}

      {/* Recent Captures */}
      <div className="mt-6 border-t border-[#E9E2D8] pt-5 dark:border-[#48443D]">

        <h3 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Recent Captures ({entries.length})
        </h3>

        {entries.length === 0 ? (
          <p className="mt-2 text-xs text-[#A49A8F] dark:text-[#A99F93]">
            Your tasks, activities and notes will appear here.
          </p>
        ) : (
          <div className="mt-3 max-h-52 space-y-3 overflow-y-auto">
            {entries.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex items-start gap-2">
                <CheckCircle2
                  size={16}
                  className="mt-1 shrink-0 text-[#A88D70]"
                />

                <div className="min-w-0">
                  <p className="break-words text-sm text-[#292621] dark:text-[#F5F1EB]">
                    {entry.title}
                  </p>

                  <p className="text-xs text-[#A49A8F] dark:text-[#A99F93]">
                    {entry.type} ·{" "}
                    {new Date(entry.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
