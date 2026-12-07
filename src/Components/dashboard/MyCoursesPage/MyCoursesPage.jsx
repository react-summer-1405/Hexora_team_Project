import useLocale, { useLocalizedQuery } from "../../hooks/useLocale";
import { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import CourseList from "./CourseList";
import { getMyCourses } from "../../../core/services/dashboard/myCourses.api";

const myCoursesKey = ["myCourses"];
const rowsOfPage = 10;

export default function MyCoursesPage() {
  const { t } = useLocale();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState("");


  const params = {
    page: currentPage,
    rows: rowsOfPage,
    search: searchText,
  };

  const { data, isLoading, isError } = useLocalizedQuery({
    queryKey: [...myCoursesKey, params],
    queryFn: () => getMyCourses(params),
    placeholderData: keepPreviousData,
  });


  console.log("data",data);
  

  const courses = Array.isArray(data?.listOfMyCourses)
    ? data.listOfMyCourses
    : [];
  const totalCount = data?.totalCount ?? courses.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / rowsOfPage));

  return (
    <div
      className="flex w-full flex-col gap-6 rounded-[24px] bg-[#F8F9FA]  p-6 text-start"
      
    >
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-gray-800">
            {t("لیست تمام دوره‌های من")}
          </h2>
          <span className="text-xs font-medium text-gray-500">
            ({totalCount} {t("دوره)")}
          </span>
        </div>

        <input
          type="text"
          placeholder={t("جستجوی دوره...")}
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-blue-500 md:w-72"
        />
      </div>

      <CourseList courses={courses} isLoading={isLoading} isError={isError} />

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-bold text-white transition-colors disabled:bg-gray-300"
        >
          {t("قبلی")}
        </button>

        <span className="text-sm font-bold text-gray-700">
          {t("صفحه")} {currentPage} {t("از")} {totalPages}
        </span>

        <button
          type="button"
          onClick={() =>
            setCurrentPage((prev) => (prev < totalPages ? prev + 1 : prev))
          }
          disabled={currentPage >= totalPages}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-blue-600 disabled:bg-gray-300"
        >
          {t("بعدی")}
        </button>
      </div>
    </div>
  );
}
