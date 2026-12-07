import useLocale from "../../hooks/useLocale";
import text from "../../../assets/icons/Untitled-1.svg";
import title from "../../../assets/images/Title.png";

const TitleSite = ({ showWordmark = false }) => {
  const { t, language } = useLocale();
  const brandName = t("آکادمی بحر");
  const wordmarkVisibility = showWordmark ? "block" : "hidden lg:block";

  return (
    <div className={showWordmark ? "flex min-w-0 items-center gap-2" : "title mx-2 flex shrink-0 items-center justify-center gap-2"}>
      <img src={text} alt="" className="size-10 shrink-0" />
      {!showWordmark && <span className="sr-only lg:hidden">{brandName}</span>}
      {language === "en" ? (
        <span
          lang="en"
          dir="ltr"
          className={"font-bold tracking-tight text-title-black " + (showWordmark ? "text-base " : "whitespace-nowrap text-lg ") + wordmarkVisibility}
        >
          {brandName}
        </span>
      ) : (
        <img
          src={title}
          alt={brandName}
          width={189}
          height={38}
          className={"h-auto max-h-10 w-full min-w-0 max-w-[189px] object-contain " + wordmarkVisibility}
        />
      )}
    </div>
  );
};

export default TitleSite;
