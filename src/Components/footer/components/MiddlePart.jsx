import { Link } from "react-router-dom";
import useLocale from "../../hooks/useLocale";

const menuItems = [
  { name: "خانه", link: "/" },
  { name: "دوره ها", link: "/courses" },
  { name: "مقایسه دوره‌ها", link: "/compare" },
  { name: "اساتید", link: "/teachers" },
  { name: "بلاگ ها", link: "/blogs" },
  { name: "پادکست‌ها", link: "/podcasts" },
  { name: "تیم سازنده", link: "/creators" },
  { name: "ارتباط با ما", link: "/contactUs" },
];

const MiddlePart = () => {
  const { t } = useLocale();

  return (
    <nav className="flex flex-row gap-x-5 gap-y-3 flex-wrap lg:gap-x-8 items-center justify-center text-text-dark font-semibold lg:w-fit lg:text-lg">
      {menuItems.map(({ name, link }) => (
        <Link key={link} to={link}>
          {t(name)}
        </Link>
      ))}
    </nav>
  );
};

export default MiddlePart;
