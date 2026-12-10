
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

    const progress = readStorage(
        getKey(studentId, "progress"),
        {}
    );

    if (
        !progress ||
        typeof progress !== "object" ||
        Array.isArray(progress)
    ) {
        return {};
    }

    return progress;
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
    weekKey,
    taskMetadata = {}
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

    const currentWeek = currentProgress[weekKey] || {};

    const previousTaskProgress = currentWeek[taskId] || {};

    const safeMetadata =
        taskMetadata &&
        typeof taskMetadata === "object" &&
        !Array.isArray(taskMetadata)
            ? taskMetadata
            : {};

    const updatedProgress = {
        ...currentProgress,
        [weekKey]: {
            ...currentWeek,
            [taskId]: {
                ...previousTaskProgress,
                ...safeMetadata,
                completed,
                updatedAt: new Date().toISOString(),
            },
        },
    };

    const isSaved = saveTaskProgress(studentId, updatedProgress);

    return isSaved ? updatedProgress : null;
};
// Quiz Results

export const getQuizResults = (studentId) => {
    if (!studentId) return {};

    const results = readStorage(
        getKey(studentId, "quiz-results"),
        {}
    );

    if (
        !results ||
        typeof results !== "object" ||
        Array.isArray(results)
    ) {
        return {};
    }

    return results;
};

export const saveQuizResult = (studentId, quizId, result) => {
    if (
        !studentId ||
        !quizId ||
        !result ||
        typeof result !== "object" ||
        Array.isArray(result)
    ) {
        return false;
    }

    const currentResults = getQuizResults(studentId);

    const history = currentResults[quizId] || [];

    if (!Array.isArray(history)) return false;

    const finalResult = {
        ...result,
        quizId,
        completedAt:
            result.completedAt || new Date().toISOString(),
    };

    const updatedResults = {
        ...currentResults,
        [quizId]: [...history, finalResult],
    };

    return writeStorage(
        getKey(studentId, "quiz-results"),
        updatedResults
    );
};

export const getQuizHistory = (studentId, quizId) => {
    if (!studentId || !quizId) return [];

    const results = getQuizResults(studentId);

    return Array.isArray(results[quizId])
        ? results[quizId]
        : [];
};
