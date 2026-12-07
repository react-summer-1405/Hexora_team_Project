import { useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { useLocalizedQuery } from "../../Components/hooks/useLocale";

import { useDebounce } from "../../hooks/dashboard/myCourses/useDebounce";

import CourseList from "../../Components/dashboard/MyCoursesPage/CourseList";
import CourseFilter from "../../Components/dashboard/MyCoursesPage/CourseFilter";
import CoursePagination from "../../Components/dashboard/MyCoursesPage/CoursePagination";
import { getMyCourses } from "../../core/services/dashboard/myCourses.api";

const myCoursesKey = ["myCourses"];

const itemsPerPage = 7;
const maxRows = 100;

const parseDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getDateRangeTimestamps = (dateRange) => {
  if (!Array.isArray(dateRange) || dateRange.length !== 2) {
    return null;
  }

  const dates = dateRange.map((date) =>
    date?.toDate ? date.toDate() : parseDate(date),
  );

  if (!dates[0] || !dates[1]) {
    return null;
  }

  dates.sort((a, b) => a.getTime() - b.getTime());

  const start = new Date(dates[0]);
  start.setHours(0, 0, 0, 0);

  const end = new Date(dates[1]);
  end.setHours(23, 59, 59, 999);

  return {
    start: start.getTime(),
    end: end.getTime(),
  };
};

const isCourseInRange = (item, range) => {
  const startTime = parseDate(item.course?.startTime);
  const endTime = parseDate(item.course?.endTime);

  const courseStart = startTime || endTime;
  const courseEnd = endTime || startTime;

  if (!courseStart || !courseEnd) return false;

  return (
    courseStart.getTime() <= range.end && courseEnd.getTime() >= range.start
  );
};

export default function MyCoursesPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState([]);

  const debouncedSearchText = useDebounce(searchText, 400).trim();
  const selectedDateRange = getDateRangeTimestamps(dateRange);

  const params = selectedDateRange
    ? { page: 1, rows: maxRows, search: debouncedSearchText }
    : { page: currentPage, rows: itemsPerPage, search: debouncedSearchText };

  const { data, isLoading, isError } = useLocalizedQuery({
    queryKey: [...myCoursesKey, params],
    queryFn: () => getMyCourses(params),
    placeholderData: keepPreviousData,
  });

  const fetchedCourses = Array.isArray(data?.listOfMyCourses)
    ? data.listOfMyCourses
    : [];

  const filteredCourses = selectedDateRange
    ? fetchedCourses.filter((item) => isCourseInRange(item, selectedDateRange))
    : fetchedCourses;

  const startIndex = (currentPage - 1) * itemsPerPage;

  const courses = selectedDateRange
    ? filteredCourses.slice(startIndex, startIndex + itemsPerPage)
    : filteredCourses;

  const totalCount = selectedDateRange
    ? filteredCourses.length
    : (data?.totalCount ?? fetchedCourses.length);

  return (
    <div className="w-full rounded-[24px] p-6 text-start" >
      <CourseFilter
        searchText={searchText}
        setSearchText={setSearchText}
        setCurrentPage={setCurrentPage}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      <CourseList courses={courses} isLoading={isLoading} isError={isError} />

      {totalCount > 0 && (
        <CoursePagination
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalCount={totalCount}
        />
      )}
    </div>
  );
}
