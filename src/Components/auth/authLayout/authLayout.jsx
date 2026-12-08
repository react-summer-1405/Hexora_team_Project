import { useState, useEffect, useRef } from "react";
import useLocale from "../../hooks/useLocale";
import LanguageSwitch from "../../common/LanguageSwitch";
import { Outlet, useLocation } from "react-router-dom";
import computerImg from "../../../assets/images/login/computer.webp";
import bahrLogo from "../../../assets/images/login/bahrlogo.webp";
import bahrlogotext from "../../../assets/images/login/bahrlogotext.webp";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export default function AuthLayout() {
  const authRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { t, language, direction } = useLocale();
  const formRef = useRef(null);
  const { pathname } = useLocation();
  useGSAP(() => {
    gsap.fromTo(
      authRef.current,
      {
        opacity: 0,
        y: 30,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      },
    );
  });

  useGSAP(
    () => {
      gsap.fromTo(
        formRef.current,
        {
          opacity: 0,
          x: direction === "rtl" ? -50 : 50,
        },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: "power2.out",
        },
      );
    },
    {
      scope: formRef,
      dependencies: [pathname, direction],
      revertOnUpdate: true,
    },
  );

  if (isMobile) {
    return (
      <div
        ref={authRef}
        
        className="flex min-h-screen w-full flex-col justify-center overflow-x-clip bg-bg-main p-4"
      >
        <div className="flex justify-end pb-2"><LanguageSwitch /></div>
        <div ref={formRef} className="my-auto w-full">
          <Outlet />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh w-full flex-col justify-center overflow-x-clip px-1 py-3 sm:px-4 lg:px-8 lg:py-7 xl:px-12">
      <div className="mx-auto w-full max-w-[1600px] rounded-3xl bg-bg-main px-3 py-4 lg:px-6 lg:shadow-lg">
        <div className="flex justify-end pb-2">
          <LanguageSwitch />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div
            ref={formRef}
            className="flex w-full min-w-0 flex-col items-center gap-6 rounded-2xl lg:px-2 xl:px-6"
          >
            <Outlet />
          </div>

          <div className="hidden min-w-0 flex-col items-start gap-8 rounded-2xl bg-bg-light p-6 text-start lg:flex xl:gap-12">
            <div className="mt-2 flex w-full min-w-0 items-center gap-3">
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
                <span className="text-xl font-bold text-title-black">
                  {t("آکادمی بحر")}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-3">
              <p className="mt-12 text-[32px] font-bold text-title-black">
                {t("شروع یک ماجراجویی")}
              </p>

              <p className="mt-2 text-xl text-text-muted">
                {t("هر دوره‌ای که بخوای رو به راحتی پیدا کن و یاد بگیر")}
              </p>
            </div>
            <img
              src={computerImg}
              alt={t("کامپیوتر")}
              className="mb-[75px] ms-auto me-[min(190px,15%)] mt-auto w-[85%] max-w-[368px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
