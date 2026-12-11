
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";

import bahrLogo from "../../../assets/images/logo.png";
import bahrlogotext from "../../../assets/images/logo/title.png";

import dashIcon from "../../../assets/images/dashboard/dash-icon.png";
import mycourseIcon from "../../../assets/images/dashboard/mycourse-icon.png";
import myPayment from "../../../assets/icons/dashboard/money.svg";
import myreserveIcon from "../../../assets/images/dashboard/myreserve-icon.png";
import favoriteIcon from "../../../assets/images/dashboard/favorite-icon.png";
import favoriteblogIcon from "../../../assets/images/dashboard/favoriteblog-icon.png";
import profileIcon from "../../../assets/images/dashboard/profile-icon.png";

import calendar from "../../../assets/icons/dashboard/Calendar_Days.svg";
import quiz from "../../../assets/icons/dashboard/examIcon.svg";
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
    title: "دوره‌های مورد علاقه",
    href: "/dashboard/my-FavoriteCourses",
    icon: favoriteIcon,
  },
  {
    title: "بلاگ‌های مورد علاقه",
    href: "/dashboard/my-FavoriteBlogs",
    icon: favoriteblogIcon,
  },
    {
    title: "پرداخت‌ها",
    href: "/dashboard/payments",
    icon: myPayment,
  },
  {
    title: "پروفایل",
    href: "/dashboard/profile",
    icon: profileIcon,
  },
  {
    title: "برنامه کلاسی",
    href: "/dashboard/schedule",
    icon: calendar,
  },
  {
    title: "کلاس آنلاین",
    href: "/dashboard/online-classes",
    icon: onlineClassIcon,
  },
  {
    title: "برنامه درسی",
    href: "/dashboard/myPlan",
    icon: book,
  },
  {
    title: "آزمون آنلاین",
    href: "/dashboard/quizList",
    icon: quiz,
  },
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
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 start-0 z-50 flex h-dvh w-[250px] max-w-[85vw] shrink-0 flex-col overflow-hidden bg-bg-dark p-4 text-text-light transition-transform duration-300 ease-in-out md:static md:h-screen md:w-[220px] md:translate-x-0 lg:w-[250px] dark:border-border dark:bg-bg-field ${
          isOpen
            ? "translate-x-0"
            : "max-md:invisible max-md:rtl:translate-x-full max-md:ltr:-translate-x-full"
        }`}
      >
        {/* Header */}
        <div
          onClick={() => navigate("/")}
          className="mt-2 flex shrink-0 cursor-pointer items-center gap-3"
        >
          <img
            src={bahrLogo}
            alt=""
            className="h-[40px] w-[42px] shrink-0"
          />

          {language === "fa" ? (
            <img
              src={bahrlogotext}
              alt={t("آکادمی بحر")}
              className="h-[38px] w-[189px] min-w-0 object-contain"
            />
          ) : (
            <span className="text-lg font-bold">
              {t("آکادمی بحر")}
            </span>
          )}
        </div>

        <nav className="my-5 min-h-0 flex-1 overflow-y-auto overscroll-contain pe-1">
          <ul className="w-full space-y-5 ps-2 text-start text-base font-medium lg:ps-1 lg:text-lg">
            {sidebarLinks.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  end={item.href === "/dashboard"}
                  onClick={closeSidebar}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1 transition-colors hover:text-text-light/70 aria-[current=page]:bg-primary/20 aria-[current=page]:font-bold"
                >
                  <img
                    src={item.icon}
                    alt=""
                    className="h-5 w-5 shrink-0"
                  />

                  <span className="min-w-0">
                    {t(item.title)}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="shrink-0">
          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="mx-auto flex w-full max-w-[214px] cursor-pointer items-center justify-center rounded-full border border-danger bg-transparent px-6 py-3 text-[14px] font-semibold text-danger transition-all duration-300 hover:bg-danger hover:text-text-light"
          >
            {t("خروج از حساب کاربری")}
          </button>
        </div>
      </aside>

      {/* Logout Modal */}
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
