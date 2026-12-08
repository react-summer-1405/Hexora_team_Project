import useLocale from "../../hooks/useLocale";
import logo from "../../../assets/images/logo.png";
import text from "../../../assets/images/logo/darkTitle.png";
import darkText from "../../../assets/images/logo/title.png";

const TitleSite = ({ showWordmark = false }) => {
  const { t, language } = useLocale();
  const brandName = t("آکادمی بحر");

  const wordmarkVisibility = showWordmark
    ? "hidden lg:block"
    : "hidden lg:block";

  return (
    <div
      className={
        showWordmark
          ? "flex min-w-0 items-center gap-2"
          : "title mx-2 flex shrink-0 items-center justify-center gap-2"
      }
    >
      <img src={logo} alt={brandName} className="w-20" />

      {!showWordmark && (
        <span className="sr-only lg:hidden">{brandName}</span>
      )}

      {language === "en" ? (
        <span
          lang="en"
          dir="ltr"
          className={
            "hidden lg:block font-bold tracking-tight text-title-black " +
            (showWordmark ? "text-base" : "whitespace-nowrap text-lg")
          }
        >
          {brandName}
        </span>
      ) : (
        <>
          {/* Light Mode */}
          <img
            src={text}
            alt={brandName}
            width={189}
            height={38}
            className="hidden lg:block h-auto max-h-10 w-full min-w-0 max-w-[189px] object-contain dark:hidden"
          />

          {/* Dark Mode */}
          <img
            src={darkText}
            alt={brandName}
            width={189}
            height={38}
            className="hidden h-auto max-h-10 w-full min-w-0 max-w-[189px] object-contain dark:lg:block"
          />
        </>
      )}
    </div>
  );
};

export default TitleSite;