import { Link } from "react-router-dom";
import useLocale from "../hooks/useLocale";
import ComparisonIcon from "./ComparisonIcon";

const ComparisonHero = () => {
  const { t } = useLocale();
  const title = t("مقایسه دوره‌ها");

  return (
    <>
      <div className="comparison-page-heading">
        <h1>
          <span className="comparison-heading-mark"><ComparisonIcon name="swap" /></span>
          {title}
        </h1>
        <nav aria-label={t("مسیر صفحه")}>
          <Link to="/">{t("صفحه اصلی")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
      </div>

      <section className="comparison-hero" aria-labelledby="comparison-hero-title">
        <div className="comparison-hero-copy">
          <h2 id="comparison-hero-title">
            <span>{t("مسیر یادگیری‌ات را")}</span>{" "}
            <span className="comparison-hero-accent">{t("با اطمینان انتخاب کن.")}</span>
          </h2>
          <p>{t("قیمت، زمان برگزاری و جزئیات دو دوره را کنار هم ببین.")}</p>
        </div>

        <div className="comparison-hero-art" aria-hidden="true">
          <div className="comparison-art-orbit" />
          <div className="comparison-art-card-wrap comparison-art-card-first">
            <div className="comparison-art-card">
              <span className="comparison-art-symbol"><ComparisonIcon name="book" /></span>
              <i /><i /><i />
              <b />
            </div>
          </div>
          <div className="comparison-art-card-wrap comparison-art-card-second">
            <div className="comparison-art-card">
              <span className="comparison-art-symbol"><ComparisonIcon name="level" /></span>
              <i /><i /><i />
              <b />
            </div>
          </div>
          <span className="comparison-art-connector"><ComparisonIcon name="swap" /></span>
        </div>
      </section>
    </>
  );
};

export default ComparisonHero;
