
import { useMemo, useState } from "react";
import {
  Plus, Target, FolderKanban, CalendarDays, Flag,
  MoreHorizontal, ArrowRight, CheckCircle2, Circle,
  Clock3, Trash2, X, TrendingUp, ChevronDown
} from "lucide-react";
import { useLifeOS } from "../context/LifeOSContext";

const initialData = {
  projects: [
    {
      id: "p1",
      name: "My Life OS",
      description: "Build a personal life management platform.",
      status: "In Progress",
      priority: "High",
      deadline: "2027-01-30",
      milestones: ["Complete all modules", "Centralize data", "Build dashboard"],
      completedMilestones: [0],
    },
    {
      id: "p2",
      name: "Placement Preparation",
      description: "Prepare for a developer role and build strong projects.",
      status: "In Progress",
      priority: "High",
      deadline: "2027-04-30",
      milestones: ["Strengthen React", "Practice DSA", "Build portfolio"],
      completedMilestones: [],
    },
    {
      id: "p3",
      name: "AI Career Coach",
      description: "Experiment with an AI-powered career assistant.",
      status: "Backlog",
      priority: "Medium",
      deadline: "2027-03-15",
      milestones: ["Research architecture", "Build MVP"],
      completedMilestones: [],
    },
  ],
  goals: [
    {
      id: "g1",
      title: "Become placement ready",
      category: "Career",
      current: 2,
      target: 5,
      unit: "milestones",
      deadline: "2027-04-30",
    },
    {
      id: "g2",
      title: "Build fitness consistency",
      category: "Health",
      current: 8,
      target: 20,
      unit: "workouts",
      deadline: "2027-01-31",
    },
  ],
};

const columns = ["Backlog", "In Progress", "Done"];

const inputClass =
  "w-full rounded-xl border border-[#E5DED4] bg-white px-3 py-2.5 text-sm text-[#24221F] outline-none focus:border-[#A88D70] dark:border-[#48443D] dark:bg-[#242321] dark:text-[#F5F1EB]";

const panelClass =
  "rounded-2xl border border-[#E5DED4] bg-white dark:border-[#48443D] dark:bg-[#302E2A]";

