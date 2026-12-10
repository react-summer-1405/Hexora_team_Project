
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
    getQuizResults,
    saveQuizResult,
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
        quizResults: {},
    });
    useEffect(() => {
        if (!studentId) {
            setStoredData({
                studentId: null,
                preferences: null,
                plan: null,
                progress: {},
                quizResults: {},
            });
            return;
        }

        setStoredData({
            studentId,
            preferences: getLearningPreferences(studentId),
            plan: getWeeklyPlan(studentId),
            progress: getTaskProgress(studentId),
            quizResults: getQuizResults(studentId),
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

    const quizResults = isStoredDataReady
        ? storedData.quizResults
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
                previousQuizResults: quizResults,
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
        if (!studentId || !isStoredDataReady || !plan?.days) return;

        // پیدا کردن اطلاعات فعالیت از برنامه فعلی
        const task = plan.days
            .flatMap((day) => day.tasks || [])
            .find((item) => item.id === taskId);

        if (!task) return;

        const taskMetadata = {
            title: task.title,
            description: task.description,
            type: task.type,
            day: plan.days.find((day) =>
                day.tasks?.some((item) => item.id === taskId)
            )?.day,
        };

        const updatedProgress = updateTaskProgress(
            studentId,
            taskId,
            completed,
            weekKey,
            taskMetadata
        );

        if (!updatedProgress) return;

        setStoredData((prev) => ({
            ...prev,
            progress: updatedProgress,
        }));
    };


    const submitQuizResult = (quizId, result) => {
        if (
            !studentId ||
            !isStoredDataReady ||
            !quizId ||
            !result ||
            !plan?.days
        ) {
            return false;
        }

        // پیدا کردن فعالیت آزمون در برنامه
        const quizTask = plan.days
            .flatMap((day) => day.tasks || [])
            .find(
                (task) =>
                    task.type === "quiz" &&
                    task.quizId === quizId
            );

        if (!quizTask) return false;

        const finalResult = {
            ...result,
            quizId,
            completedAt: new Date().toISOString(),
        };

        // ابتدا نتیجه آزمون ذخیره شود
        const isSaved = saveQuizResult(
            studentId,
            quizId,
            finalResult
        );

        if (!isSaved) return false;

        // محاسبه کلید هفته؛ شروع هفته شنبه
        const today = new Date();
        const daysSinceSaturday = (today.getDay() + 1) % 7;

        const saturday = new Date(today);
        saturday.setDate(today.getDate() - daysSinceSaturday);
        saturday.setHours(0, 0, 0, 0);

        const year = saturday.getFullYear();
        const month = String(saturday.getMonth() + 1).padStart(2, "0");
        const date = String(saturday.getDate()).padStart(2, "0");

        const weekKey = `${year}-${month}-${date}`;

        // ثبت تکمیل فعالیت آزمون

        const updatedProgress = updateTaskProgress(
            studentId,
            quizTask.id,
            true,
            weekKey,
            {
                title: quizTask.title,
                description: quizTask.description,
                type: quizTask.type,
                day: plan.days.find((day) =>
                    day.tasks?.some((task) => task.id === quizTask.id)
                )?.day,
            }
        );

        setStoredData((prev) => ({
            ...prev,
            quizResults: {
                ...prev.quizResults,
                [quizId]: [
                    ...(Array.isArray(prev.quizResults?.[quizId])
                        ? prev.quizResults[quizId]
                        : []),
                    finalResult,
                ],
            },
            ...(updatedProgress
                ? { progress: updatedProgress }
                : {}),
        }));

        return true;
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
        quizResults,
        submitQuizResult,
    };
};
