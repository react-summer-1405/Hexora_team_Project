
const STORAGE_PREFIX = "learning-planner";

const getKey = (studentId, type) =>
  `${STORAGE_PREFIX}:${studentId}:${type}`;

const readStorage = (key, fallback = null) => {
  try {
    const value = localStorage.getItem(key);

    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export const getLearningPreferences = (studentId) => {
  if (!studentId) return null;

  return readStorage(getKey(studentId, "preferences"), null);
};

export const saveLearningPreferences = (studentId, preferences) => {
  if (!studentId) return false;

  return writeStorage(
    getKey(studentId, "preferences"),
    preferences
  );
};

export const getWeeklyPlan = (studentId) => {
  if (!studentId) return null;

  return readStorage(getKey(studentId, "plan"), null);
};

export const saveWeeklyPlan = (studentId, plan) => {
  if (!studentId) return false;

  return writeStorage(getKey(studentId, "plan"), plan);
};

export const getTaskProgress = (studentId) => {
  if (!studentId) return {};

  return readStorage(getKey(studentId, "progress"), {});
};

export const saveTaskProgress = (studentId, progress) => {
  if (!studentId) return false;

  return writeStorage(
    getKey(studentId, "progress"),
    progress
  );
};

export const updateTaskProgress = (
  studentId,
  taskId,
  completed,
  weekKey
) => {
  if (
    !studentId ||
    !taskId ||
    !weekKey ||
    typeof completed !== "boolean"
  ) {
    return null;
  }

  const currentProgress = getTaskProgress(studentId);

  const updatedProgress = {
    ...currentProgress,
    [weekKey]: {
      ...(currentProgress[weekKey] || {}),
      [taskId]: {
        completed,
        updatedAt: new Date().toISOString(),
      },
    },
  };

  const isSaved = saveTaskProgress(studentId, updatedProgress);

  return isSaved ? updatedProgress : null;
};
