import siteFullLogo from "../../../assets/images/Title.png";
import logo from "../../../assets/icons/Untitled-1.jpg";
import useLocale from "../../hooks/useLocale";

const SiteLogo = () => {
  const { language, t } = useLocale();

  return (
    <>
      <img src={logo} alt={t("آکادمی بحر")} className="block xl:hidden h-full" />
      {language === "fa" ? (
        <img src={siteFullLogo} alt={t("آکادمی بحر")} className="w-60 xl:block hidden" />
      ) : (
        <span className="hidden xl:block text-lg font-bold text-text-dark">{t("آکادمی بحر")}</span>
      )}
    </>
  );
};

export default SiteLogo;