function getProgress(current, target) {
  if (!target) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function formatDate(date) {
  if (!date) return "No deadline";
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#F5F1EB] p-5 shadow-xl dark:bg-[#302E2A]">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#24221F] dark:text-[#F5F1EB]">
            {title}
          </h2>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Goals() {
  const {
    data,
    createGoal,
    updateGoal,
    deleteGoal: removeGoal,
    createProject,
    updateProject,
    deleteProject: removeProject,
    goalsLoading,
    goalsSaving,
    goalsMigrationPending,
    goalsMigrationStatus,
    migrateGoalsProjects,
  } = useLifeOS();
  const goalsProjects = data?.goalsProjects || initialData;

  const [tab, setTab] = useState("Projects");
  const [modal, setModal] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: "", description: "", priority: "Medium", deadline: "",
  });
  const [goalForm, setGoalForm] = useState({
    title: "", category: "Career", current: 0, target: 10,
    unit: "milestones", deadline: "",
  });
  const [milestoneInput, setMilestoneInput] = useState("");
  const [editingGoal, setEditingGoal] = useState(null);

  const stats = useMemo(() => ({
    total: goalsProjects.projects?.length || 0,
    active: (goalsProjects.projects || []).filter(p => p.status === "In Progress").length,
    completed: (goalsProjects.projects || []).filter(p => p.status === "Done").length,
    goals: (goalsProjects.goals || []).filter(g => getProgress(g.current, g.target) >= 100).length,
  }), [goalsProjects]);

  const addProject = async (e) => {
    e.preventDefault();
    if (!projectForm.name.trim()) return;
    try {
      await createProject({
        ...projectForm,
        status: "Backlog",
        milestones: [],
        completedMilestones: [],
      });
      setProjectForm({ name: "", description: "", priority: "Medium", deadline: "" });
      setModal(null);
    } catch {
      // The context exposes the save error.
    }
  };

  const addGoal = async (e) => {
    e.preventDefault();
    if (!goalForm.title.trim() || Number(goalForm.target) <= 0) return;
    try {
      await createGoal({
        ...goalForm,
        current: Number(goalForm.current),
        target: Number(goalForm.target),
      });
      setGoalForm({
        title: "", category: "Career", current: 0,
        target: 10, unit: "milestones", deadline: "",
      });
      setModal(null);
    } catch {
      // The context exposes the save error.
    }
  };

  const moveProject = (id, status) => {
    updateProject(id, { status }).catch(() => {});
  };

  const deleteProject = (id) => {
    removeProject(id).catch(() => {});
  };

  const updateGoalProgress = (id, value) => {
    updateGoal(id, { current: Math.max(0, Number(value) || 0) }).catch(() => {});
  };

  const deleteGoal = (id) => {
    removeGoal(id).catch(() => {});
  };

  const addMilestone = (projectId) => {
    if (!milestoneInput.trim()) return;
    const project = (goalsProjects.projects || []).find((item) => item.id === projectId);
    if (!project) return;
    updateProject(projectId, {
      milestones: [...(project.milestones || []), milestoneInput.trim()],
    }).catch(() => {});
    setMilestoneInput("");
    setEditingGoal(null);
  };

  const toggleMilestone = (projectId, index) => {
    const project = (goalsProjects.projects || []).find((item) => item.id === projectId);
    if (!project) return;
    const completed = (project.completedMilestones || []).includes(index)
      ? project.completedMilestones.filter((item) => item !== index)
      : [...(project.completedMilestones || []), index];
    updateProject(projectId, { completedMilestones: completed }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#F5F1EB] p-5 text-[#24221F] dark:bg-[#242321] dark:text-[#F5F1EB] md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {goalsMigrationPending && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DED4] bg-white p-4 text-sm dark:border-[#48443D] dark:bg-[#302E2A]">
            <p>Local Goals & Projects data was found. Import it into this account?</p>
            <button
              type="button"
              disabled={goalsSaving || goalsMigrationStatus === "migrating"}
              onClick={migrateGoalsProjects}
              className="rounded-lg bg-[#A88D70] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {goalsMigrationStatus === "migrating" ? "Importing..." : "Import local data"}
            </button>
          </div>
        )}
        {(goalsLoading || goalsSaving) && (
          <p className="text-xs text-[#8B8176]">
            {goalsSaving ? "Saving..." : "Loading Goals & Projects..."}
          </p>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-sm text-[#8B8176]">Plan it. Build it. Achieve it.</p>
            <h1 className="text-3xl font-semibold">Goals & Projects</h1>
            <p className="mt-1 text-sm text-[#8B8176]">
              Turn your long-term vision into measurable progress.
            </p>
          </div>
          <button
            onClick={() => setModal(tab === "Projects" ? "project" : "goal")}
            className="flex items-center gap-2 rounded-xl bg-[#A88D70] px-4 py-3 text-sm font-medium text-white hover:opacity-90"
          >
            <Plus size={17} />
            Create {tab === "Projects" ? "Project" : "Goal"}
          </button>
        </div>

        {/* Overview */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: "Total projects", value: stats.total, icon: FolderKanban },
            { label: "In progress", value: stats.active, icon: TrendingUp },
            { label: "Completed", value: stats.completed, icon: CheckCircle2 },
            { label: "Goals achieved", value: stats.goals, icon: Target },
          ].map(item => (
            <div key={item.label} className={`${panelClass} p-4`}>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm text-[#8B8176]">{item.label}</span>
                <item.icon size={18} className="text-[#A88D70]" />
              </div>
              <p className="text-2xl font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#E5DED4] dark:border-[#48443D]">
          {["Projects", "Goals"].map(item => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`border-b-2 px-4 py-3 text-sm font-medium ${
                tab === item
                  ? "border-[#A88D70] text-[#A88D70]"
                  : "border-transparent text-[#8B8176]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* PROJECT BOARD */}
        {tab === "Projects" && (
          <div className="grid items-start gap-5 md:grid-cols-3">
            {columns.map(status => {
              const projects = (goalsProjects.projects || []).filter(p => p.status === status);
              return (
                <section key={status} className="min-w-0">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-semibold">{status}</h2>
                    <span className="rounded-full bg-[#EEE8DF] px-2.5 py-1 text-xs dark:bg-[#393630]">
                      {projects.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {projects.map(project => {
                      const progress = getProgress(
                        project.completedMilestones.length,
                        project.milestones.length
                      );
                      return (
                        <article key={project.id} className={`${panelClass} p-4`}>
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold">{project.name}</h3>
                              <p className="mt-1 text-xs leading-relaxed text-[#8B8176]">
                                {project.description}
                              </p>
                            </div>
                            <button onClick={() => deleteProject(project.id)} className="rounded-lg p-1.5 text-[#8B8176] hover:bg-red-50 hover:text-red-500">
                              <Trash2 size={15} />
                            </button>
                          </div>

                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-2.5 py-1 text-xs ${
                              project.priority === "High"
                                ? "bg-red-100 text-red-700"
                                : project.priority === "Medium"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-green-100 text-green-700"
                            }`}>
                              {project.priority} priority
                            </span>
                            <span className="flex items-center gap-1 text-xs text-[#8B8176]">
                              <CalendarDays size={13} />
                              {formatDate(project.deadline)}
                            </span>
                          </div>

                          <div className="mb-2 flex justify-between text-xs text-[#8B8176]">
                            <span>Milestones</span>
                            <span>{project.completedMilestones.length}/{project.milestones.length}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                            <div className="h-full rounded-full bg-[#A88D70]" style={{ width: `${progress}%` }} />
                          </div>

                          {project.milestones.length > 0 && (
                            <div className="mt-3 space-y-2">
                              {project.milestones.map((milestone, index) => (
                                <button
                                  key={`${project.id}-${index}`}
                                  onClick={() => toggleMilestone(project.id, index)}
                                  className="flex w-full items-center gap-2 text-left text-xs text-[#8B8176]"
                                >
                                  {project.completedMilestones.includes(index)
                                    ? <CheckCircle2 size={15} className="text-green-600" />
                                    : <Circle size={15} />}
                                  <span className={project.completedMilestones.includes(index) ? "line-through" : ""}>
                                    {milestone}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                          {editingGoal === project.id ? (
                            <div className="mt-3 flex gap-2">
                              <input
                                value={milestoneInput}
                                onChange={e => setMilestoneInput(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && addMilestone(project.id)}
                                placeholder="New milestone..."
                                className={inputClass}
                              />
                              <button onClick={() => addMilestone(project.id)} className="rounded-lg bg-[#A88D70] px-3 text-white">
                                <Plus size={16} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setEditingGoal(project.id)}
                              className="mt-3 flex items-center gap-1 text-xs font-medium text-[#A88D70]"
                            >
                              <Plus size={14} /> Add milestone
                            </button>
                          )}

                          <div className="mt-4 border-t border-[#E5DED4] pt-3 dark:border-[#48443D]">
                            <label className="mb-1 block text-xs text-[#8B8176]">Move project</label>
                            <select
                              value={project.status}
                              onChange={e => moveProject(project.id, e.target.value)}
                              className={inputClass}
                            >
                              {columns.map(col => <option key={col}>{col}</option>)}
                            </select>
                          </div>
                        </article>
                      );
                    })}

                    {projects.length === 0 && (
                      <div className={`${panelClass} border-dashed p-6 text-center text-sm text-[#8B8176]`}>
                        No projects here yet.
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* GOALS */}
        {tab === "Goals" && (
          <div className="grid gap-4 md:grid-cols-2">
            {(goalsProjects.goals || []).map(goal => {
              const progress = getProgress(goal.current, goal.target);
              return (
                <article key={goal.id} className={`${panelClass} p-5`}>
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <span className="rounded-full bg-[#EEE8DF] px-3 py-1 text-xs text-[#8B8176] dark:bg-[#393630]">
                        {goal.category}
                      </span>
                      <h3 className="mt-3 text-lg font-semibold">{goal.title}</h3>
                      <p className="mt-1 text-xs text-[#8B8176]">
                        Deadline: {formatDate(goal.deadline)}
                      </p>
                    </div>
                    <button onClick={() => deleteGoal(goal.id)} className="text-[#8B8176] hover:text-red-500">
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mb-2 flex items-end justify-between">
                    <p className="text-3xl font-semibold">{progress}%</p>
                    <p className="text-sm text-[#8B8176]">
                      {goal.current} / {goal.target} {goal.unit}
                    </p>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#EEE8DF] dark:bg-[#48443D]">
                    <div className="h-full rounded-full bg-[#A88D70] transition-all" style={{ width: `${progress}%` }} />
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <input
                      type="number"
                      min="0"
                      value={goal.current}
                      onChange={e => updateGoalProgress(goal.id, e.target.value)}
                      className={inputClass}
                    />
                    <span className="shrink-0 text-xs text-[#8B8176]">Update progress</span>
                  </div>

                  {progress >= 100 && (
                    <p className="mt-3 flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 size={16} /> Goal achieved!
                    </p>
                  )}
                </article>
              );
            })}

            {(goalsProjects.goals || []).length === 0 && (
              <div className={`${panelClass} col-span-full p-10 text-center`}>
                <Target size={30} className="mx-auto mb-3 text-[#A88D70]" />
                <p className="font-medium">No goals created yet</p>
                <p className="mt-1 text-sm text-[#8B8176]">Start with one meaningful target.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PROJECT MODAL */}
      {modal === "project" && (
        <Modal title="Create a project" onClose={() => setModal(null)}>
          <form onSubmit={addProject} className="space-y-3">
            <input required placeholder="Project name" className={inputClass}
              value={projectForm.name}
              onChange={e => setProjectForm({ ...projectForm, name: e.target.value })} />
            <textarea placeholder="What are you building?" className={inputClass} rows={3}
              value={projectForm.description}
              onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className={inputClass} value={projectForm.priority}
                onChange={e => setProjectForm({ ...projectForm, priority: e.target.value })}>
                {["Low", "Medium", "High"].map(x => <option key={x}>{x}</option>)}
              </select>
              <input type="date" className={inputClass} value={projectForm.deadline}
                onChange={e => setProjectForm({ ...projectForm, deadline: e.target.value })} />
            </div>
            <button className="w-full rounded-xl bg-[#A88D70] py-3 text-sm font-medium text-white">
              Create project
            </button>
          </form>
        </Modal>
      )}

      {/* GOAL MODAL */}
      {modal === "goal" && (
        <Modal title="Create a measurable goal" onClose={() => setModal(null)}>
          <form onSubmit={addGoal} className="space-y-3">
            <input required placeholder="Goal title" className={inputClass}
              value={goalForm.title}
              onChange={e => setGoalForm({ ...goalForm, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className={inputClass} value={goalForm.category}
                onChange={e => setGoalForm({ ...goalForm, category: e.target.value })}>
                {["Career", "Health", "Finance", "Learning", "Personal"].map(x => <option key={x}>{x}</option>)}
              </select>
              <input placeholder="Unit (e.g. books)" className={inputClass}
                value={goalForm.unit}
                onChange={e => setGoalForm({ ...goalForm, unit: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" placeholder="Current" className={inputClass}
                value={goalForm.current}
                onChange={e => setGoalForm({ ...goalForm, current: e.target.value })} />
              <input required type="number" min="1" placeholder="Target" className={inputClass}
                value={goalForm.target}
                onChange={e => setGoalForm({ ...goalForm, target: e.target.value })} />
            </div>
            <input type="date" className={inputClass} value={goalForm.deadline}
              onChange={e => setGoalForm({ ...goalForm, deadline: e.target.value })} />
            <button className="w-full rounded-xl bg-[#A88D70] py-3 text-sm font-medium text-white">
              Create goal
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
