import useLocale from "../../hooks/useLocale";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import accountIcon from "../../../assets/icons/account.svg";
import arrow from "../../../assets/icons/arrow-down-01.svg";
import { useProfile } from "../../../hooks/dashboard/userProfile";
import useToggle from "../../hooks/useToggle";

const NavigationBar = ({ navItems }) => {
  const { t } = useLocale();
  const navigate = useNavigate();

  const [isOpen, toggle] = useToggle();
  const { data: profile } = useProfile();

  const avatar = profile?.currentPictureAddress || accountIcon;
  const token = useSelector((state) => state.auth.token);

  return (
    <div className="flex flex-row items-center justify-center p-1 sm:py-1 lg:py-0  rounded-full text-xs lg:text-base font-medium bg-surface-dark text-text-white">
      <div className="mx-3 my-3 hidden flex-row items-center justify-center gap-2.5 text-sm xl:flex 2xl:mx-6 2xl:gap-4 2xl:text-base">
        {navItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.link}
            className="relative cursor-pointer w-max hover:text-primary transition-all duration-300"
          >
            {({ isActive }) => (
              <>
                {t(item.name)}
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-bg-main"></span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
      {token ? (
        <div
          onClick={toggle}
          className="relative flex justify-center items-center gap-1 me-1 cursor-pointer"
        >
          <img
            src={arrow}
            className={`select-none w-4 h-4 dark:invert transition-transform duration-300 ${
              isOpen ? "rotate-180" : ""
            }`}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className={`rtl:origin-top-left ltr:origin-top-right transition-all duration-300
    ${isOpen ? "visible opacity-100 scale-100 translate-y-0" : "invisible opacity-0 scale-95 -translate-y-2 pointer-events-none"}
                overflow-hidden
              duration-300
              transition-all
      whitespace-nowrap
        select-none absolute top-12 end-0 z-50
        min-w-30 p-2
        flex flex-col gap-1
        bg-bg-dark
        border border-white/10
        rounded-2xl
        shadow-xl shadow-black/20
      `}
          >
            <button
              onClick={() => navigate("/dashboard")}
              className="
          w-full text-start px-4 py-3
          rounded-xl text-sm
          text-text-white
                    hover:bg-bg-lightDark
cursor-pointer
          transition-all duration-200
        "
            >
              {t("داشبورد")}
            </button>

            <button
              onClick={() => navigate("/auth/login")}
              className="
          w-full text-start px-4 py-3
          cursor-pointer

          rounded-xl text-sm
          text-text-white
          hover:bg-bg-lightDark
          transition-all duration-200
        "
            >
              {t("ورود به حساب")}
            </button>
          </div>

          <img
            src={avatar}
            onError={(event) => {
              const image = event.currentTarget;
              if (image.getAttribute("src") !== accountIcon)
                image.src = accountIcon;
            }}
            onLoad={(event) => {
              const image = event.currentTarget;
              if (image.getAttribute("src") !== accountIcon)
                image.src = accountIcon;
            }}
            className="
    select-none
      rounded-full border-2 border-primary
      h-10 w-10 object-cover
      hover:ring-4 hover:ring-primary/20
      transition-all duration-300
    "
          />
        </div>
      ) : (
        <button
          onClick={() => navigate("/auth/login")}
          className="m-1 w-max cursor-pointer rounded-full bg-primary px-4 py-2"
        >
          {t("ثبت نام یا ورود")}
        </button>
      )}
    </div>
  );
};

export default NavigationBar;
