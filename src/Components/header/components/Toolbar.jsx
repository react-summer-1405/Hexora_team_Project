import { useDispatch, useSelector } from "react-redux";
import moonIcon from "../../../assets/icons/moon-02.svg";
import sunIcon from "../../../assets/icons/Sun.svg";
import bellIcon from "../../../assets/icons/notification-02.svg";
import Button from "../../common/Button";
import { selectThemeMode, toggleTheme } from "../../features/theme/themeSlice";
import LanguageSwitch from "../../common/LanguageSwitch";
import useLocale from "../../hooks/useLocale";

const Toolbar = ({ unseenCount = 0, onBellClick }) => {
  const { t, formatNumber } = useLocale();
  const dispatch = useDispatch();
  const mode = useSelector(selectThemeMode);

  return (
    <div className="w-max lg:w-55 hidden xl:flex flex-row justify-end items-center gap-2">
            <LanguageSwitch />

      <Button
        circle
        icon={bellIcon}
        ariaLabel={t("اعلان‌ها")}
        customStyle="p-3 border border-border"
        color="bg-bg-field"
        onClick={onBellClick}
        content={
          unseenCount > 0 ? (
            <div className="absolute -bottom-0.5 -start-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-none text-white">
              <bdi dir="ltr">{formatNumber(Math.min(unseenCount, 9))}{unseenCount > 9 && "+"}</bdi>
            </div>
          ) : null
        }
      />

      <Button
        circle
        icon={mode === "dark" ? sunIcon : moonIcon}
        ariaLabel={t("تغییر پوسته")}
        customStyle="p-3"
        color="bg-text-dark"
        onClick={() => dispatch(toggleTheme())}
      />
    </div>
  );
};

export default Toolbar;
