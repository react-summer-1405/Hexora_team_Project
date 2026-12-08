
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
    usePlannerProfile,
    usePlannerCourses,
    usePlannerSessions,
    usePlannerHomework,
    usePlannerReservations,
} from "./useLearningPlannerData";


import {
    getLearningPreferences,
    saveLearningPreferences,
    getWeeklyPlan,
    saveWeeklyPlan,
    getTaskProgress,
    updateTaskProgress,
} from "../../core/services/ai/learningPlanner/learningPlannerStorage";
import { buildStudentLearningData } from "../../core/services/ai/learningPlanner/studentDataService";
import { generateLearningPlan } from "../../core/services/ai/learningPlanner/learningPlannerService";


export const useLearningPlanner = () => {
    const reduxUserId = useSelector((state) => state.auth.userId);

    const profileQuery = usePlannerProfile();
    const coursesQuery = usePlannerCourses();
    const sessionsQuery = usePlannerSessions();
    const homeworkQuery = usePlannerHomework();
    const reservationsQuery = usePlannerReservations();

    const studentId =
        profileQuery.data?.id ??
        profileQuery.data?.data?.id ??
        reduxUserId;

    const [storedData, setStoredData] = useState({
        studentId: null,
        preferences: null,
        plan: null,
        progress: {},
    });

    useEffect(() => {
        if (!studentId) {
            setStoredData({
                studentId: null,
                preferences: null,
                plan: null,
                progress: {},
            });
            return;
        }

        setStoredData({
            studentId,
            preferences: getLearningPreferences(studentId),
            plan: getWeeklyPlan(studentId),
            progress: getTaskProgress(studentId),
        });
    }, [studentId]);

    // فقط اطلاعات متعلق به دانشجوی فعلی نمایش داده شود
    const isStoredDataReady = storedData.studentId === studentId;

    const preferences = isStoredDataReady
        ? storedData.preferences
        : null;

    const plan = isStoredDataReady
        ? storedData.plan
        : null;

    const progress = isStoredDataReady
        ? storedData.progress
        : {};

    const [isGenerating, setIsGenerating] = useState(false);
    const [generationError, setGenerationError] = useState("");

    const queries = [
        profileQuery,
        coursesQuery,
        sessionsQuery,
        homeworkQuery,
        reservationsQuery,
    ];

    const isLoading = queries.some((query) => query.isLoading);
    const isError = queries.some((query) => query.isError);

    const studentData =
        !isLoading && !isError
            ? buildStudentLearningData({
                profileResponse: profileQuery.data,
                coursesResponse: coursesQuery.data,
                sessionsResponse: sessionsQuery.data,
                homeworkResponse: homeworkQuery.data,
                reservationsResponse: reservationsQuery.data,
            })
            : null;


    const updatePreferences = (newPreferences) => {
        if (!studentId || !isStoredDataReady) return false;

        const isSaved = saveLearningPreferences(
            studentId,
            newPreferences
        );

        if (!isSaved) return false;

        setStoredData((prev) => ({
            ...prev,
            preferences: newPreferences,
        }));

        return true;
    };

    // ساخت برنامه با هوش مصنوعی
    const generatePlan = async () => {
        if (
            !studentId ||
            !studentData ||
            !preferences ||
            !isStoredDataReady ||
            isLoading ||
            isError ||
            isGenerating

        ) {
            return;
        }



        try {
            setIsGenerating(true);
            setGenerationError("");

            const generatedPlan = await generateLearningPlan({
                studentData,
                preferences,
                previousProgress: progress,
            });

            const savedPlan = {
                ...generatedPlan,
                generatedAt: new Date().toISOString(),
            };

            const isSaved = saveWeeklyPlan(studentId, savedPlan);

            if (!isSaved) {
                throw new Error("ذخیره برنامه در مرورگر امکان‌پذیر نیست.");
            }


            setStoredData((prev) => ({
                ...prev,
                plan: savedPlan,
            }));

            return savedPlan;
        } catch (error) {
            console.error("Learning Planner Error:", error);

            setGenerationError(
                error.message || "ساخت برنامه با خطا مواجه شد."
            );
        } finally {
            setIsGenerating(false);
        }
    };

    const setTaskCompleted = (taskId, completed, weekKey) => {
        if (!studentId || !isStoredDataReady) return;

        const updatedProgress = updateTaskProgress(
            studentId,
            taskId,
            completed,
            weekKey
        );

        if (!updatedProgress) return;

        setStoredData((prev) => ({
            ...prev,
            progress: updatedProgress,
        }));
    };

    const refetchAll = () => {
        return Promise.all(
            queries.map((query) => query.refetch())
        );
    };

    return {
        studentId,
        studentData,
        preferences,
        plan,
        progress,

        isLoading,
        isError,
        isGenerating,
        generationError,
        isStoredDataReady,

        updatePreferences,
        generatePlan,
        setTaskCompleted,
        refetchAll,
    };
};
