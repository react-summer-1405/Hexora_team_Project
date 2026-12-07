import { CheckCircle, Clock, Target, TrendingUp } from "react-feather";
import useLocale from "../../hooks/useLocale";

const LearningProgress = ({ plan, progress, weekKey }) => {
  const { t } = useLocale();

  const weekProgress = progress?.[weekKey] || {};

  const totalTasks =
    plan?.days?.reduce((total, day) => total + (day.tasks?.length || 0), 0) ||
    0;

  const completedTasks =
    plan?.days?.reduce(
      (total, day) =>
        total +
        (day.tasks?.filter((task) => weekProgress?.[task.id]?.completed)
          .length || 0),
      0,
    ) || 0;

const remainingTasks = Math.max(totalTasks - completedTasks, 0);
  const percentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;
  const stats = [
    {
      title: t("کل فعالیت‌ها"),
      value: totalTasks,
      icon: Target,
    },
    {
      title: t("انجام‌شده"),
      value: completedTasks,
      icon: CheckCircle,
    },
    {
      title: t("باقی‌مانده"),
      value: remainingTasks,
      icon: Clock,
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-bg-main p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-text-dark">{t("پیشرفت هفتگی")}</h3>
          <p className="mt-1 text-sm text-text-muted">
            {t("وضعیت انجام فعالیت‌های برنامه")}
          </p>
        </div>

        <TrendingUp className="text-primary" size={22} />
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        {stats.map(({ title, value, icon: Icon }) => (
          <div key={title} className="rounded-xl bg-bg-light p-3 text-center">
            <Icon size={20} className="mx-auto mb-2 text-primary" />

            <p className="text-xl font-bold text-text-dark">{value}</p>

            <p className="mt-1 text-xs text-text-muted">{title}</p>
          </div>
        ))}
      </div>

      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-text-muted">{t("میزان پیشرفت")}</span>

        <span className="font-semibold text-primary">{percentage}%</span>
      </div>

      <div
        className="h-3 overflow-hidden rounded-full bg-bg-field"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-3 text-sm text-text-muted">
        {completedTasks === totalTasks && totalTasks > 0
          ? t("آفرین! تمام فعالیت‌های این هفته را انجام دادی.")
          : t("به مسیرت ادامه بده؛ هر قدم کوچک یک پیشرفت است.")}
      </p>
    </div>
  );
};

export default LearningProgress;
