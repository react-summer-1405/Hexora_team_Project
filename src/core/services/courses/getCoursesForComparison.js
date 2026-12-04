import getCoursesByPagination from "./getCoursesByPagination";
import { normalizeComparisonCourses } from "../../utils/courseComparison";

const pageSize = 100;
const baseURL = import.meta.env.DEV && import.meta.env.VITE_BASE_URL
  ? "/comparison-api"
  : undefined;

const getCoursesForComparison = async ({ signal }) => {
  const getPage = async (page) => {
    const response = await getCoursesByPagination(
      {
        PageNumber: page,
        RowsOfPage: pageSize,
        SortingCol: "lastUpdate",
        SortType: "desc",
      },
      signal,
      { baseURL, timeout: 8000 },
    );
    const { courseFilterDtos, totalCount } = response;

    if (!Array.isArray(courseFilterDtos) && Number(totalCount) !== 0) {
      throw new Error("Invalid course catalog response");
    }

    return { records: courseFilterDtos ?? [], totalCount };
  };

  const firstPage = await getPage(1);
  const records = [...firstPage.records];
  const pageCount = Math.ceil(firstPage.totalCount / pageSize);

  for (let page = 2; page <= pageCount; page += 1) {
    const nextPage = await getPage(page);
    records.push(...nextPage.records);
  }

  return normalizeComparisonCourses(records);
};

export default getCoursesForComparison;
