
import { Link } from "react-router-dom";
import useLocale from "../hooks/useLocale";
import ComparisonIcon from "./ComparisonIcon";

const ComparisonHero = () => {
  const { t } = useLocale();
  const title = t("مقایسه دوره‌ها");

  return (
    <>
      <div className="comparison-page-heading mb-[22px] flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <h1 className="flex flex-wrap items-center gap-[10px] text-lg font-extrabold">
          <span className="comparison-heading-mark grid size-9 shrink-0 place-items-center rounded-xl border border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))]">
            <ComparisonIcon name="swap" />
          </span>
          {title}
        </h1>

        <nav
          aria-label={t("مسیر صفحه")}
          className="flex flex-wrap items-center gap-[10px] text-[13px] text-[var(--color-text-muted)]"
        >
          <Link
            to="/"
            className="hover:text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))] hover:underline"
          >
            {t("صفحه اصلی")}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-[var(--color-text-dark)]">
            {title}
          </span>
        </nav>
      </div>

      <section
        className="comparison-hero relative isolate grid grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] items-center gap-[clamp(18px,3.2vw,38px)] overflow-hidden rounded-[26px] bg-[#222a3e] p-[clamp(22px,4vw,48px)] text-[#f8f9ff] before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(ellipse_at_90%_5%,#3962b063,transparent_65%)] before:content-[''] rtl:before:scale-x-[-1] max-[700px]:grid-cols-1 max-[700px]:min-h-[172px]"
        aria-labelledby="comparison-hero-title"
      >
        <div className="comparison-hero-copy min-w-0">
          <h2
            id="comparison-hero-title"
            className="mb-[14px] text-[clamp(1.625rem,3.4vw,2.625rem)] font-extrabold leading-[1.35] rtl:leading-[1.6] [overflow-wrap:anywhere] [text-wrap:balance]"
          >
            <span className="block">{t("مسیر یادگیری‌ات را")}</span>
            <span className="comparison-hero-accent block text-[var(--color-account-yellow)]">
              {t("با اطمینان انتخاب کن.")}
            </span>
          </h2>

          <p className="max-w-[42ch] text-[clamp(0.875rem,1.5vw,1rem)] leading-[1.8] text-[#dce5f8]">
            {t("قیمت، زمان برگزاری و جزئیات دو دوره را کنار هم ببین.")}
          </p>
        </div>

        <div
          className="comparison-hero-art relative h-[240px] w-full max-w-[346px] justify-self-center max-[700px]:hidden"
          aria-hidden="true"
        >
          <div className="comparison-art-orbit absolute inset-[7px_9px] rotate-[17deg] rounded-[50%] border border-[#ffffff24] rtl:-rotate-[17deg] after:absolute after:inset-6 after:rounded-[inherit] after:border after:border-inherit after:content-['']" />

          <div className="comparison-art-card-wrap comparison-art-card-first absolute top-6 start-[9px] w-[44%] [--art-angle:-9deg] rtl:[--art-angle:9deg]">
            <div className="comparison-art-card flex flex-col gap-[14px] rounded-[18px] border border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] bg-[var(--color-bg-main)] px-4 py-5 text-[var(--color-text-dark)] shadow-[0_20px_36px_#10172859] [transform:rotate(var(--art-angle))]">
              <span className="comparison-art-symbol grid size-8 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))]">
                <ComparisonIcon name="book" />
              </span>
              <i className="h-1 rounded bg-[var(--color-border)]" />
              <i className="h-1 w-3/4 rounded bg-[var(--color-border)]" />
              <i className="h-1 rounded bg-[var(--color-border)]" />
              <b className="mt-1 h-[18px] rounded-md bg-[var(--color-account-yellow)]" />
            </div>
          </div>

          <div className="comparison-art-card-wrap comparison-art-card-second absolute top-14 end-[9px] w-[44%] [--art-angle:9deg] rtl:[--art-angle:-9deg]">
            <div className="comparison-art-card flex flex-col gap-[14px] rounded-[18px] border border-[color-mix(in_srgb,var(--color-primary)_20%,var(--color-border))] bg-[var(--color-bg-main)] px-4 py-5 text-[var(--color-text-dark)] shadow-[0_20px_36px_#10172859] [transform:rotate(var(--art-angle))]">
              <span className="comparison-art-symbol grid size-8 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-primary)_7%,var(--color-bg-main))] text-[color-mix(in_srgb,var(--color-primary)_78%,var(--color-text-dark))]">
                <ComparisonIcon name="level" />
              </span>
              <i className="h-1 rounded bg-[var(--color-border)]" />
              <i className="h-1 w-3/4 rounded bg-[var(--color-border)]" />
              <i className="h-1 rounded bg-[var(--color-border)]" />
              <b className="mt-1 h-[18px] rounded-md bg-[var(--color-account-yellow)]" />
            </div>
          </div>

          <span className="comparison-art-connector absolute left-1/2 top-1/2 z-[1] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-[#222a3e] bg-[var(--color-primary)] text-white">
            <ComparisonIcon name="swap" />
          </span>
        </div>
      </section>
    </>
  );
};

export default ComparisonHero;
