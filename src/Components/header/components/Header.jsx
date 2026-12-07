import { Fragment, useEffect, useRef, useState } from "react";
import LanguageSwitch from "../../common/LanguageSwitch";
import useLocale from "../../hooks/useLocale";
import NavigationBar from "./NavigationBar";
import Title from "./TitleSite";
import Toolbar from "./Toolbar";
import Button from "../../common/Button";
import cancel from "../../../assets/icons/cancel-01.svg";
import instagram from "../../../assets/icons/footer/instagram.svg";
import telegram from "../../../assets/icons/footer/telegram.svg";
import youtube from "../../../assets/icons/footer/youtube.svg";
import twitter from "../../../assets/icons/footer/twitter.svg";
import menu from "../../../assets/icons/menu-02.svg";
import moonIcon from "../../../assets/icons/moon-02.svg";
import sunIcon from "../../../assets/icons/Sun.svg";
import bellIcon from "../../../assets/icons/notification-02.svg";

import { NavLink } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useDispatch, useSelector } from "react-redux";
import { selectThemeMode, toggleTheme } from "../../features/theme/themeSlice";
import { useUnseenAlerts } from "../../hooks/useNotification";
import { openNotification } from "../../features/notification/notificationSlice";

const Header = () => {
  const containerRef = useRef();
  const menuRef = useRef();
  const menuTl = useRef(null);
  const dispatch = useDispatch();
  const mode = useSelector(selectThemeMode);
  const { t, direction, formatNumber } = useLocale();
  const { data: unseenAlerts = [] } = useUnseenAlerts();
  const unseenCount = unseenAlerts.length;
  const navItems = [
    { name: "خانه", link: "/" },
    { name: "دوره ها", link: "/courses" },
    { name: "مقایسه دوره‌ها", link: "/compare" },
    { name: "اساتید", link: "/teachers" },
    { name: "بلاگ ها", link: "/blogs" },
    { name: "پادکست‌ها", link: "/podcasts" },
    { name: "تیم سازنده", link: "/creators" },
    { name: "ارتباط با ما", link: "/contactUs" },
  ];

  const medias = [instagram, telegram, youtube, twitter];

  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(width < 80rem)").matches);

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(width < 80rem)");
    const handleChange = ({ matches }) => {
      setIsMobile(matches);
      if (!matches) setIsOpen(false);
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useGSAP(
    () => {
      const showAnim = gsap.from(containerRef.current, {
        yPercent: -100,
        duration: 0.35,
        ease: "power2.out",
      });
      ScrollTrigger.create({
        start: "top top",
        end: "max",
        onUpdate: (self) => {
          if (self.direction === -1) showAnim.play();
          else showAnim.reverse();
        },
      });
    },
    { scope: containerRef },
  );

  useGSAP(
    () => {
      if (!menuRef.current) return;

      gsap.set(menuRef.current, { autoAlpha: 0, yPercent: -8 });

      menuTl.current = gsap
        .timeline({ paused: true })
        .to(menuRef.current, {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.35,
          ease: "power2.out",
        })
        .from(
          ".menu-item",
          {
            opacity: 0,
            x: direction === "rtl" ? 20 : -20,
            stagger: 0.07,
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.15",
        );
    },
    { scope: menuRef, dependencies: [isMobile, direction], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!menuTl.current) return;
    if (isOpen) menuTl.current.timeScale(1).play();
    else menuTl.current.timeScale(1.5).reverse();
  }, [isOpen, isMobile, direction]);
  return (
    <Fragment>
      <div
        ref={containerRef}
        inert={isMobile && isOpen}
        className="header fixed top-0 inset-x-0 z-40 bg-[#ffffffa1] dark:bg-[#0000001b] backdrop-blur-sm flex flex-row justify-between items-center gap-2 px-2 py-3 lg:gap-4 lg:px-6 xl:px-10"
      >
        <Title />
        <div className="flex min-w-0 items-center gap-1 xl:contents">
          <NavigationBar navItems={navItems} />
          <div className="flex items-center xl:hidden">
            <LanguageSwitch />
          </div>
          <Button
            circle
            icon={menu}
            ariaLabel={t("باز کردن منو")}
            color="bg-surface-dark"
            customStyle="p-3 xl:hidden"
            onClick={() => setIsOpen(true)}
          />
        </div>
        <Toolbar
          unseenCount={unseenCount}
          onBellClick={() => dispatch(openNotification())}
        />
      </div>

      {isMobile && (
        <div
          ref={menuRef}
          inert={!isOpen}
          className="invisible fixed inset-0 z-50 flex flex-col justify-between gap-8 opacity-0 overflow-y-auto overscroll-contain bg-bg-main px-5 py-4"
        >
          <div className="flex shrink-0 flex-col gap-8">
            <div className="flex flex-row justify-between items-center gap-3">
              <Title showWordmark />
              <Button
                circle
                color="bg-bg-main"
                customStyle="p-3"
                icon={cancel}
                ariaLabel={t("بستن منو")}
                onClick={() => setIsOpen(false)}
              />
            </div>
            <div className="flex w-full justify-end items-center gap-3">
              <LanguageSwitch />

              <Button
                circle
                icon={bellIcon}
                ariaLabel={t("اعلان‌ها")}
                customStyle="p-3 border border-border"
                color="bg-bg-field"
                onClick={() => {
                  setIsOpen(false);
                  dispatch(openNotification());
                }}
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
          </div>
          <div className="flex flex-col items-start gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.link}
                to={item.link}
                end={item.link === "/"}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `menu-item text-[32px] font-bold cursor-pointer w-full text-start hover:text-primary border-b border-border transition-colors py-1.5 px-2 duration-300 ${
                    isActive ? "bg-bg-lightGray text-primary" : ""
                  }`
                }
              >
                {t(item.name)}
              </NavLink>
            ))}
          </div>

          <div className="flex flex-row w-full border-t border-border p-6 justify-center gap-6">
            {medias.map((icon, i) => (
              <img key={i} src={icon} className="dark:invert " />
            ))}
          </div>
        </div>
      )}
    </Fragment>
  );
};

export default Header;
