
/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  getLifeOSData,
  saveLifeOSData,
} from "../data/storage";
import { useAuth } from "./AuthContext";
import { api, normalizeCapture, normalizeResource } from "../services/api";

const LifeOSContext = createContext(null);

export function LifeOSProvider({ children }) {
  const [data, setData] = useState(getLifeOSData);
  const { isAuthenticated, user } = useAuth();
  const userId = user?.id;
  const [capturesLoading, setCapturesLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [migrationStatus, setMigrationStatus] = useState("idle");
  const [migrationPending, setMigrationPending] = useState(false);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [goalsSaving, setGoalsSaving] = useState(false);
  const [goalsMigrationPending, setGoalsMigrationPending] = useState(false);
  const [goalsMigrationStatus, setGoalsMigrationStatus] = useState("idle");

  // Persist whenever central state changes
  useEffect(() => {
    saveLifeOSData(data);
  }, [data]);

  const refreshCaptures = useCallback(async () => {
    if (!isAuthenticated) return;
    setCapturesLoading(true);
    setError("");
    try {
      const body = await api.get("/captures?limit=100");
      const captures = (body.data.items || []).map(normalizeCapture);
      setData((prev) => ({ ...prev, captures }));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setCapturesLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      const migrationMarker = localStorage.getItem(`lifeos-capture-migration-${userId}`);
      const local = [...(getLifeOSData()?.captures || [])];
      if (!migrationMarker && local.some((record) => record.type && record.title)) {
        localStorage.setItem(
          `lifeos-capture-pre-migration-${userId}`,
          JSON.stringify({
            userId,
            backedUpAt: new Date().toISOString(),
            captures: local,
          })
        );
      }
      Promise.resolve().then(() => {
        refreshCaptures();
        setMigrationPending(
          !migrationMarker && local.some((record) => record.type && record.title)
        );
      });
    } else {
      Promise.resolve().then(() => {
        setData((prev) => ({ ...prev, captures: [] }));
        setMigrationPending(false);
      });
    }
  }, [isAuthenticated, userId, refreshCaptures]);

  const addCapture = useCallback(async (capture) => {
    setSaving(true);
    setError("");
    try {
      const body = await api.post("/captures", capture);
      const newCapture = { ...capture, ...normalizeCapture(body.data.item) };
      setData((prev) => ({
        ...prev,
        captures: [newCapture, ...prev.captures],
      }));
      return newCapture;
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setSaving(false);
    }
  }, []);

  const updateCapture = useCallback(async (id, updates) => {
  setSaving(true);
  setError("");
  try {
    const body = await api.patch(`/captures/${id}`, updates);
    const updatedFromServer = normalizeCapture(body.data.item);
    setData((prev) => ({
      ...prev,
      captures: prev.captures.map((item) =>
        item.id === id
          ? { ...item, ...updates, ...updatedFromServer }
          : item
      ),
    }));
    return updatedFromServer;
  } catch (saveError) {
    setError(saveError.message);
    throw saveError;
  } finally {
    setSaving(false);
  }
}, []);

  const deleteCapture = useCallback(async (id) => {
    setSaving(true);
    setError("");
    try {
      await api.delete(`/captures/${id}`);
      setData((prev) => ({
        ...prev,
        captures: prev.captures.filter((item) => item.id !== id),
      }));
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setSaving(false);
    }
  }, []);

  const migrateCaptures = useCallback(async () => {
    if (!isAuthenticated || !userId) return;
    setMigrationStatus("migrating");
    setError("");

    try {
      const draft = localStorage.getItem(`lifeos-capture-pre-migration-${userId}`);
      const backup = draft ? JSON.parse(draft) : {
        userId,
        backedUpAt: new Date().toISOString(),
        captures: getLifeOSData()?.captures || [],
      };
      localStorage.setItem(`lifeos-capture-backup-${userId}`, JSON.stringify(backup));

      const body = await api.get("/captures?limit=100");
      const cloudCaptures = (body.data.items || []).map(normalizeCapture);
      const localCaptures = [...(backup.captures || [])];
      const signature = (record) =>
        `${record.type}|${record.title}|${record.description || ""}|${record.createdAt || ""}`;
      const cloudSignatures = new Set(cloudCaptures.map(signature));
      let imported = 0;

      for (const record of localCaptures) {
        if (!["Task", "Activity", "Note"].includes(record.type) || !record.title) continue;
        if (cloudSignatures.has(signature(record))) continue;
        const created = await api.post("/captures", {
          type: record.type,
          title: record.title,
          description: record.description || "",
          priority: record.priority || "Medium",
          dueDate: record.dueDate || null,
        });
        const normalized = normalizeCapture(created.data.item);
        cloudSignatures.add(signature(normalized));
        imported += 1;
      }

      localStorage.setItem(`lifeos-capture-migration-${userId}`, new Date().toISOString());
      setMigrationPending(false);
      setMigrationStatus(imported ? "complete" : "complete-no-duplicates");
      await refreshCaptures();
    } catch (migrationError) {
      setMigrationStatus("error");
      setError(migrationError.message);
    }
  }, [isAuthenticated, userId, refreshCaptures]);

  const refreshGoalsProjects = useCallback(async () => {
    if (!isAuthenticated) return;
    setGoalsLoading(true);
    setError("");
    try {
      const [goalBody, projectBody] = await Promise.all([
        api.get("/goals?limit=100"),
        api.get("/projects?limit=100"),
      ]);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          goals: (goalBody.data.items || []).map(normalizeResource),
          projects: (projectBody.data.items || []).map(normalizeResource),
        },
      }));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setGoalsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    Promise.resolve().then(refreshGoalsProjects);
    const migrationMarker = localStorage.getItem(`lifeos-goals-projects-migration-${userId}`);
    const legacy = localStorage.getItem("lifeos-goals-projects");
    let hasLegacy = false;
    if (legacy) {
      try {
        const parsed = JSON.parse(legacy);
        hasLegacy = (parsed.goals?.length || 0) > 0 || (parsed.projects?.length || 0) > 0;
      } catch {
        hasLegacy = false;
      }
    }
    if (!migrationMarker) Promise.resolve().then(() => setGoalsMigrationPending(hasLegacy));
  }, [isAuthenticated, userId, refreshGoalsProjects]);

  const createGoal = useCallback(async (goal) => {
    setGoalsSaving(true);
    setError("");
    try {
      const body = await api.post("/goals", goal);
      const created = normalizeResource(body.data.item);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          goals: [created, ...(prev.goalsProjects?.goals || [])],
        },
      }));
      return created;
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const updateGoal = useCallback(async (id, updates) => {
    setGoalsSaving(true);
    try {
      const body = await api.patch(`/goals/${id}`, updates);
      const updated = normalizeResource(body.data.item);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          goals: (prev.goalsProjects?.goals || []).map((item) => item.id === id ? updated : item),
        },
      }));
      return updated;
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const deleteGoal = useCallback(async (id) => {
    setGoalsSaving(true);
    try {
      await api.delete(`/goals/${id}`);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          goals: (prev.goalsProjects?.goals || []).filter((item) => item.id !== id),
        },
      }));
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const createProject = useCallback(async (project) => {
    setGoalsSaving(true);
    try {
      const body = await api.post("/projects", project);
      const created = normalizeResource(body.data.item);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          projects: [created, ...(prev.goalsProjects?.projects || [])],
        },
      }));
      return created;
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const updateProject = useCallback(async (id, updates) => {
    setGoalsSaving(true);
    try {
      const body = await api.patch(`/projects/${id}`, updates);
      const updated = normalizeResource(body.data.item);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          projects: (prev.goalsProjects?.projects || []).map((item) => item.id === id ? updated : item),
        },
      }));
      return updated;
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const deleteProject = useCallback(async (id) => {
    setGoalsSaving(true);
    try {
      await api.delete(`/projects/${id}`);
      setData((prev) => ({
        ...prev,
        goalsProjects: {
          ...prev.goalsProjects,
          projects: (prev.goalsProjects?.projects || []).filter((item) => item.id !== id),
        },
      }));
    } catch (saveError) {
      setError(saveError.message);
      throw saveError;
    } finally {
      setGoalsSaving(false);
    }
  }, []);

  const migrateGoalsProjects = useCallback(async () => {
    if (!isAuthenticated || !userId) return;
    setGoalsMigrationStatus("migrating");
    setError("");
    try {
      const legacyText = localStorage.getItem("lifeos-goals-projects");
      if (!legacyText) {
        setGoalsMigrationPending(false);
        setGoalsMigrationStatus("complete-no-duplicates");
        return;
      }
      const legacy = JSON.parse(legacyText);
      localStorage.setItem(
        `lifeos-goals-projects-backup-${userId}`,
        JSON.stringify({ userId, backedUpAt: new Date().toISOString(), data: legacy })
      );

      const [goalBody, projectBody] = await Promise.all([
        api.get("/goals?limit=100"),
        api.get("/projects?limit=100"),
      ]);
      const cloudGoals = goalBody.data.items || [];
      const cloudProjects = projectBody.data.items || [];
      const goalKeys = new Set(cloudGoals.map((item) => `${item.title}|${item.category}|${item.target}|${item.deadline || ""}`));
      const projectKeys = new Set(cloudProjects.map((item) => `${item.name}|${item.status}|${item.deadline || ""}`));

      let imported = 0;
      for (const goal of legacy.goals || []) {
        if (!goal.title) continue;
        const key = `${goal.title}|${goal.category || "Personal"}|${goal.target}|${goal.deadline || ""}`;
        if (goalKeys.has(key)) continue;
        await api.post("/goals", {
          title: goal.title,
          category: goal.category || "Personal",
          current: Number(goal.current) || 0,
          target: Number(goal.target) || 1,
          unit: goal.unit || "milestones",
          deadline: goal.deadline || null,
        });
        goalKeys.add(key);
        imported += 1;
      }
      for (const project of legacy.projects || []) {
        if (!project.name) continue;
        const key = `${project.name}|${project.status || "Backlog"}|${project.deadline || ""}`;
        if (projectKeys.has(key)) continue;
        await api.post("/projects", {
          name: project.name,
          description: project.description || "",
          status: project.status || "Backlog",
          priority: project.priority || "Medium",
          deadline: project.deadline || null,
          milestones: Array.isArray(project.milestones) ? project.milestones : [],
          completedMilestones: Array.isArray(project.completedMilestones) ? project.completedMilestones : [],
        });
        projectKeys.add(key);
        imported += 1;
      }

      localStorage.setItem(`lifeos-goals-projects-migration-${userId}`, new Date().toISOString());
      setGoalsMigrationPending(false);
      setGoalsMigrationStatus(imported ? "complete" : "complete-no-duplicates");
      await refreshGoalsProjects();
    } catch (migrationError) {
      setGoalsMigrationStatus("error");
      setError(migrationError.message);
    }
  }, [isAuthenticated, userId, refreshGoalsProjects]);

  // Update any module section
  const updateSection = useCallback((section, value) => {
    setData((prev) => ({
      ...prev,
      [section]:
        typeof value === "function"
          ? value(prev[section])
          : value,
    }));
  }, []);

  return (
    <LifeOSContext.Provider
      value={{
        data,
        setData,
        addCapture,
        updateCapture,
        deleteCapture,
        updateSection,
        capturesLoading,
        saving,
        error,
        refreshCaptures,
        migrationPending,
        migrationStatus,
        migrateCaptures,
        goalsLoading,
        goalsSaving,
        goalsMigrationPending,
        goalsMigrationStatus,
        refreshGoalsProjects,
        migrateGoalsProjects,
        createGoal,
        updateGoal,
        deleteGoal,
        createProject,
        updateProject,
        deleteProject,
      }}
    >
      {children}
    </LifeOSContext.Provider>
  );
}

export function useLifeOS() {
  const context = useContext(LifeOSContext);

  if (!context) {
    throw new Error("useLifeOS must be used inside LifeOSProvider");
  }

  return context;
}
