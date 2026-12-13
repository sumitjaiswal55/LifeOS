
const STORAGE_KEY = "lifeos-data";

const initialData = {
  captures: [],
  career: { courses: [], skills: [] },
  health: { workouts: [], waterLogs: [], weight: null },
  wellness: { checkIns: [], journal: [] },
  relationships: [],
  finance: { transactions: [], budgets: [], goals: [], recurring: [] },
  reading: { books: [], sessions: [], notes: [] },
  goalsProjects: { projects: [], goals: [] },
};

function readLegacy(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

function migrateLegacyData() {
  return {
    captures: readLegacy("lifeos-captures", initialData.captures),
    career: readLegacy("lifeos-career", initialData.career),
    health: readLegacy("lifeos-health", initialData.health),
    wellness: readLegacy("lifeos-wellness", initialData.wellness),
    relationships: readLegacy(
      "lifeos-relationships",
      initialData.relationships
    ),
    finance: readLegacy("lifeos-finance", initialData.finance),
    reading: readLegacy("lifeos-reading", initialData.reading),
    goalsProjects: readLegacy(
      "lifeos-goals-projects",
      initialData.goalsProjects
    ),
  };
}

export function getLifeOSData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return {
        ...initialData,
        ...JSON.parse(saved),
      };
    }

    // First launch: migrate existing module data.
    const migrated = migrateLegacyData();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));

    return migrated;
  } catch (error) {
    console.error("LifeOS data loading failed:", error);
    return initialData;
  }
}

export function saveLifeOSData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("LifeOS data saving failed:", error);
    return false;
  }
}

export function resetLifeOSData() {
  localStorage.removeItem(STORAGE_KEY);
}
