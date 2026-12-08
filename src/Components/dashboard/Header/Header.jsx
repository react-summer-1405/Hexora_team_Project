import notificationIcon from "../../../assets/icons/Bell.svg";
import profileImage from "../../../assets/images/dashboard/profile.png";
import menu from "../../../assets/icons/menu-02.svg";
import account from "../../../assets/icons/account.svg";
import moonIcon from "../../../assets/icons/moon-02.svg";
import sunIcon from "../../../assets/icons/Sun.svg";

import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Button from "../../common/Button";
import { useProfile } from "../../../hooks/dashboard/userProfile";
import { useUnseenAlerts } from "../../hooks/useNotification";
import LanguageSwitch from "../../common/LanguageSwitch";
import useLocale, { useApiText } from "../../hooks/useLocale";

import {
  selectThemeMode,
  toggleTheme,
} from "../../features/theme/themeSlice";

import { openNotification } from "../../features/notification/notificationSlice";

export default function Header({ isSidebarOpen, toggleSidebar }) {
  const { data: profile, isLoading } = useProfile();
  const { data: unseenAlerts = [] } = useUnseenAlerts();

  const { t, formatNumber } = useLocale();
  const apiText = useApiText();
  

  const dispatch = useDispatch();
  const mode = useSelector(selectThemeMode);

  const unseenCount = unseenAlerts.length;

  const avatar = profile?.currentPictureAddress || profileImage || account;

  return (
    <header
      className="flex w-full items-center justify-between bg-bg-dark px-4 py-5 text-text-light md:px-8 dark:border-border dark:bg-bg-field"
    >
       
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={t(isSidebarOpen ? "بستن منو" : "باز کردن منو")}
          aria-expanded={isSidebarOpen}
          aria-controls="dashboard-sidebar"
          className="flex items-center justify-center md:hidden"
        >
          <img src={menu} alt="" className="h-6 w-6" />
        </button>

        <div className="flex h-[40px] w-[40px] items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary md:h-[50px] md:w-[50px]">
          <img
            src={avatar}
            alt={t("پروفایل")}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="hidden flex-col sm:flex">
          {isLoading ? (
            <span className="text-[13px] text-text-light/70">
              {t("در حال بارگذاری")}
            </span>
          ) : (
            <>
              <span dir="auto" className="text-[15px] font-bold text-text-light">
                {apiText([profile?.fName, profile?.lName].filter(Boolean).join(" "), { name: true })}
              </span>

              <span className="mt-1 text-[12px] text-text-light/70">
                {t("دانشجو")}
              </span>
            </>
          )}
        </div>
      </div>

       
      <nav className="hidden items-center gap-10 text-[14px] font-medium text-text-light md:flex">
        <Link to="/" className="transition-colors hover:opacity-80">
          {t("صفحه اصلی")}
        </Link>

        <Link to="/contactUs" className="transition-colors hover:opacity-80">
          {t("ارتباط با ما")}
        </Link>
      </nav>

       
      <div className="flex items-center gap-2 md:gap-4">
        <LanguageSwitch />
        <Button
          circle
          icon={notificationIcon}
          ariaLabel={t("اعلان‌ها")}
          customStyle="p-3"
          color="bg-surface-dark dark:bg-border"
          onClick={() => dispatch(openNotification())}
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
          color="bg-surface-dark dark:bg-border"
          onClick={() => dispatch(toggleTheme())}
        />
      </div>
    </header>
  );
}
