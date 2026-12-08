import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import bahrLogo from "../../../assets/images/logo.png";
import bahrlogotext from "../../../assets/images/logo/title.png";
//import bahrLogo from "../../../assets/images/login/bahrlogo.webp";
//import bahrlogotext from "../../../assets/images/login/bahrlogotext.webp";
import dashIcon from "../../../assets/images/dashboard/dash-icon.png";
import mycourseIcon from "../../../assets/images/dashboard/mycourse-icon.png";
import myreserveIcon from "../../../assets/images/dashboard/myreserve-icon.png";
import favoriteIcon from "../../../assets/images/dashboard/favorite-icon.png";
import favoriteblogIcon from "../../../assets/images/dashboard/favoriteblog-icon.png";
import profileIcon from "../../../assets/images/dashboard/profile-icon.png";
import calendar from "../../../assets/icons/dashboard/Calendar_Days.svg";
import onlineClassIcon from "../../../assets/icons/onlineClass.svg";
import book from "../../../assets/icons/open book.svg";
import LogoutModal from "../LogoutModal/LogoutModal";
import useLocale from "../../hooks/useLocale";
import { logout } from "../../features/auth/authSlice";

const sidebarLinks = [
  { title: "داشبورد", href: "/dashboard", icon: dashIcon },
  {
    title: "دوره‌های من",
    href: "/dashboard/my-courses",
    icon: mycourseIcon,
  },
  {
    title: "رزرو من",
    href: "/dashboard/my-reserve",
    icon: myreserveIcon,
  },
  {
    title: "پرداخت‌ها",
    href: "/dashboard/payments",
    icon: mycourseIcon,
  },
  {
    title: "دوره‌های مورد علاقه",
    href: "/dashboard/my-FavoriteCourses",
    icon: favoriteIcon,
  },
  {
    title: "بلاگ‌های مورد علاقه",
    href: "/dashboard/my-FavoriteBlogs",
    icon: favoriteblogIcon,
  },
  { title: "پروفایل", href: "/dashboard/profile", icon: profileIcon },
  { title: "برنامه کلاسی", href: "/dashboard/schedule", icon: calendar },
  {
    title: "کلاس آنلاین",
    href: "/dashboard/online-classes",
    icon: onlineClassIcon,
  },
  { title: "برنامه درسی", href: "/dashboard/myPlan", icon: book },
];

export default function Sidebar({ isOpen, closeSidebar }) {
  const { t, language } = useLocale();

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    dispatch(logout());
    queryClient.clear();
    setIsLogoutModalOpen(false);
    navigate("/");
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={closeSidebar}
        ></div>
      )}

      <div
        id="dashboard-sidebar"
        className={`fixed inset-y-0 start-0 z-50 flex h-full w-[250px] max-w-[85vw] shrink-0 flex-col overflow-y-auto overscroll-contain bg-bg-dark p-4 text-text-light transition-transform duration-300 ease-in-out md:static md:w-[220px] md:translate-x-0 lg:w-[250px] dark:border-border dark:bg-bg-field ${
          isOpen
            ? "translate-x-0"
            : "max-md:invisible max-md:rtl:translate-x-full max-md:ltr:-translate-x-full"
        }`}
      >
        <div
          onClick={() => navigate("/")}
          className="mt-2 flex items-center gap-3"
        >
          <img src={bahrLogo} alt="" className="h-[40px] w-[42px] shrink-0" />
          {language === "fa" ? (
            <img
              src={bahrlogotext}
              alt={t("آکادمی بحر")}
              className="h-[38px] w-[189px] min-w-0 object-contain"
            />
          ) : (
            <span className="text-lg font-bold">{t("آکادمی بحر")}</span>
          )}
        </div>
        <ul className="my-7 w-full space-y-5 ps-2 text-start text-base font-medium lg:my-10 lg:ps-4 lg:text-lg">
          {sidebarLinks.map((item) => (
            <li key={item.href}>
              <NavLink
                to={item.href}
                end={item.href === "/dashboard"}
                onClick={closeSidebar}
                className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:text-text-light/70 aria-[current=page]:bg-primary/20 aria-[current=page]:font-bold"
              >
                <img src={item.icon} alt="" className="h-5 w-5" />
                <span className="min-w-0">{t(item.title)}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <button
          onClick={() => setIsLogoutModalOpen(true)}
          className="mx-auto mt-auto flex w-full max-w-[214px] shrink-0 items-center justify-center rounded-full border border-danger bg-transparent px-6 py-3 text-[14px] font-semibold text-danger transition-all duration-300 hover:bg-danger hover:text-text-light cursor-pointer"
        >
          {t("خروج از حساب کاربری")}
        </button>
      </div>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
